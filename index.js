const fs = require('fs'), path = require('path'), readline = require('readline');
const D = require('discord.js');
const C = require('./config');
const { PermissionFlagsBits: P, ChannelType: CT, EmbedBuilder, ActionRowBuilder: Row, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, AttachmentBuilder, SlashCommandBuilder, MessageFlags } = D;

const ENV = path.join(__dirname, '.env'), DB = path.join(__dirname, 'daten.json');
let db = { rollen: {}, kanaele: {}, posts: {}, sterne: [], nr: 0 };
try { db = { ...db, ...JSON.parse(fs.readFileSync(DB, 'utf8')) }; } catch {}
const save = () => fs.writeFileSync(DB, JSON.stringify(db, null, 2));

// Rechte, die der Bot braucht (steckt im Einladungslink)
const BOT_RECHTE = [P.ManageGuild, P.ManageRoles, P.ManageChannels, P.ViewChannel, P.SendMessages, P.SendMessagesInThreads, P.EmbedLinks, P.AttachFiles, P.ReadMessageHistory,
  P.ManageMessages, P.MentionEveryone, P.AddReactions, P.UseExternalEmojis, P.UseApplicationCommands, P.Connect, P.Speak, P.Stream, P.ModerateMembers, P.KickMembers, P.MoveMembers, P.MuteMembers];
const LESEN = [P.ViewChannel, P.ReadMessageHistory], SCHREIBEN = [P.SendMessages, P.AttachFiles, P.EmbedLinks, P.AddReactions, P.UseApplicationCommands], REDEN = [P.Connect, P.Speak, P.Stream];
const MODRECHTE = [P.ManageMessages, P.ModerateMembers, P.KickMembers, P.MoveMembers, P.MuteMembers];

const bild = n => new AttachmentBuilder(path.join(__dirname, 'bilder', n));
const embed = () => new EmbedBuilder().setColor(C.farbe).setFooter({ text: C.name });
let logo = '🦋'; // wird beim Start durch das eigene Emoji ersetzt
// Karte mit Bild oben, Text und Knopf direkt darin
const karte = (datei, text, ...knoepfe) => ({ flags: MessageFlags.IsComponentsV2, files: [bild(datei)], components: [new D.ContainerBuilder().setAccentColor(C.farbe)
  .addMediaGalleryComponents(new D.MediaGalleryBuilder().addItems(new D.MediaGalleryItemBuilder().setURL('attachment://' + datei)))
  .addTextDisplayComponents(new D.TextDisplayBuilder().setContent(text)).addActionRowComponents(new Row().addComponents(...knoepfe))] });
const rolle = k => db.rollen[k];
const teamIds = () => C.rollen.filter(r => r.team).map(r => rolle(r.key)).filter(Boolean);
const istTeam = m => m.permissions.has(P.Administrator) || m.guild.ownerId === m.id || teamIds().some(id => m.roles.cache.has(id));
const darfPosten = m => istTeam(m) || C.rollen.filter(r => r.postet).some(r => m.roles.cache.has(rolle(r.key)));
const antwort = (i, content) => i.reply({ content, flags: MessageFlags.Ephemeral });

// ── Rechte pro Kanal ─────────────────────────────
function rechte(guild, zugang, voice, posten) {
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
  if (posten) C.rollen.filter(r => r.postet).forEach(r => add(rolle(r.key), [...LESEN, ...SCHREIBEN]));
  teamIds().forEach(id => add(id, voice ? [P.ViewChannel, ...REDEN] : [...LESEN, ...SCHREIBEN]));
  add(guild.members.me.id, voice ? [P.ViewChannel, P.Connect, P.ManageChannels] : [...LESEN, ...SCHREIBEN, P.ManageChannels, P.ManageMessages]);
  return o;
}

