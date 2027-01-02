const fs = require('fs'), path = require('path'), readline = require('readline');
const D = require('discord.js');
const C = require('./config'), ALT = require('./umzug'), FREMDE = require('./fremde'), BEITRAEGE = require('./beitraege');
const { PermissionFlagsBits: P, ChannelType: CT, EmbedBuilder, ActionRowBuilder: Row, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, AttachmentBuilder, SlashCommandBuilder, MessageFlags } = D;

const ENV = path.join(__dirname, '.env'), DB = path.join(__dirname, 'daten.json');
let db = { rollen: {}, kanaele: {}, namen: {}, posts: {}, sterne: [], nr: 0 };
try { db = { ...db, ...JSON.parse(fs.readFileSync(DB, 'utf8')) }; } catch {}
for (const [name, key] of Object.entries(ALT.kategorien)) if (db.kanaele['kat_' + name]) { db.kanaele['kat_' + key] ??= db.kanaele['kat_' + name]; delete db.kanaele['kat_' + name]; }
const save = () => fs.writeFileSync(DB, JSON.stringify(db, null, 2));

// Rechte, die der Bot braucht (steckt im Einladungslink)
const BOT_RECHTE = [P.CreateInstantInvite, P.ManageGuild, P.ManageRoles, P.ManageChannels, P.ViewChannel, P.SendMessages, P.SendMessagesInThreads, P.EmbedLinks, P.AttachFiles, P.ReadMessageHistory,
  P.ManageMessages, P.MentionEveryone, P.AddReactions, P.UseExternalEmojis, P.UseApplicationCommands, P.Connect, P.Speak, P.Stream, P.ModerateMembers, P.KickMembers, P.BanMembers, P.MoveMembers, P.MuteMembers];
const LESEN = [P.ViewChannel, P.ReadMessageHistory], SCHREIBEN = [P.SendMessages, P.AttachFiles, P.EmbedLinks, P.AddReactions, P.UseApplicationCommands], REDEN = [P.Connect, P.Speak, P.Stream];
const VOICERECHTE = [P.ViewChannel, ...REDEN, P.MoveMembers, P.MuteMembers];
const MODRECHTE = [P.ManageMessages, P.ModerateMembers, P.KickMembers, P.MoveMembers, P.MuteMembers];

const bild = n => new AttachmentBuilder(path.join(__dirname, 'bilder', n));
const embed = () => new EmbedBuilder().setColor(C.farbe).setFooter({ text: C.name });
let logo = '🦋'; // wird beim Start durch das eigene Emoji ersetzt
// Karte: Bild oben, Textblöcke mit Trennlinien, Knöpfe oder Menü direkt darin
function karte(datei, texte, ...teile) {
  const k = new D.ContainerBuilder().setAccentColor(C.farbe);
  if (datei) k.addMediaGalleryComponents(new D.MediaGalleryBuilder().addItems(new D.MediaGalleryItemBuilder().setURL('attachment://' + datei)));
  texte.forEach((t, n) => { if (n) k.addSeparatorComponents(new D.SeparatorBuilder().setDivider(true)); k.addTextDisplayComponents(new D.TextDisplayBuilder().setContent(t)); });
  if (teile.length) k.addSeparatorComponents(new D.SeparatorBuilder().setDivider(true)).addActionRowComponents(new Row().addComponents(...teile));
  return { flags: MessageFlags.IsComponentsV2, files: datei ? [bild(datei)] : [], components: [k], allowedMentions: { parse: [] } };
}
const rolle = k => db.rollen[k];
const teamIds = () => C.rollen.filter(r => r.team).map(r => rolle(r.key)).filter(Boolean);
const founderIds = () => C.rollen.filter(r => r.founder).map(r => rolle(r.key)).filter(Boolean);
const istTeam = m => m.permissions.has(P.Administrator) || m.guild.ownerId === m.id || teamIds().some(id => m.roles.cache.has(id));
const darfPosten = m => istTeam(m) || C.rollen.filter(r => r.postet).some(r => m.roles.cache.has(rolle(r.key)));
// Antwort, die nur die Person selbst sieht, als kleine Karte
const antwort = (i, text) => { const k = karte(null, [text]); return i.reply({ ...k, flags: k.flags | MessageFlags.Ephemeral }); };
const klein = t => t.toLowerCase().replace(/[a-z]/g, c => 'ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'[c.charCodeAt(0) - 97]); // Kapitälchen

// Schrift der Kanalnamen, siehe config.js
const SCHRIFT = { normal: t => t, klein, fett: t => t.replace(/[a-z]/gi, c => String.fromCodePoint(0x1D5D4 + c.toUpperCase().charCodeAt(0) - 65)).replace(/[0-9]/g, c => String.fromCodePoint(0x1D7EC + Number(c))) };
const block = t => (SCHRIFT[C.schrift] || SCHRIFT.normal)(t);

// ── Rechte pro Kanal ─────────────────────────────
function rechte(guild, zugang, voice, posten, schreiber) {
  const alle = guild.roles.everyone.id, o = [];
  const add = (id, allow = [], deny = []) => id && o.push({ id, allow, deny });
  const nurLesen = [P.SendMessages];
  if (zugang === 'start') add(alle, LESEN, [P.SendMessages, P.AddReactions]);
  else {
    add(alle, [], [P.ViewChannel]);
    if (zugang === 'lesen') add(rolle('member'), [...LESEN, P.AddReactions], nurLesen);
    if (zugang === 'schreiben') add(rolle('member'), voice ? [P.ViewChannel, ...REDEN] : [...LESEN, ...SCHREIBEN]);
    if (zugang === 'kunde' || zugang === 'booster') add(rolle(zugang), LESEN, nurLesen);
  }
  if (voice && zugang !== 'founder') C.rollen.filter(r => r.voice).forEach(r => add(rolle(r.key), VOICERECHTE));
  if (posten) C.rollen.filter(r => r.postet).forEach(r => add(rolle(r.key), [...LESEN, ...SCHREIBEN]));
  if (schreiber) add(rolle(schreiber), [...LESEN, ...SCHREIBEN]);
  (zugang === 'founder' ? founderIds() : teamIds()).forEach(id => add(id, voice ? [P.ViewChannel, ...REDEN] : [...LESEN, ...SCHREIBEN]));
  add(guild.members.me.id, voice ? [P.ViewChannel, P.Connect, P.ManageChannels] : [...LESEN, ...SCHREIBEN, P.ManageChannels, P.ManageMessages]);
  return o;
}

