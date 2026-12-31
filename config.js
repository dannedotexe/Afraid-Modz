// ───────────────────────────────────────────────
//  AFRAID MODZ – hier könnt ihr alles anpassen
// ───────────────────────────────────────────────
module.exports = {
  name: 'Afraid Modz',
  serverName: 'ᴀғʀᴀɪᴅ ᴍᴏᴅᴢ',
  farbe: 0xb9a7e0,

  // Preisliste (Kanal "prices"). Einfach die Preise eintragen.
  preise: [
    ['Redux (full)', 'on request'],
    ['Gunpack', 'on request'],
    ['Revolver / single weapon', 'on request'],
    ['Minimap', 'on request'],
    ['BloodFX / Tracer', 'on request'],
    ['Clothing', 'on request'],
  ],

  // Terms of Service (Kanal "tos"): Einleitung und Paragrafen
  tosStart: 'By joining this server, opening a ticket or buying from us, you agree to the terms below. Please read them first.',
  tos: [
    ['Respect', 'No insults, no hate and no discrimination.'],
    ['No spam', 'No mass messages and no unnecessary pings.'],
    ['No advertising', 'Other servers and shops only if you have agreed it with the team first.'],
    ['Our mods', 'Do not resell, reupload or claim them as your own.'],
    ['Mods by others', 'Only post mods you are allowed to share, and always credit the creator.'],
    ['No cheats', 'No cheats, exploits or range mods. Posting them gets you banned.'],
    ['Purchases', 'We only sell through tickets. The team will never DM you first about money.'],
  ],

  // Rollen von oben nach unten. team: true = sieht Tickets und Team-Bereich, mod: true = darf moderieren, ban: true = darf zusätzlich bannen, voice: true = darf in den Talks verschieben und stummschalten, alt = frühere Farbe, wird automatisch ersetzt
  rollen: [
    { key: 'owner',      name: 'ᴏᴡɴᴇʀ',               farbe: 0x8a63d8, alt: 0xa30f1b, team: true },
    { key: 'manager',    name: 'ᴍᴀɴᴀɢᴇᴍᴇɴᴛ',          farbe: 0xa688e0, alt: 0xc2414b, team: true, mod: true, ban: true },
    { key: 'mod',        name: 'ᴍᴏᴅᴇʀᴀᴛᴏʀ',           farbe: 0xc3b1ec, alt: 0xe0777f, team: true, mod: true },
    { key: 'designer',   name: 'ᴅᴇsɪɢɴᴇʀ',            farbe: 0xd9d9de, postet: true },
    { key: 'creator',    name: 'ᴄᴏɴᴛᴇɴᴛ ᴄʀᴇᴀᴛᴏʀ',     farbe: 0xb388ff },
    { key: 'partner',    name: 'ᴘᴀʀᴛɴᴇʀ',             farbe: 0x7f8c9b },
    { key: 'vip',        name: 'ᴠɪᴘ',                 farbe: 0xe6c35c },
    { key: 'kunde',      name: 'ᴄᴜsᴛᴏᴍᴇʀ',            farbe: 0x6fbf8b },
    { key: 'booster',    name: 'ʙᴏᴏsᴛᴇʀ',             farbe: 0xf47fff },
    { key: 'homie',      name: 'ʜᴏᴍɪᴇ',               farbe: 0xe8dff5, voice: true },
    { key: 'member',     name: 'ᴍᴇᴍʙᴇʀ',              farbe: 0x8a8d93 },
  ],

  // Frühere Kanäle, die der Bot wieder löscht (nur die, die er selbst angelegt hat)
  rollenWeg: ['system'],
  weg: ['stat_member', 'stat_online', 'stat_sterne', 'kat_📊 ─ STATISTIK'],

  // Bereiche und Kanäle.
  // zugang:  start = alle | lesen = Member liest | schreiben = Member schreibt
  //          kunde / booster = nur diese Rolle | team = nur Team
  // Kanalnamen hier ganz normal schreiben, der Bot wandelt sie um: 'klein' = ᴡᴇʟᴄᴏᴍᴇ | 'fett' = 𝗪𝗘𝗟𝗖𝗢𝗠𝗘 | 'normal' = welcome
  schrift: 'klein',
  bereiche: [
    { key: 'start', name: '━━━━ 🔮 sᴛᴀʀᴛ ʜᴇʀᴇ ━━━━', zugang: 'start',  // Start
      kanaele: [
      ['willkommen', '🦋┃welcome'],
      ['regeln', '📜┃tos'],
      ['verify', '🔐┃verify'] ] },
    { key: 'wichtig', name: '━━━━ 📌 ɪɴғᴏʀᴍᴀᴛɪᴏɴ ━━━━', zugang: 'lesen',  // Important
      kanaele: [
      ['news', '📢┃announcements'],
      ['vorschau', '👀┃previews', 'A first look at new stuff before it drops'],
      ['giveaway', '🎁┃giveaways'],
      ['partner', '🤝┃partners'] ] },
    { key: 'bestellen', name: '━━━━ 🛒 ᴏʀᴅᴇʀs ━━━━', zugang: 'lesen',  // Orders
      kanaele: [
      ['preise', '💸┃prices'],
      ['ticket', '🎫┃ticket'],
      ['bewertungen', '⭐┃reviews', 'Use /review to leave a review'],
      ['arbeiten', '🎨┃our-work'] ] },
    { key: 'community', name: '━━━━ 💬 ᴄᴏᴍᴍᴜɴɪᴛʏ ━━━━', zugang: 'schreiben',  // Community
      kanaele: [
      ['chat', '💬┃chat'],
      ['media', '📸┃media'],
      ['modsuche', '🔎┃mod-search', 'Looking for a mod? Tell us what you need'],
      ['ideen', '💡┃suggestions'],
      ['befehle', '🤖┃commands'] ] },
    { key: 'eigene', name: '━━━━ 🦋 ᴀғʀᴀɪᴅ ᴍᴏᴅs ━━━━', zugang: 'lesen', posten: true,  // Afraid Mods
      kanaele: [
      ['o_redux', '🦋┃afraid-redux'],
      ['o_revo', '🦋┃afraid-revolver'],
      ['o_gunpack', '🦋┃afraid-gunpack'],
      ['o_blood', '🦋┃afraid-bloodfx'],
      ['o_map', '🦋┃afraid-minimap'],
      ['o_kleid', '🦋┃afraid-clothing'] ] },
    { key: 'waffen', name: '━━━━ 🔫 ᴡᴇᴀᴘᴏɴs ━━━━', zugang: 'lesen', posten: true,  // Weapons
      kanaele: [
      ['revolver', '🔫┃revolver'],
      ['karabiner', '🔫┃carbine'],
      ['pistolen', '🔫┃pistols'],
      ['schrot', '🔫┃shotguns'],
      ['gunpack', '📦┃gunpacks'],
      ['sound', '🔊┃soundpacks'] ] },
    { key: 'mods', name: '━━━━ 🧩 ғɪᴠᴇᴍ ᴍᴏᴅs ━━━━', zugang: 'lesen', posten: true,  // FiveM Mods
      kanaele: [
      ['redux', '🌌┃redux'],
      ['citizen', '📁┃citizen'],
      ['blood', '🩸┃bloodfx'],
      ['tracer', '✨┃tracer'],
      ['killfx', '💀┃hit-kill-effects'],
      ['minimap', '🧭┃minimaps'],
      ['hud', '🎨┃hud-colors'],
      ['himmel', '🌙┃sky-timecycle'],
      ['strassen', '🌳┃roads-trees'],
      ['kleidung', '👕┃clothing'] ] },
    { key: 'hilfe', name: '━━━━ 🔧 ʜᴇʟᴘ ━━━━', zugang: 'lesen',  // Help
      kanaele: [
      ['pfade', '📂┃mod-paths'],
      ['tutorial', '🎬┃tutorials'],
      ['reshade', '🌈┃reshade'],
      ['fix', '🔧┃fixes'] ] },
    { key: 'booster', name: '━━━━ 💎 ʙᴏᴏsᴛᴇʀ ━━━━', zugang: 'lesen',  // Booster
      kanaele: [
      ['b_vorschau', '💎┃booster-preview', 'What you get for boosting the server'],
      ['b_mods', '🔒┃booster-mods', null, 'booster'] ] },
    { key: 'kunden', name: '━━━━ 🔑 ᴄᴜsᴛᴏᴍᴇʀs ━━━━', zugang: 'kunde', posten: true,  // Customers
      kanaele: [
      ['paid', '🔑┃paid-mods'] ] },
    { key: 'voice', name: '━━━━ 🔊 ᴠᴏɪᴄᴇ ━━━━', zugang: 'schreiben', voice: true,  // Voice
      kanaele: [
      ['warte', '⏳┃Waiting Room'],
      ['talk1', '🔊┃Talk 1'],
      ['talk2', '🔊┃Talk 2'],
      ['arbeit', '👑┃Founder Talk', null, 'team'],
      ['afk', '💤┃AFK'] ] },
    { key: 'ticketkat', name: '━━━━ 🎫 ᴛɪᴄᴋᴇᴛs ━━━━', zugang: 'team',  // Tickets
      kanaele: [] },
    { key: 'team', name: '━━━━ 🔒 ᴛᴇᴀᴍ ━━━━', zugang: 'team',  // Team
      kanaele: [
      ['teamchat', '🔒┃team-chat'],
      ['ticketlog', '📁┃ticket-logs'] ] },
  ],

  tickets: [
    { id: 'buy',     emoji: '🛒', name: 'Buy',         info: 'You want to order something',   frage: 'What would you like to buy, and how would you like to pay?' },
    { id: 'help',    emoji: '🔧', name: 'Support',     info: 'Something is not working',      frage: 'Which mod is it, and what exactly happens? A screenshot helps a lot.' },
    { id: 'partner', emoji: '🤝', name: 'Partnership', info: 'You want to become a partner',  frage: 'What is your server called, and how many members does it have?' },
    { id: 'apply',   emoji: '📝', name: 'Application', info: 'You want to join the team',     frage: 'What are you applying for, and what have you done so far?' },
  ],

  // Text im Kanal "mod-paths"
  pfade: [
    ['Mod files (.rpf)', 'FiveM Application Data\\mods'],
    ['BloodFX (.dat)', 'citizen\\common\\data\\effects'],
    ['Hit effects', 'citizen\\platform\\textures'],
    ['Kill effects', 'citizen\\common\\data\\timecycle'],
    ['HUD colors and minimap', 'citizen\\common\\data\\ui'],
  ],
};