// ── Server einrichten ────────────────────────────
async function setup(guild, melde = () => {}) {
  await guild.roles.fetch(); await guild.channels.fetch();
  await melde('Rollen werden erstellt …');
  for (const r of C.rollen) {
    if (guild.roles.cache.has(db.rollen[r.key])) continue;
    const da = guild.roles.cache.find(x => x.name === r.name);
    db.rollen[r.key] = (da || await guild.roles.create({ name: r.name, colors: { primaryColor: r.farbe }, hoist: true, mentionable: false, permissions: r.mod ? MODRECHTE : [] })).id; save();
  }
  let n = 0;
  for (const b of C.bereiche) {
    await melde(`Kanäle werden erstellt … (${++n}/${C.bereiche.length})`);
    const kk = 'kat_' + (b.key || b.name);
    let kat = guild.channels.cache.get(db.kanaele[kk]) || guild.channels.cache.find(c => c.type === CT.GuildCategory && c.name === b.name);
    if (!kat) kat = await guild.channels.create({ name: b.name, type: CT.GuildCategory, permissionOverwrites: rechte(guild, b.zugang, b.voice, b.posten) });
    db.kanaele[kk] = kat.id; save();
    for (const [key, name, topic, zugang] of b.kanaele) {
      if (guild.channels.cache.has(db.kanaele[key])) continue;
      const da = guild.channels.cache.find(c => c.name === name && c.parentId === kat.id);
      const c = da || await guild.channels.create({ name, type: b.voice ? CT.GuildVoice : CT.GuildText, parent: kat.id, topic: b.voice ? undefined : (topic || undefined), permissionOverwrites: rechte(guild, zugang || b.zugang, b.voice, b.posten) });
      db.kanaele[key] = c.id; save();
    }
  }
  await melde('Nachrichten werden gepostet …');
  await farben(guild);
  await posts(guild);
  if (!guild.icon) await guild.setIcon(path.join(__dirname, 'bilder', 'icon.png')).catch(() => {});
  await guild.edit({ afkChannel: db.kanaele.afk, afkTimeout: 900 }).catch(() => {});
  await aufraeumen(guild);
}