// ── Server einrichten ────────────────────────────
// Legt alles an, was laut fehlt() noch nicht da ist. Neue Kategorien kommen direkt unter die, die in config.js darüber steht.
async function kanaeleAnlegen(guild, fehlt, melde = () => {}) {
  let n = 0, vorher;
  for (const b of C.bereiche) {
    await melde(`Creating channels … (${++n}/${C.bereiche.length})`);
    const kk = 'kat_' + b.key; let kat = guild.channels.cache.get(db.kanaele[kk]);
    if (fehlt(kk)) {
      kat = guild.channels.cache.find(c => c.type === CT.GuildCategory && c.name === b.name);
      if (!kat) {
        kat = await guild.channels.create({ name: b.name, type: CT.GuildCategory, permissionOverwrites: rechte(guild, b.zugang, b.voice, b.posten) });
        if (vorher) await kat.setPosition(vorher.position + 1).catch(e => console.error(`${b.name} nicht verschoben:`, e.message));
      }
      db.kanaele[kk] = kat.id; save();
    }
    if (kat) vorher = kat; else continue; // Kategorie wurde von Hand gelöscht
    let davor;
    for (const [key, roh, topic, zugang, schreiber] of b.kanaele) {
      if (!fehlt(key)) { davor = guild.channels.cache.get(db.kanaele[key]) || davor; continue; }
      const name = block(roh), da = guild.channels.cache.find(c => c.name === name && c.parentId === kat.id);
      const c = da || await guild.channels.create({ name, type: b.voice ? CT.GuildVoice : CT.GuildText, parent: kat.id, topic: b.voice ? undefined : (topic || undefined), permissionOverwrites: rechte(guild, zugang || b.zugang, b.voice, b.posten, schreiber) });
      db.kanaele[key] = c.id; db.namen[key] = name; save();
      // Stehen laut config.js schon vorhandene Kanäle darunter, direkt an die richtige Stelle schieben
      if (!da && davor && b.kanaele.slice(b.kanaele.findIndex(x => x[0] === key) + 1).some(x => guild.channels.cache.has(db.kanaele[x[0]]))) await c.setPosition(davor.position + 1).catch(e => console.error(`${name} nicht verschoben:`, e.message));
      davor = c;
    }
  }
}
// Kanäle in ihre neue Kategorie schieben, aber nur, wenn sie noch in der früheren liegen (selbst verschobene bleiben)
async function verschieben(guild) {
  for (const b of C.bereiche) for (const [key] of b.kanaele) {
    const c = guild.channels.cache.get(db.kanaele[key]), von = db.kanaele['kat_' + ALT.verschoben[key]], nach = db.kanaele['kat_' + b.key];
    if (c && von && nach && c.parentId === von && guild.channels.cache.has(nach)) await c.setParent(nach, { lockPermissions: false }).catch(e => console.error(`${c.name} nicht verschoben:`, e.message));
  }
}
// Nach einem Update: nur ganz neue Kanäle anlegen. Was jemand gelöscht hat, bleibt gelöscht.
const neueKanaele = guild => kanaeleAnlegen(guild, k => !db.kanaele[k]);
async function setup(guild, melde = () => {}) {
  await guild.roles.fetch(); await guild.channels.fetch();
  await melde('Creating roles …');
  await rollenAnlegen(guild);
  await kanaeleAnlegen(guild, k => !guild.channels.cache.has(db.kanaele[k]), melde);
  await melde('Posting messages …');
  await rollenrechte(guild);
  await absichern(guild);
  await voicerechte(guild);
  await schreibrechte(guild);
  await farben(guild);
  await posts(guild);
  if (!guild.icon) await guild.setIcon(path.join(__dirname, 'bilder', 'icon.png')).catch(() => {});
  await guild.edit({ afkChannel: db.kanaele.afk, afkTimeout: 900 }).catch(() => {});
  await aufraeumen(guild);
  umbenennen(guild).catch(e => console.error('umbenennen:', e.message));
}

// Karte für ein Programm, mit Link-Knopf oder Datei zum Herunterladen
function programm(p) {
  const k = karte(p.bild, [`# ${p.titel}\n${p.text}`, `**How to use it**\n${p.schritte.map((x, i) => `${i + 1}. ${x}`).join('\n')}`, `-# ${p.hinweis}`], ...(p.link ? [new ButtonBuilder().setLabel(p.knopf).setEmoji('📥').setStyle(ButtonStyle.Link).setURL(p.link)] : []));
  if (p.datei) { k.files.push(new AttachmentBuilder(path.join(__dirname, 'dateien', p.datei))); k.components[0].addFileComponents(new D.FileBuilder().setURL('attachment://' + p.datei)); }
  return k;
}
function inhalte() {
  const kanal = k => `<#${db.kanaele[k]}>`, zeichen = logo.id ? `<:${logo.name}:${logo.id}>` : logo;
  return {
    regeln: karte('tos.jpg', [`# Terms of Service\n${C.tosStart}`, ...C.tos.map(([t, x], i) => `**§${i + 1} · ${t}**\n${x}`)]),
    verify: karte('verify.jpg', [`# Verify here\nClick the button below to get access to the server.\n\n> ✓ ${klein('Access to our mods and community')}\n> ✓ ${klein('Tickets, giveaways and reviews')}\n> ✓ ${klein('Takes one click')}`, `**By clicking Verify, you accept our Terms of Service:** ${kanal('regeln')}`],
      new ButtonBuilder().setCustomId('verify').setLabel('Verify').setEmoji(logo).setStyle(ButtonStyle.Secondary)),
    // Normale Nachricht, damit Discord unter dem Link die Einladung mit Serverbild und Mitgliederzahl zeigt
    ...(db.link && { permlink: { content: `${zeichen} https://discord.gg/${db.link} ${zeichen}`, allowedMentions: { parse: [] } } }),
    preise: karte('prices.jpg', ['# Prices\n' + C.preise.map(([a, b]) => `**${a}** · ${b}`).join('\n'), `Ready to order? Open a ticket in ${kanal('ticket')}.`]),
    ticket: karte('tickets.jpg', ['# Orders & Support\nPick a topic below. We will open a private channel that only you and the team can see.'],
      new StringSelectMenuBuilder().setCustomId('ticket').setPlaceholder('What is it about?').addOptions(C.tickets.map(t => ({ label: t.name, value: t.id, description: t.info, emoji: t.emoji })))),
    pfade: karte(null, ['# Where do the files go?\n**Open the folder:** press Windows + R and enter this:\n```%localappdata%\\FiveM\\FiveM.app```', C.pfade.map(([a, b]) => `**${a}**\n\`${b}\``).join('\n\n'), '**Important:** Close FiveM completely first. Only use one mod per thing, so for example never two minimaps at once.']),
    b_vorschau: karte(null, [`# Boost the server\nEvery booster gets:\n- access to ${kanal('b_mods')}\n- the <@&${rolle('booster')}> role\n- new stuff before everyone else`]),
    ...Object.fromEntries(Object.entries(C.programme).map(([k, p]) => [k, programm(p)])),
  };
}
// Rechte einer Team-Rolle; der Bot kann nur vergeben, was er selbst hat
const rollenRechte = (guild, r) => [...(r.mod ? MODRECHTE : []), ...(r.ban ? [P.BanMembers] : [])].filter(x => guild.members.me.permissions.has(x));
// Fehlende Rechte bei bestehenden Rollen nachtragen, jedes nur einmal (spätere eigene Änderungen bleiben)
async function rollenrechte(guild) {
  db.rechteFertig ??= {};
  for (const r of C.rollen) {
    const da = guild.roles.cache.get(db.rollen[r.key]), k = x => `${r.key}:${x}`, neu = da ? rollenRechte(guild, r).filter(x => !db.rechteFertig[k(x)]) : []; if (!neu.length) continue;
    if (!da.permissions.has(neu) && !await da.setPermissions(da.permissions.add(neu)).then(() => true, e => console.error(`Rechte von ${da.name} nicht geändert:`, e.message))) continue;
    neu.forEach(x => { db.rechteFertig[k(x)] = true; }); save();
  }
}
// Fehlende Rollen anlegen; neue Rollen kommen direkt über die nächste, die in der Liste darunter steht
async function rollenAnlegen(guild) {
  const vorher = C.rollen.some(r => guild.roles.cache.has(db.rollen[r.key]));
  for (const [n, r] of C.rollen.entries()) {
    if (guild.roles.cache.has(db.rollen[r.key])) continue;
    const da = guild.roles.cache.find(x => x.name === r.name || (ALT.rollen[r.key] || []).some(y => gleich(x.name, y))) || await guild.roles.create({ name: r.name, colors: { primaryColor: r.farbe }, hoist: true, mentionable: false, permissions: rollenRechte(guild, r) });
    db.rollen[r.key] = da.id; save();
    const unter = vorher && C.rollen.slice(n + 1).map(x => guild.roles.cache.get(db.rollen[x.key])).find(Boolean);
    if (!unter) continue;
    await guild.roles.fetch(); const sort = [...guild.roles.cache.values()].sort((x, y) => x.comparePositionTo(y)), ziel = sort.findIndex(x => x.id === unter.id);
    if (sort.findIndex(x => x.id === da.id) < ziel) await da.setPosition(ziel).catch(e => console.error(`${r.name} nicht verschoben:`, e.message));
  }
}
// Kanäle, Kategorien und Rollen umbenennen, aber nur, was noch genau den früheren Namen hat (eigene Namen bleiben)
const gleich = (a, b) => (a || '').replace(/\uFE0F/g, '').toLowerCase() === (b || '').replace(/\uFE0F/g, '').toLowerCase();
async function umbenennen(guild) {
  const fehler = n => e => console.error(`${n} nicht umbenannt:`, e.message);
  if (ALT.server.includes(guild.name)) await guild.setName(C.serverName).catch(fehler('Server'));
  for (const r of C.rollen) { const da = guild.roles.cache.get(db.rollen[r.key]); if (da && (ALT.rollen[r.key] || []).some(x => gleich(da.name, x))) await da.setName(r.name).catch(fehler(da.name)); }
  const jobs = []; // gleichzeitig, damit ein Kanal, der auf Discord warten muss, die anderen nicht aufhält
  for (const b of C.bereiche) {
    const kat = guild.channels.cache.get(db.kanaele['kat_' + b.key]); if (kat && ALT.katNamen[b.key]?.some(x => gleich(kat.name, x))) jobs.push(kat.setName(b.name).catch(fehler(kat.name)));
    for (const [key, roh, topic] of b.kanaele) {
      const name = block(roh);
      const c = guild.channels.cache.get(db.kanaele[key]), neu = {}; if (!c) continue;
      if (c.name !== name && [db.namen[key], ...[roh, ...(ALT.kanaele[key] || [])].flatMap(x => Object.values(SCHRIFT).map(f => f(x)))].some(x => x && gleich(c.name, x))) neu.name = name;
      if (ALT.themen[key] && c.topic === ALT.themen[key]) neu.topic = topic;
      if (Object.keys(neu).length) jobs.push(c.edit(neu).then(() => { if (neu.name) { db.namen[key] = name; save(); } }, fehler(c.name)));
    }
  }
  await Promise.all(jobs);
}
// Ohne Verify sieht man nur den Start-Bereich. Gilt auch für Kanäle, die nicht vom Bot stammen: die sieht danach die Rolle Member.
async function absichern(guild, nur) {
  const member = rolle('member'), start = db.kanaele.kat_start, V = 'ViewChannel'; if (!guild.roles.cache.has(member) || !start) return;
  const art = {}; for (const b of C.bereiche) { art[db.kanaele['kat_' + b.key]] = b.zugang; for (const k of b.kanaele) art[db.kanaele[k[0]]] = k[3] || b.zugang; }
  for (const c of nur ? [nur] : [...guild.channels.cache.values()]) {
    if (c.isThread?.() || c.id === start || c.parentId === start || !c.permissionsFor(guild.roles.everyone)?.has(P.ViewChannel)) continue;
    try {
      for (const id of [guild.members.me.id, ...(art[c.id] === 'founder' ? founderIds() : teamIds()), ...(['lesen', 'schreiben', undefined].includes(art[c.id]) ? [member] : [])]) await c.permissionOverwrites.edit(id, { [V]: true });
      await c.permissionOverwrites.edit(guild.roles.everyone.id, { [V]: false }); // zuletzt, damit sich niemand aussperrt
    } catch (e) { console.error(`${c.name} nicht gesperrt:`, e.message); }
  }
}
// Voice-Rechte in schon bestehenden Talks nachtragen, pro Kanal nur einmal (spätere eigene Änderungen bleiben)
async function voicerechte(guild) {
  db.voiceFertig ??= {};
  for (const b of C.bereiche.filter(b => b.voice)) for (const k of ['kat_' + b.key, ...b.kanaele.filter(x => x[3] !== 'founder').map(x => x[0])]) for (const id of C.rollen.filter(r => r.voice).map(r => rolle(r.key))) {
    const c = guild.channels.cache.get(db.kanaele[k]); if (!c || !id || db.voiceFertig[c.id + id]) continue;
    if (await c.permissionOverwrites.edit(id, { ViewChannel: true, Connect: true, Speak: true, Stream: true, MoveMembers: true, MuteMembers: true }, { type: D.OverwriteType.Role }).then(() => true, e => console.error(`Voice-Rechte in ${c.name}:`, e.message))) { db.voiceFertig[c.id + id] = true; save(); }
  }
}
// Personen mit früheren eigenen Voice-Rechten: einmal die Rolle Homie geben, danach ihre Einzelrechte entfernen. Ab dann zählt nur noch die Rolle.
async function homies(guild) {
  db.homieFertig ??= {};
  for (const id of ALT.homies) {
    const m = !db.homieFertig[id] && rolle('homie') && await guild.members.fetch(id).catch(() => null); if (!m) continue; // nicht auf dem Server
    try {
      await m.roles.add(rolle('homie'));
      for (const b of C.bereiche.filter(b => b.voice)) for (const k of ['kat_' + b.key, ...b.kanaele.map(x => x[0])]) { const c = guild.channels.cache.get(db.kanaele[k]); if (c?.permissionOverwrites.cache.has(id)) await c.permissionOverwrites.delete(id); }
      db.homieFertig[id] = true; save();
    } catch (e) { console.error(`Homie für ${id}:`, e.message); }
  }
}
// Founder Talk einmal komplett neu einstellen, damit nur noch die Founder-Rollen reinkommen (danach zählt, was von Hand geändert wird)
async function founder(guild) {
  db.founderFertig ??= {};
  for (const b of C.bereiche) for (const [key, , , zugang] of b.kanaele) {
    const c = zugang === 'founder' && guild.channels.cache.get(db.kanaele[key]); if (!c || db.founderFertig[c.id] || !founderIds().length) continue;
    if (await c.permissionOverwrites.set(rechte(guild, zugang, b.voice)).then(() => true, e => console.error(`${c.name} nicht umgestellt:`, e.message))) { db.founderFertig[c.id] = true; save(); }
  }
}
// Kanäle, in denen nur eine bestimmte Rolle posten darf: in schon bestehenden Kanälen einmal umstellen (spätere eigene Änderungen bleiben)
async function schreibrechte(guild) {
  db.schreibFertig ??= {};
  for (const [key, , topic, zugang, wer] of C.bereiche.flatMap(b => b.kanaele)) {
    if (zugang !== 'lesen') continue; // Team-Kanäle nie für Member öffnen
    const c = wer && guild.channels.cache.get(db.kanaele[key]), id = wer && rolle(wer), member = rolle('member'); if (!c || !id || !member || db.schreibFertig[c.id + id]) continue;
    try {
      await c.permissionOverwrites.edit(id, { ViewChannel: true, ReadMessageHistory: true, SendMessages: true, AttachFiles: true, EmbedLinks: true, AddReactions: true });
      await c.permissionOverwrites.edit(member, { ViewChannel: true, ReadMessageHistory: true, AddReactions: true, SendMessages: false, SendMessagesInThreads: false });
      if (topic && !c.topic) await c.setTopic(topic);
      db.schreibFertig[c.id + id] = true; save();
    } catch (e) { console.error(`Schreibrechte in ${c.name}:`, e.message); }
  }
}
// Kanäle, in denen Member nicht mehr schreiben dürfen (einmalig, danach zählt, was von Hand eingestellt ist)
async function sperren(guild) {
  db.gesperrtFertig ??= {};
  const member = rolle('member');
  for (const [key, alt] of Object.entries(ALT.gesperrt)) {
    const c = guild.channels.cache.get(db.kanaele[key]); if (!c || !member || db.gesperrtFertig[c.id]) continue;
    try {
      await c.permissionOverwrites.edit(member, { ViewChannel: true, ReadMessageHistory: true, AddReactions: true, SendMessages: false, SendMessagesInThreads: false, CreatePublicThreads: false, CreatePrivateThreads: false });
      if (c.topic === alt) await c.setTopic(C.bereiche.flatMap(b => b.kanaele).find(k => k[0] === key)[2]);
      db.gesperrtFertig[c.id] = true; save();
    } catch (e) { console.error(`${c.name} nicht gesperrt:`, e.message); }
  }
}
// Bestehende Rollen umfärben, aber nur, wenn noch die frühere Farbe drauf ist (eigene Farben bleiben)
async function farben(guild) {
  await guild.roles.fetch();
  for (const r of C.rollen) {
    const da = r.alt !== undefined && guild.roles.cache.get(db.rollen[r.key]);
    if (da && da.colors.primaryColor === r.alt) await da.setColors({ primaryColor: r.farbe }).catch(e => console.error(`Farbe von ${r.name} nicht geändert:`, e.message));
  }
}
// Farbverläufe: einmal pro Rolle. Die jetzige Farbe bleibt die erste, wer schon einen Verlauf hat, behält ihn
async function verlaeufe(guild) {
  if (!guild.features.includes('ENHANCED_ROLE_COLORS')) return;
  await guild.roles.fetch(); db.verlauf ??= {};
  for (const r of C.rollen) {
    const da = r.verlauf && !db.verlauf[r.key] && guild.roles.cache.get(db.rollen[r.key]); if (!da) continue;
    if (da.colors.secondaryColor == null) {
      const neu = r.verlauf === 'holo' ? { primaryColor: 11127295, secondaryColor: 16759788, tertiaryColor: 16761760 } : { primaryColor: da.colors.primaryColor || r.farbe, secondaryColor: r.verlauf };
      if (!await da.setColors(neu).then(() => true, e => console.error(`Verlauf von ${r.name} nicht gesetzt:`, e.message))) continue;
    }
    db.verlauf[r.key] = true; save();
  }
}
// Rollen-Icons aus bilder/rollen: einmal pro Rolle. Wer schon ein Icon oder Emoji hat, behält es
async function rollenIcons(guild) {
  if (!guild.features.includes('ROLE_ICONS')) return;
  await guild.roles.fetch(); db.icons ??= {};
  for (const r of C.rollen) {
    const datei = path.join(__dirname, 'bilder', 'rollen', `${r.key}.png`), stand = Number(db.icons[r.key] || 0), da = stand < (r.icon || 1) && fs.existsSync(datei) && guild.roles.cache.get(db.rollen[r.key]); if (!da) continue;
    if ((stand || (!da.icon && !da.unicodeEmoji)) && !await da.setIcon(datei).then(() => true, e => console.error(`Icon von ${r.name} nicht gesetzt:`, e.message))) continue;
    db.icons[r.key] = r.icon || 1; save();
  }
}
async function emoji(bot) {
  const alle = await bot.application.emojis.fetch(), da = alle.find(e => e.name === 'afraid') || await bot.application.emojis.create({ attachment: path.join(__dirname, 'bilder', 'emoji.png'), name: 'afraid' });
  logo = { id: da.id, name: da.name };
}
// Link, der nie abläuft: die eigene Adresse des Servers, falls er eine hat, sonst eine dauerhafte Einladung, die der Bot einmal anlegt
async function permLink(guild) {
  // eigener Link discord.gg/afraidmodz zuerst, aber nur solange er wirklich auf diesen Server führt
  let code = guild.vanityURLCode || await guild.client.fetchInvite('afraidmodz').then(x => x.guild?.id === guild.id && !x.expiresTimestamp ? 'afraidmodz' : null, () => null);
  if (!code && db.link) code = await guild.client.fetchInvite(db.link).then(x => x.guild?.id === guild.id && !x.expiresTimestamp ? db.link : null, e => e.code === 10006 ? null : db.link); // 10006 = gelöscht
  if (!code) code = (await guild.invites.create(db.kanaele.verify, { maxAge: 0, maxUses: 0, unique: true, reason: 'Perm link' })
    .catch(async e => { console.error('Einladung nicht angelegt:', e.message); return (await guild.invites.fetch()).find(x => x.maxAge === 0 && x.maxUses === 0); }))?.code;
  if (code && code !== db.link) { db.link = code; save(); }
}
async function posts(guild) {
  await permLink(guild).catch(e => console.error('Perm-Link:', e.message));
  for (const [k, inhalt] of Object.entries(inhalte())) {
    if (!db.kanaele[k]) continue;
    const c = guild.channels.cache.get(db.kanaele[k]) || await guild.channels.fetch(db.kanaele[k]).catch(() => null); if (!c) continue;
    const alt = db.posts[k] && await c.messages.fetch(db.posts[k]).catch(() => null);
    // Alte Nachricht bearbeiten; geht das nicht (neues Format), neu posten und die alte löschen
    if (alt && await alt.edit({ ...inhalt, ...(inhalt.flags ? { content: null, embeds: [] } : {}), attachments: [] }).then(() => true, e => (console.error(`Nachricht ${k} wird neu gepostet:`, e.message), false))) continue;
    db.posts[k] = (await c.send(inhalt)).id; save(); if (alt) await alt.delete().catch(() => {});
  }
}
// Aufbau eines Mod-Posts, für /mod und beitraege.js
const modText = m => [`# ${m.title}`, `**By:** ${m.creator}`, m.text && `\n${m.text}`, `\n**Download:**\n<${m.link}>`, m.password && `**Password:** \`${m.password}\``, m.ping && `\n<@&${m.ping}>`, m.bild && '\n**Preview:**'].filter(Boolean).join('\n');
async function beitraege(guild) {
  db.beitraege ??= {};
  for (const m of BEITRAEGE) {
    const c = guild.channels.cache.get(db.kanaele[m.kanal]), alt = db.beitraege[m.id]; if (!c) continue;
    if (alt) { // schon gepostet: Text und Bild anpassen, wenn sie sich in beitraege.js geändert haben (neues Bild = neuer Dateiname)
      try {
        const p = await c.messages.fetch(alt), neuesBild = m.bild && p.attachments.first()?.name !== m.bild;
        if (neuesBild || p.content.trim() !== modText(m).trim()) await p.edit({ content: modText(m), allowedMentions: { parse: [] }, ...(neuesBild && { files: [bild(m.bild)], attachments: [] }) });
      } catch (e) { if (e.code !== 10008) console.error(`${m.title} nicht geändert:`, e.message); }
      continue;
    }
    try { db.beitraege[m.id] = (await c.send({ content: modText(m), files: m.bild ? [bild(m.bild)] : [], allowedMentions: { parse: [] } })).id; save(); } catch (e) { console.error(`${m.title} nicht gepostet:`, e.message); }
  }
}
async function linksTauschen(guild) {
  for (const [kanal, alt, neu] of BEITRAEGE.links) {
    const c = guild.channels.cache.get(db.kanaele[kanal]); if (!c) continue;
    try {
      for (const p of (await c.messages.fetch({ limit: 100 })).values())
        if (p.author.id === guild.client.user.id && p.content.includes(alt)) { await p.edit({ content: p.content.replaceAll(alt, neu), allowedMentions: { parse: [] } }); console.log(`Link getauscht: ${alt} -> ${neu}`); }
    } catch (e) { console.error(`${alt} nicht getauscht:`, e.message); }
  }
}
// Mods von anderen (fremde.js): jeder Eintrag einmal, ohne Benachrichtigung. Gelöschte Posts kommen nicht wieder.
async function fremdePosten(guild, pause = 1500) {
  db.fremde ??= {};
  for (const f of FREMDE.liste) {
    const c = guild.channels.cache.get(db.kanaele[f.kanal]), id = db.fremde[f.link]; if (!c || (FREMDE.an ? id : !id)) continue;
    if (!FREMDE.an) { // ausgeschaltet: genau diese Posts des Bots wieder löschen
      await c.messages.delete(id).catch(e => { if (e.code !== 10008) throw e; }).then(() => { delete db.fremde[f.link]; save(); }, e => console.error(`${f.link} nicht gelöscht:`, e.message));
      await new Promise(r => setTimeout(r, pause)); continue;
    }
    try { db.fremde[f.link] = (await c.send({ content: f.text, allowedMentions: { parse: [] }, flags: MessageFlags.SuppressNotifications })).id; save(); } catch (e) { console.error(`${f.link} nicht gepostet:`, e.message); }
    await new Promise(r => setTimeout(r, pause));
  }
}
async function aufraeumen(guild) {
  for (const k of C.rollenWeg) { // nur Rollen, die der Bot selbst angelegt hat
    const da = db.rollen[k] && (await guild.roles.fetch()).get(db.rollen[k]); if (!da || !await da.delete().then(() => true, e => console.error(`Rolle ${da.name} nicht gelöscht:`, e.message))) continue;
    delete db.rollen[k]; save();
  }
  for (const k of C.weg) {
    const id = db.kanaele[k]; if (!id) continue;
    const c = await guild.channels.fetch(id).catch(e => e.code === 10003 ? null : undefined);
    if (c === undefined || (c?.type === CT.GuildCategory && c.children.cache.size)) continue; // nicht erreichbar oder noch Kanäle drin
    if (c && !await c.delete().catch(e => console.error(`${c.name} nicht gelöscht:`, e.message))) continue;
    delete db.kanaele[k]; save();
  }
}