function inhalte() {
  const kanal = k => `<#${db.kanaele[k]}>`;
  return {
    regeln: { files: [bild('regeln.jpg')], embeds: [embed().setImage('attachment://regeln.jpg').setTitle('📜 Serverregeln').setDescription(C.regeln.map(([t, x], i) => `**${i + 1}. ${t}**\n${x}`).join('\n\n'))] },
    verify: karte('verify.jpg', `### Verifizierung\nLies dir zuerst ${kanal('regeln')} durch. Mit dem Knopf stimmst du den Regeln zu und siehst danach den ganzen Server.`,
      new ButtonBuilder().setCustomId('verify').setLabel('Verifizieren').setEmoji(logo).setStyle(ButtonStyle.Secondary)),
    preise: { files: [bild('preise.jpg')], embeds: [embed().setImage('attachment://preise.jpg').setTitle('💸 Preisliste').setDescription(C.preise.map(([a, b]) => `**${a}**\n${b}`).join('\n\n') + `\n\nBestellen könnt ihr in ${kanal('ticket')}.`)] },
    ticket: { files: [bild('tickets.jpg')], embeds: [embed().setImage('attachment://tickets.jpg').setTitle('🎫 Bestellen & Hilfe').setDescription('Wähle unten aus, worum es geht. Danach öffnet sich ein privater Kanal, den nur du und das Team sehen.')],
      components: [new Row().addComponents(new StringSelectMenuBuilder().setCustomId('ticket').setPlaceholder('Worum geht es?').addOptions(C.tickets.map(t => ({ label: t.name, value: t.id, description: t.info, emoji: t.emoji }))))] },
    pfade: { embeds: [embed().setTitle('📂 Wohin kommen die Dateien?').setDescription('**Ordner öffnen:** Windows-Taste + R drücken und das hier eingeben:\n```%localappdata%\\FiveM\\FiveM.app```\n' + C.pfade.map(([a, b]) => `**${a}**\n\`${b}\``).join('\n\n') + '\n\n**Wichtig:** FiveM vorher ganz schließen. Pro Sache nur eine Mod reinlegen, also zum Beispiel nicht zwei Minimaps gleichzeitig.')] },
    b_vorschau: { embeds: [embed().setTitle('💎 Server boosten').setDescription(`Mit einem Boost bekommst du:\n\n• Zugang zu ${kanal('b_mods')}\n• die Rolle <@&${rolle('booster')}>\n• neue Sachen vor allen anderen`)] },
  };
}
// Bestehende Rollen umfärben, aber nur, wenn noch die frühere Farbe drauf ist (eigene Farben bleiben)
async function farben(guild) {
  await guild.roles.fetch();
  for (const r of C.rollen) {
    const da = r.alt !== undefined && guild.roles.cache.get(db.rollen[r.key]);
    if (da && da.colors.primaryColor === r.alt) await da.setColors({ primaryColor: r.farbe }).catch(e => console.error(`Farbe von ${r.name} nicht geändert:`, e.message));
  }
}
async function emoji(bot) {
  const alle = await bot.application.emojis.fetch(), da = alle.find(e => e.name === 'afraid') || await bot.application.emojis.create({ attachment: path.join(__dirname, 'bilder', 'emoji.png'), name: 'afraid' });
  logo = { id: da.id, name: da.name };
}
async function posts(guild) {
  for (const [k, inhalt] of Object.entries(inhalte())) {
    const c = guild.channels.cache.get(db.kanaele[k]) || await guild.channels.fetch(db.kanaele[k]).catch(() => null); if (!c) continue;
    const alt = db.posts[k] && await c.messages.fetch(db.posts[k]).catch(() => null);
    // Alte Nachricht bearbeiten; geht das nicht (neues Format), neu posten und die alte löschen
    if (alt && await alt.edit({ ...inhalt, ...(inhalt.flags ? { content: null, embeds: [] } : {}), attachments: [] }).then(() => true, e => (console.error(`Nachricht ${k} wird neu gepostet:`, e.message), false))) continue;
    db.posts[k] = (await c.send(inhalt)).id; save(); if (alt) await alt.delete().catch(() => {});
  }
}
async function aufraeumen(guild) {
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
  if (da) return i.editReply(`Du hast schon ein offenes Ticket: ${da}`);
  if (offen.has(i.user.id)) return i.editReply('Dein Ticket wird gerade erstellt.');
  offen.add(i.user.id);
  try {
    db.nr++; save();
    const perms = [{ id: i.guild.roles.everyone.id, deny: [P.ViewChannel] }, { id: i.user.id, allow: [...LESEN, ...SCHREIBEN] }, { id: i.guild.members.me.id, allow: [...LESEN, ...SCHREIBEN, P.ManageChannels, P.ManageMessages] }, ...teamIds().map(id => ({ id, allow: [...LESEN, ...SCHREIBEN] }))];
    const c = await i.guild.channels.create({ name: `${t.emoji}・${t.id}-${String(db.nr).padStart(3, '0')}`, type: CT.GuildText, parent: db.kanaele.kat_ticketkat, topic: `ticket:${i.user.id}:${t.id}`, permissionOverwrites: perms });
    await c.send({ content: `${i.user} ${teamIds().map(id => `<@&${id}>`).join(' ')}`, allowedMentions: { users: [i.user.id], roles: teamIds() },
      embeds: [embed().setTitle(`${t.emoji} ${t.name}`).setDescription(`Hey ${i.user}, das Team meldet sich gleich bei dir.\n\n**${t.frage}**`)],
      components: [new Row().addComponents(new ButtonBuilder().setCustomId('claim').setLabel('Übernehmen').setEmoji('🙋').setStyle(ButtonStyle.Secondary), new ButtonBuilder().setCustomId('zu').setLabel('Schließen').setEmoji('🔒').setStyle(ButtonStyle.Danger))] });
    await i.editReply(`Dein Ticket ist offen: ${c}`);
  } finally { offen.delete(i.user.id); }
}
async function ticketZu(i) {
  const c = i.channel, [, uid] = (c.topic || '').split(':'); if (!c.topic?.startsWith('ticket:')) return antwort(i, 'Das ist kein Ticket.');
  if (!istTeam(i.member) && i.user.id !== uid) return antwort(i, 'Das darf nur das Team oder der Ersteller.');
  await i.update({ components: [] }); await c.send('🔒 Ticket wird in 5 Sekunden geschlossen.');
  const alle = []; let vor;
  while (alle.length < 1000) { const m = await c.messages.fetch({ limit: 100, before: vor }); if (!m.size) break; alle.push(...m.values()); vor = m.last().id; }
  const txt = alle.reverse().map(m => `[${m.createdAt.toLocaleString('de-AT', { timeZone: 'Europe/Vienna' })}] ${m.author.username}: ${m.content}${m.attachments.size ? ' ' + m.attachments.map(a => a.url).join(' ') : ''}`).join('\n');
  const log = i.guild.channels.cache.get(db.kanaele.ticketlog);
  if (log) await log.send({ embeds: [embed().setTitle(`📁 ${c.name}`).setDescription(`Von: <@${uid}>\nGeschlossen von: ${i.user}\nNachrichten: ${alle.length}`)], files: [new AttachmentBuilder(Buffer.from(txt || 'leer', 'utf8'), { name: `ticket-${uid}.txt` })] });
  setTimeout(() => c.delete().catch(() => {}), 5000);
}

// ── Befehle ──────────────────────────────────────
const befehle = [
  new SlashCommandBuilder().setName('setup').setDescription('Richtet den ganzen Server ein (nur Server-Besitzer)').setDefaultMemberPermissions(P.Administrator),
  new SlashCommandBuilder().setName('mod').setDescription('Postet eine Mod schön formatiert (nur Team und Designer)')
    .addChannelOption(o => o.setName('kanal').setDescription('Wohin soll die Mod?').setRequired(true).addChannelTypes(CT.GuildText))
    .addStringOption(o => o.setName('titel').setDescription('Name der Mod').setRequired(true).setMaxLength(200))
    .addStringOption(o => o.setName('ersteller').setDescription('Wer hat die Mod gemacht?').setRequired(true).setMaxLength(100))
    .addStringOption(o => o.setName('link').setDescription('Download-Link (https://…)').setRequired(true).setMaxLength(500))
    .addAttachmentOption(o => o.setName('bild').setDescription('Vorschaubild'))
    .addStringOption(o => o.setName('text').setDescription('Kurze Beschreibung').setMaxLength(1500)),
  new SlashCommandBuilder().setName('bewerten').setDescription('Gib uns eine Bewertung')
    .addIntegerOption(o => o.setName('sterne').setDescription('1 bis 5').setRequired(true).setMinValue(1).setMaxValue(5))
    .addStringOption(o => o.setName('text').setDescription('Was sagst du dazu?').setRequired(true).setMaxLength(1000)),
].map(x => x.toJSON());

async function onInteraction(i) {
  if (!i.guild) return;
  if (i.isChatInputCommand()) {
    if (i.commandName === 'setup') {
      if (i.user.id !== i.guild.ownerId) return antwort(i, 'Das darf nur der Server-Besitzer.');
      return i.reply({ flags: MessageFlags.Ephemeral, content: `Ich erstelle jetzt **${C.rollen.length} Rollen** und **${C.bereiche.reduce((a, b) => a + b.kanaele.length, 0)} Kanäle**. Bestehende Kanäle werden nicht gelöscht.`,
        components: [new Row().addComponents(new ButtonBuilder().setCustomId('setup_ja').setLabel('Server einrichten').setStyle(ButtonStyle.Danger))] });
    }
    if (i.commandName === 'mod') {
      if (!darfPosten(i.member)) return antwort(i, 'Das dürfen nur Team und Designer.');
      const link = i.options.getString('link'), b = i.options.getAttachment('bild'), c = i.options.getChannel('kanal');
      if (!/^https:\/\/\S+$/i.test(link)) return antwort(i, 'Der Link muss mit https:// anfangen.');
      if (b && !b.contentType?.startsWith('image/')) return antwort(i, 'Das Vorschaubild muss ein Bild sein.');
      await i.deferReply({ flags: MessageFlags.Ephemeral });
      const e = embed().setTitle(i.options.getString('titel')).addFields({ name: 'Ersteller', value: i.options.getString('ersteller'), inline: true }, { name: 'Gepostet von', value: `${i.user}`, inline: true });
      if (i.options.getString('text')) e.setDescription(i.options.getString('text'));
      const files = []; if (b) { const n = 'vorschau.' + (b.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, ''); files.push(new AttachmentBuilder(b.url, { name: n })); e.setImage('attachment://' + n); }
      await c.send({ embeds: [e], files, components: [new Row().addComponents(new ButtonBuilder().setLabel('Download').setEmoji('📥').setStyle(ButtonStyle.Link).setURL(link))] });
      return i.editReply(`Gepostet in ${c}.`);
    }
    if (i.commandName === 'bewerten') {
      const s = i.options.getInteger('sterne'), c = i.guild.channels.cache.get(db.kanaele.bewertungen); if (!c) return antwort(i, 'Der Server ist noch nicht eingerichtet.');
      if (!istTeam(i.member) && !i.member.roles.cache.has(rolle('kunde'))) return antwort(i, 'Bewerten können nur Kunden.');
      if (db.sterne.some(x => x.user === i.user.id && Date.now() - x.zeit < 864e5)) return antwort(i, 'Du hast heute schon bewertet.');
      db.sterne.push({ user: i.user.id, sterne: s, zeit: Date.now() }); save();
      await c.send({ embeds: [embed().setAuthor({ name: i.user.username, iconURL: i.user.displayAvatarURL() }).setTitle('⭐'.repeat(s) + ` ${s}/5`).setDescription(i.options.getString('text'))] });
      return antwort(i, 'Danke für deine Bewertung!');
    }
  }
  if (i.isStringSelectMenu() && i.customId === 'ticket') return ticketAuf(i, i.values[0]);
  if (i.isButton()) {
    if (i.customId === 'setup_ja') {
      if (i.user.id !== i.guild.ownerId) return antwort(i, 'Das darf nur der Server-Besitzer.');
      await i.update({ content: 'Los geht\'s …', components: [] });
      await setup(i.guild, t => i.editReply(t).catch(() => {}));
      return i.editReply('✅ Fertig! Gib dir und deinem Team jetzt die Rollen. Preise und Regeln änderst du in `config.js`, danach den Bot neu starten und nochmal `/setup` machen.').catch(() => {});
    }
    if (i.customId === 'verify') {
      const id = rolle('member'); if (i.member.roles.cache.has(id)) return antwort(i, 'Du bist schon verifiziert.');
      await i.member.roles.add(id); return antwort(i, `✅ Willkommen bei ${C.name}! Du siehst jetzt den ganzen Server.`);
    }
    if (i.customId === 'claim') { if (!istTeam(i.member)) return antwort(i, 'Das darf nur das Team.'); return i.reply({ embeds: [embed().setDescription(`🙋 ${i.user} kümmert sich um dieses Ticket.`)] }); }
    if (i.customId === 'zu') return ticketZu(i);
  }
}