// ── Tickets ──────────────────────────────────────
const offen = new Set();
async function ticketAuf(i, art) {
  const t = C.tickets.find(x => x.id === art); if (!t) return;
  await i.deferReply({ flags: MessageFlags.Ephemeral });
  const da = i.guild.channels.cache.find(c => c.topic?.startsWith(`ticket:${i.user.id}:`));
  if (da) return i.editReply(`You already have an open ticket: ${da}`);
  if (offen.has(i.user.id)) return i.editReply('Your ticket is being created.');
  offen.add(i.user.id);
  try {
    db.nr++; save();
    const perms = [{ id: i.guild.roles.everyone.id, deny: [P.ViewChannel] }, { id: i.user.id, allow: [...LESEN, ...SCHREIBEN] }, { id: i.guild.members.me.id, allow: [...LESEN, ...SCHREIBEN, P.ManageChannels, P.ManageMessages] }, ...teamIds().map(id => ({ id, allow: [...LESEN, ...SCHREIBEN] }))];
    const c = await i.guild.channels.create({ name: block(`${t.emoji}┃${t.id}-${String(db.nr).padStart(3, '0')}`), type: CT.GuildText, parent: db.kanaele.kat_ticketkat, topic: `ticket:${i.user.id}:${t.id}`, permissionOverwrites: perms });
    await c.send({ content: `${i.user} ${teamIds().map(id => `<@&${id}>`).join(' ')}`, allowedMentions: { users: [i.user.id], roles: teamIds() },
      embeds: [embed().setTitle(`${t.emoji} ${t.name}`).setDescription(`Hey ${i.user}, the team will be with you shortly.\n\n**${t.frage}**`)],
      components: [new Row().addComponents(new ButtonBuilder().setCustomId('claim').setLabel('Claim').setEmoji('🙋').setStyle(ButtonStyle.Secondary), new ButtonBuilder().setCustomId('zu').setLabel('Close').setEmoji('🔒').setStyle(ButtonStyle.Danger))] });
    await i.editReply(`Your ticket is open: ${c}`);
  } finally { offen.delete(i.user.id); }
}
async function ticketZu(i) {
  const c = i.channel, [, uid] = (c.topic || '').split(':'); if (!c.topic?.startsWith('ticket:')) return antwort(i, 'This is not a ticket.');
  if (!istTeam(i.member) && i.user.id !== uid) return antwort(i, 'Only the team or the ticket owner can do that.');
  await i.update({ components: [] }); await c.send('🔒 This ticket closes in 5 seconds.');
  const alle = []; let vor;
  while (alle.length < 1000) { const m = await c.messages.fetch({ limit: 100, before: vor }); if (!m.size) break; alle.push(...m.values()); vor = m.last().id; }
  const txt = alle.reverse().map(m => `[${m.createdAt.toLocaleString('en-GB', { timeZone: 'Europe/Vienna' })}] ${m.author.username}: ${m.content}${m.attachments.size ? ' ' + m.attachments.map(a => a.url).join(' ') : ''}`).join('\n');
  const log = i.guild.channels.cache.get(db.kanaele.ticketlog);
  if (log) await log.send({ embeds: [embed().setTitle(`📁 ${c.name}`).setDescription(`From: <@${uid}>\nClosed by: ${i.user}\nMessages: ${alle.length}`)], files: [new AttachmentBuilder(Buffer.from(txt || 'empty', 'utf8'), { name: `ticket-${uid}.txt` })] });
  setTimeout(() => c.delete().catch(() => {}), 5000);
}