async function onJoin(m) {
  const c = m.guild.channels.cache.get(db.kanaele.willkommen); if (!c || m.user.bot) return;
  await c.send({ content: `${m}`, files: [bild('willkommen.jpg')], embeds: [embed().setTitle(`Willkommen bei ${C.name}`).setDescription(`Hey ${m}, schön, dass du da bist.\n\nLies die <#${db.kanaele.regeln}> und hol dir deinen Zugang in <#${db.kanaele.verify}>.`).setThumbnail(m.user.displayAvatarURL({ size: 256 })).setImage('attachment://willkommen.jpg').setFooter({ text: `Du bist Mitglied Nr. ${m.guild.memberCount}` })] });
}
async function onUpdate(alt, neu) {
  const id = rolle('booster'); if (!id || !!alt.premiumSince === !!neu.premiumSince) return;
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
  const sicher = f => (...a) => Promise.resolve(f(...a)).catch(e => { console.error('Fehler:', e.message); const i = a[0]; if (i?.isRepliable?.()) { const t = e.code === 50013 ? 'Mir fehlen Rechte. Zieh meine Rolle in den Servereinstellungen ganz nach oben.' : 'Da ist etwas schiefgelaufen. Schau ins Bot-Fenster.'; (i.deferred || i.replied ? i.editReply(t) : antwort(i, t)).catch(() => {}); } });
  bot.once('clientReady', sicher(async () => {
    console.log(`\n✅ ${bot.user.tag} ist online.`);
    if (!bot.guilds.cache.size) console.log('\nLade den Bot mit diesem Link auf deinen Server ein:');
    else console.log('\nEinladungslink:');
    console.log(`https://discord.com/oauth2/authorize?client_id=${bot.user.id}&scope=bot+applications.commands&permissions=${new D.PermissionsBitField(BOT_RECHTE).bitfield}`);
    for (const g of bot.guilds.cache.values()) await g.commands.set(befehle);
    await emoji(bot).catch(e => console.error('Emoji:', e.message));
    for (const g of bot.guilds.cache.values()) await aufraeumen(g).catch(e => console.error('Aufräumen:', e.message));
    for (const g of bot.guilds.cache.values()) await farben(g).catch(e => console.error('Rollenfarben:', e.message));
    if (Object.keys(db.posts).length) for (const g of bot.guilds.cache.values()) await posts(g).catch(e => console.error('Nachrichten nicht aktualisiert:', e.message)); // neue Bilder und Texte nach einem Update
    if (bot.guilds.cache.size) console.log('\nSchreib auf deinem Server /setup, um alles einzurichten.');
  }));
  bot.on('guildCreate', sicher(async g => { await g.commands.set(befehle); console.log(`\nBot ist auf "${g.name}". Schreib dort jetzt /setup.`); }));
  bot.on('interactionCreate', sicher(onInteraction)); bot.on('guildMemberAdd', sicher(onJoin)); bot.on('guildMemberUpdate', sicher(onUpdate)); bot.on('error', e => console.error('Fehler:', e.message));
  try { await bot.login(await token()); } catch (e) {
    if (/disallowed intents/i.test(e.message)) console.error('\n❌ INTENTS_FEHLEN: Schalte im Developer Portal unter "Bot" diese zwei Schalter ein:\n   SERVER MEMBERS INTENT und MESSAGE CONTENT INTENT');
    else if (/token/i.test(e.message)) { fs.rmSync(ENV, { force: true }); console.error('\n❌ TOKEN_FALSCH: Der Token stimmt nicht. Starte neu und füge ihn nochmal ein.'); }
    else console.error('\n❌', e.message);
    process.exit(1);
  }
}
if (require.main === module) start();
module.exports = { setup, rechte, inhalte, befehle, onInteraction, onJoin, onUpdate, posts, farben, aufraeumen, emoji, BOT_RECHTE, db };