// ── Befehle ──────────────────────────────────────
const befehle = [
  new SlashCommandBuilder().setName('setup').setDescription('Set up the whole server (server owner only)').setDefaultMemberPermissions(P.Administrator),
  new SlashCommandBuilder().setName('mod').setDescription('Post a mod with a clean layout (team and designers only)')
    .addChannelOption(o => o.setName('channel').setDescription('Where should the mod go?').setRequired(true).addChannelTypes(CT.GuildText))
    .addStringOption(o => o.setName('title').setDescription('Name of the mod').setRequired(true).setMaxLength(200))
    .addStringOption(o => o.setName('creator').setDescription('Who made the mod?').setRequired(true).setMaxLength(100))
    .addStringOption(o => o.setName('link').setDescription('Download link (https://…)').setRequired(true).setMaxLength(500))
    .addStringOption(o => o.setName('password').setDescription('Password for the file, if it has one').setMaxLength(100))
    .addAttachmentOption(o => o.setName('image').setDescription('Preview image'))
    .addStringOption(o => o.setName('text').setDescription('Short description or list').setMaxLength(900))
    .addBooleanOption(o => o.setName('ping').setDescription('Ping all members?')),
  new SlashCommandBuilder().setName('work').setDescription('Show a finished order in our-work (team and designers only)')
    .addStringOption(o => o.setName('what').setDescription('What did you make? For example: Custom Revolver').setRequired(true).setMaxLength(100))
    .addUserOption(o => o.setName('customer').setDescription('Who is it for?').setRequired(true))
    .addAttachmentOption(o => o.setName('image').setDescription('Picture of the work').setRequired(true))
    .addUserOption(o => o.setName('by').setDescription('Who made it? Empty = you'))
    .addAttachmentOption(o => o.setName('image2').setDescription('Second picture'))
    .addAttachmentOption(o => o.setName('image3').setDescription('Third picture')),
  new SlashCommandBuilder().setName('review').setDescription('Leave us a review')
    .addIntegerOption(o => o.setName('stars').setDescription('1 to 5').setRequired(true).setMinValue(1).setMaxValue(5))
    .addStringOption(o => o.setName('text').setDescription('What do you think?').setRequired(true).setMaxLength(1000)),
].map(x => x.toJSON());

async function onInteraction(i) {
  if (!i.guild) return;
  if (i.isChatInputCommand()) {
    if (i.commandName === 'setup') {
      if (i.user.id !== i.guild.ownerId) return antwort(i, 'Only the server owner can do that.');
      return i.reply({ flags: MessageFlags.Ephemeral, content: `This will create **${C.rollen.length} roles** and **${C.bereiche.reduce((a, b) => a + b.kanaele.length, 0)} channels**. Everything that already exists stays.`,
        components: [new Row().addComponents(new ButtonBuilder().setCustomId('setup_ja').setLabel('Set up server').setStyle(ButtonStyle.Danger))] });
    }
    if (i.commandName === 'mod') {
      // Zuerst antworten (Discord wartet nur 3 Sekunden). Klappt das nicht, wird die Mod trotzdem gepostet.
      const da = await i.deferReply({ flags: MessageFlags.Ephemeral }).then(() => true, e => (console.error(`/mod: Antwort kam zu spät (${Date.now() - i.createdTimestamp} ms):`, e.message), false));
      const sag = t => da ? i.editReply(t) : undefined;
      if (!darfPosten(i.member)) return sag('Only the team and designers can do that.');
      const link = i.options.getString('link'), b = i.options.getAttachment('image'), c = i.options.getChannel('channel');
      if (!/^https:\/\/\S+$/i.test(link)) return sag('The link has to start with https://.');
      if (b && !b.contentType?.startsWith('image/')) return sag('The preview has to be an image.');
      // Normale Nachricht statt Box: großer Titel, Link im Text, Bild in voller Größe darunter
      const o = k => i.options.getString(k)?.trim(), pw = o('password')?.replace(/`/g, ''), ping = i.options.getBoolean('ping') && rolle('member');
      const text = o('text')?.replace(/^[–—•-][ \t]*/gm, '- '); // alle Striche als gleiche Aufzählung
      const files = b ? [new AttachmentBuilder(b.url, { name: 'preview.' + (b.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') })] : [];
      await c.send({ content: modText({ title: o('title'), creator: o('creator'), text, link, password: pw, ping, bild: b }), files, allowedMentions: { parse: [], roles: ping ? [ping] : [] } });
      return sag(`Posted in ${c}.`);
    }
    if (i.commandName === 'work') { // fertige Bestellung in our-work zeigen, ohne jemanden zu pingen
      const da = await i.deferReply({ flags: MessageFlags.Ephemeral }).then(() => true, e => (console.error('/work: Antwort kam zu spät:', e.message), false)), sag = t => da ? i.editReply(t) : undefined;
      if (!darfPosten(i.member)) return sag('Only the team and designers can do that.');
      const c = i.guild.channels.cache.get(db.kanaele.arbeiten); if (!c) return sag('The our-work channel is missing. Run /setup first.');
      const bilder = ['image', 'image2', 'image3'].map(k => i.options.getAttachment(k)).filter(Boolean);
      if (bilder.some(b => !b.contentType?.startsWith('image/'))) return sag('All files have to be images.');
      const von = i.options.getUser('by') ?? i.user, files = bilder.map((b, n) => new AttachmentBuilder(b.url, { name: `work-${n + 1}.` + (b.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') }));
      await c.send({ content: `-# © ${new Date().getFullYear()} Afraid Modz\n**${i.options.getString('what').trim().replace(/[*\n]/g, '')}** for <@${i.options.getUser('customer').id}> by <@${von.id}>`, files, allowedMentions: { parse: [] } });
      return sag(`Posted in ${c}.`);
    }
    if (i.commandName === 'review') {
      const s = i.options.getInteger('stars'), c = i.guild.channels.cache.get(db.kanaele.bewertungen); if (!c) return antwort(i, 'The server is not set up yet.');
      if (!istTeam(i.member) && !i.member.roles.cache.has(rolle('kunde'))) return antwort(i, 'Only customers can leave a review.');
      if (db.sterne.some(x => x.user === i.user.id && Date.now() - x.zeit < 864e5)) return antwort(i, 'You already left a review today.');
      db.sterne.push({ user: i.user.id, sterne: s, zeit: Date.now() }); save();
      await c.send({ embeds: [embed().setAuthor({ name: i.user.username, iconURL: i.user.displayAvatarURL() }).setTitle('⭐'.repeat(s) + ` ${s}/5`).setDescription(i.options.getString('text'))] });
      return antwort(i, 'Thanks for your review!');
    }
  }
  if (i.isStringSelectMenu() && i.customId === 'ticket') return ticketAuf(i, i.values[0]);
  if (i.isButton()) {
    if (i.customId === 'setup_ja') {
      if (i.user.id !== i.guild.ownerId) return antwort(i, 'Only the server owner can do that.');
      await i.update({ content: 'Starting …', components: [] });
      await setup(i.guild, t => i.editReply(t).catch(() => {}));
      return i.editReply('✅ Done! Now give yourself and your team their roles.').catch(() => {});
    }
    if (i.customId === 'verify') {
      await i.deferReply({ flags: MessageFlags.Ephemeral }); // sofort antworten, sonst bricht Discord nach 3 Sekunden ab
      const id = rolle('member'), schon = i.member.roles.cache.has(id); if (!schon) await i.member.roles.add(id);
      const k = karte(null, [schon ? `**You are already verified.** You have <@&${id}>.` : `**Verified.** You now have <@&${id}>.`]);
      return i.editReply({ ...k, flags: MessageFlags.IsComponentsV2 });
    }
    if (i.customId === 'claim') { if (!istTeam(i.member)) return antwort(i, 'Only the team can do that.'); return i.reply({ embeds: [embed().setDescription(`🙋 ${i.user} is taking care of this ticket.`)] }); }
    if (i.customId === 'zu') return ticketZu(i);
  }
}

async function onJoin(m) {
  if (m.user.bot) return;
  const c = m.guild.channels.cache.get(db.kanaele.willkommen); if (!c) return;
  await c.send({ content: `${m}`, files: [bild('welcome.jpg')], embeds: [embed().setTitle(`Welcome to ${C.name}`).setDescription(`Hey ${m}, great to have you here.\n\nRead our <#${db.kanaele.regeln}> and unlock the server in <#${db.kanaele.verify}>.`).setThumbnail(m.user.displayAvatarURL({ size: 256 })).setImage('attachment://welcome.jpg').setFooter({ text: `You are member #${m.guild.memberCount}` })] });
}
// Discord legt beim ersten Boost selbst eine Booster-Rolle an. Dann gibt es nur noch diese: Aussehen und Kanalrechte übernehmen, unsere löschen
async function booster(guild) {
  await guild.roles.fetch(); const dc = guild.roles.premiumSubscriberRole, id = db.rollen.booster, alt = guild.roles.cache.get(id), r = C.rollen.find(x => x.key === 'booster');
  if (!dc || !id || dc.id === id) return;
  await dc.edit({ name: r.name, colors: { primaryColor: alt?.colors.primaryColor ?? r.farbe }, hoist: true });
  if (alt) {
    await dc.setPosition(alt.position).catch(e => console.error('Booster-Rolle nicht verschoben:', e.message));
    for (const c of guild.channels.cache.values()) {
      const o = c.permissionOverwrites?.cache.get(id); if (!o) continue;
      await c.permissionOverwrites.edit(dc.id, { ...Object.fromEntries(o.allow.toArray().map(x => [x, true])), ...Object.fromEntries(o.deny.toArray().map(x => [x, false])) });
    }
  }
  db.rollen.booster = dc.id; save();
  if (alt) await alt.delete('Nur noch eine Booster-Rolle'); console.log('Booster-Rollen zusammengelegt.');
}
async function onUpdate(alt, neu) {
  if (!!alt.premiumSince === !!neu.premiumSince) return;
  await booster(neu.guild).catch(e => console.error('Booster-Rolle:', e.message));
  const id = rolle('booster'); if (!id || neu.guild.roles.premiumSubscriberRole?.id === id) return; // die von Discord vergibt Discord selbst
  await (neu.premiumSince ? neu.roles.add(id) : neu.roles.remove(id));
}

// ── Start ────────────────────────────────────────
async function token() {
  const t = process.env.TOKEN || (fs.existsSync(ENV) && fs.readFileSync(ENV, 'utf8').match(/^TOKEN=(.+)$/m)?.[1].trim()); if (t) return t;
  if (!process.stdin.isTTY) { console.error('\n❌ Kein Token gefunden. Trag ihn in die Datei .env ein: TOKEN=…'); process.exit(1); }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const a = await new Promise(r => rl.question('\nBot-Token hier einfügen und Enter drücken:\n> ', r)); rl.close();
  fs.writeFileSync(ENV, `TOKEN=${a.trim()}\n`); return a.trim();
}
async function start() {
  const I = D.GatewayIntentBits, bot = new D.Client({ intents: [I.Guilds, I.GuildMembers, I.GuildMessages, I.MessageContent] });
  const sicher = f => (...a) => Promise.resolve(f(...a)).catch(e => { console.error('Fehler:', e.message); const i = a[0]; if (i?.isRepliable?.()) { const t = e.code === 50013 ? 'I am missing permissions. Move my role to the top in the server settings.' : 'Something went wrong. Please try again.'; (i.deferred || i.replied ? i.editReply(t) : antwort(i, t)).catch(() => {}); } });
  bot.once('clientReady', sicher(async () => {
    console.log(`\n✅ ${bot.user.tag} ist online.`);
    if (!bot.guilds.cache.size) console.log('\nLade den Bot mit diesem Link auf deinen Server ein:');
    else console.log('\nEinladungslink:');
    console.log(`https://discord.com/oauth2/authorize?client_id=${bot.user.id}&scope=bot+applications.commands&permissions=${new D.PermissionsBitField(BOT_RECHTE).bitfield}`);
    for (const g of bot.guilds.cache.values()) await g.commands.set(befehle);
    await emoji(bot).catch(e => console.error('Emoji:', e.message));
    for (const g of bot.guilds.cache.values()) await aufraeumen(g).catch(e => console.error('Aufräumen:', e.message));
    for (const g of bot.guilds.cache.values()) {
      await g.roles.fetch(); await g.channels.fetch(); if (!C.rollen.some(r => g.roles.cache.has(db.rollen[r.key]))) continue; // noch nicht eingerichtet
      for (const f of [rollenAnlegen, booster, rollenrechte, neueKanaele, verschieben, absichern, voicerechte, homies, founder, schreibrechte, sperren]) await f(g).catch(e => console.error(`${f.name}:`, e.message));
    }
    for (const g of bot.guilds.cache.values()) { await farben(g).catch(e => console.error('Rollenfarben:', e.message)); await verlaeufe(g).catch(e => console.error('Farbverläufe:', e.message)); await rollenIcons(g).catch(e => console.error('Rollen-Icons:', e.message)); }
    if (Object.keys(db.posts).length) for (const g of bot.guilds.cache.values()) await posts(g).catch(e => console.error('Nachrichten nicht aktualisiert:', e.message)); // neue Bilder und Texte nach einem Update
    for (const g of bot.guilds.cache.values()) if (g.roles.cache.has(rolle('member'))) { await beitraege(g).catch(e => console.error('Beiträge:', e.message)); await linksTauschen(g).catch(e => console.error('Links:', e.message)); await fremdePosten(g).catch(e => console.error('Fremde Mods:', e.message)); }
    // Zuletzt, weil Discord pro Kanal nur 2 Umbenennungen in 10 Minuten erlaubt und sonst wartet
    for (const g of bot.guilds.cache.values()) if (g.roles.cache.has(rolle('member'))) await umbenennen(g).catch(e => console.error('umbenennen:', e.message));
    if (bot.guilds.cache.size) console.log('\nSchreib auf deinem Server /setup, um alles einzurichten.');
  }));
  bot.on('guildCreate', sicher(async g => { await g.commands.set(befehle); console.log(`\nBot ist auf "${g.name}". Schreib dort jetzt /setup.`); }));
  bot.on('interactionCreate', sicher(onInteraction)); bot.on('guildMemberAdd', sicher(onJoin));
  bot.on('channelCreate', sicher(async c => { await new Promise(r => setTimeout(r, 8000)); if (c.guild.channels.cache.has(c.id)) await absichern(c.guild, c); })); // neue Kanäle ebenfalls
  // Hängt die Verbindung zu Discord länger als 3 Minuten, neu starten (pm2 startet den Bot sofort wieder)
  let weg = 0; setInterval(() => { weg = bot.isReady() ? 0 : weg + 1; if (weg >= 3) { console.error('Keine Verbindung zu Discord, Neustart.'); process.exit(1); } }, 60000).unref();
  process.on('unhandledRejection', e => console.error('Fehler:', e?.message || e));
  bot.on('guildMemberUpdate', sicher(onUpdate)); bot.on('error', e => console.error('Fehler:', e.message));
  try { await bot.login(await token()); } catch (e) {
    if (/disallowed intents/i.test(e.message)) console.error('\n❌ INTENTS_FEHLEN: Schalte im Developer Portal unter "Bot" diese zwei Schalter ein:\n   SERVER MEMBERS INTENT und MESSAGE CONTENT INTENT');
    else if (/token/i.test(e.message)) { fs.rmSync(ENV, { force: true }); console.error('\n❌ TOKEN_FALSCH: Der Token stimmt nicht. Starte neu und füge ihn nochmal ein.'); }
    else console.error('\n❌', e.message);
    process.exit(1);
  }
}
if (require.main === module) start();
module.exports = { rollenIcons, verlaeufe, booster, beitraege, linksTauschen, fremdePosten, founder, homies, permLink, verschieben, schreibrechte, sperren, setup, neueKanaele, rechte, inhalte, befehle, onInteraction, onJoin, onUpdate, posts, farben, aufraeumen, emoji, rollenAnlegen, umbenennen, absichern, voicerechte, rollenrechte, block, BOT_RECHTE, db };
