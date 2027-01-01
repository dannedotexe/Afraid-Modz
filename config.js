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

  // Rollen von oben nach unten. team: true = sieht Tickets und Team-Bereich, mod: true = darf moderieren, ban: true = darf zusätzlich bannen, voice: true = darf in die Talks und den Homie Talk, dort verschieben und stummschalten, founder: true = darf in den Founder Talk, alt = frühere Farbe, wird automatisch ersetzt
  // verlauf = zweite Farbe für den Farbverlauf ('holo' = Hologramm). Geht nur, solange der Server die Rollenstile durch Boosts hat.
  // icon = Nummer der Icon-Datei. Um 1 erhöhen, wenn das Bild in bilder/rollen neu ist, dann tauscht der Bot es einmal aus
  rollen: [
    { key: 'owner',      name: 'ᴏᴡɴᴇʀ',               farbe: 0x5900ff, verlauf: 0x99add6, icon: 3, alt: 0xa30f1b, team: true, founder: true },
    { key: 'manager',    name: 'ᴄᴏ-ᴏᴡɴᴇʀ',            farbe: 0xa688e0, icon: 2, verlauf: 0xff8fd8, alt: 0xc2414b, team: true, founder: true, mod: true, ban: true },
    { key: 'mod',        name: 'ᴍᴏᴅᴇʀᴀᴛᴏʀ',           farbe: 0xc3b1ec, icon: 2, verlauf: 0x7fb2ff, alt: 0xe0777f, team: true, mod: true },
    { key: 'designer',   name: 'ᴅᴇsɪɢɴᴇʀ',            farbe: 0xd9d9de, icon: 2, verlauf: 0xff9a5c, postet: true },
    { key: 'creator',    name: 'ᴄᴏɴᴛᴇɴᴛ ᴄʀᴇᴀᴛᴏʀ',     farbe: 0xb388ff, icon: 2, verlauf: 0x5ce1e6 },
    { key: 'media',      name: 'ᴍᴇᴅɪᴀ',               farbe: 0xd3a6e8, icon: 2, verlauf: 0xff8fa3 }, // darf in 📸┃media posten
    { key: 'partner',    name: 'ᴘᴀʀᴛɴᴇʀ',             farbe: 0x7f8c9b, icon: 2, verlauf: 0xc9d6e6 },
    { key: 'vip',        name: 'ᴠɪᴘ',                 farbe: 0xe6c35c, icon: 2, verlauf: 0xfff3c4 },
    { key: 'kunde',      name: 'ᴄᴜsᴛᴏᴍᴇʀ',            farbe: 0x6fbf8b, icon: 2, verlauf: 0xb8f2a0 },
    { key: 'booster',    name: 'ʙᴏᴏsᴛᴇʀ',             farbe: 0xf47fff, icon: 2, verlauf: 0x9b6bff },
    { key: 'homie',      name: 'ʜᴏᴍɪᴇ',               farbe: 0xe8dff5, icon: 2, verlauf: 0xb48cff, voice: true },
    { key: 'member',     name: 'ᴍᴇᴍʙᴇʀ',              farbe: 0x8a8d93, icon: 2 },
  ],

  // Frühere Kanäle, die der Bot wieder löscht (nur die, die er selbst angelegt hat)
  rollenWeg: ['system'],
  weg: ['stat_member', 'stat_online', 'stat_sterne', 'kat_📊 ─ STATISTIK'],

  // Bereiche und Kanäle.
  // zugang:  start = alle | lesen = Member liest | schreiben = Member schreibt
  //          kunde / booster = nur diese Rolle | team = nur Team | homie = Rollen mit voice: true und Team | founder = nur Rollen mit founder: true
  // Kanalnamen hier ganz normal schreiben, der Bot wandelt sie um: 'klein' = ᴡᴇʟᴄᴏᴍᴇ | 'fett' = 𝗪𝗘𝗟𝗖𝗢𝗠𝗘 | 'normal' = welcome
  schrift: 'klein',
  bereiche: [
    { key: 'start', name: '━━━━ 🔮 sᴛᴀʀᴛ ʜᴇʀᴇ ━━━━', zugang: 'start',  // Start
      kanaele: [
      ['willkommen', '🦋┃welcome'],
      ['regeln', '📜┃tos'],
      ['verify', '🔐┃verify'],
      ['permlink', '🔗┃perm-link', 'Our link that never expires'] ] },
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
      ['media', '📸┃media', 'Only the Media role can post here', 'lesen', 'media'], // letzter Wert: Rolle, die hier posten darf
      ['modsuche', '🔎┃mod-search', 'Looking for a mod? Tell us what you need'],
      ['ideen', '💡┃suggestions'],
      ['befehle', '🤖┃commands'] ] },
    { key: 'eigene', name: '━━━━ 🦋 ᴀғʀᴀɪᴅ ᴍᴏᴅs ━━━━', zugang: 'lesen', posten: true,  // Afraid Mods
      kanaele: [
      ['o_redux', '🦋┃afraid-redux'],
      ['o_revo', '🦋┃afraid-revolver'],
      ['o_karabiner', '🦋┃afraid-carbine'],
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
    { key: 'extras', name: '━━━━ ✨ ᴇxᴛʀᴀs ━━━━', zugang: 'lesen',  // Extras
      kanaele: [
      ['wallpaper', '🌄┃wallpapers', 'Wallpapers for your PC and phone'],
      ['songs', '🎵┃montage-songs', 'Songs for your montages'] ] },
    { key: 'programme', name: '━━━━ 💻 ᴘʀᴏɢʀᴀᴍs ━━━━', zugang: 'lesen',  // Programs
      kanaele: [
      ['p_openiv', '📁┃openiv', 'Open and edit GTA files'],
      ['p_winrar', '📦┃winrar', 'Unpack .rar and .zip files'],
      ['p_afix', '🧰┃archive-fix', 'Fix edited RPF archives'],
      ['p_viewer', '🦋┃mods-viewer', 'Look inside a mod before you install it'] ] },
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
      ['homietalk', '🦋┃Homie Talk', null, 'homie'],
      ['arbeit', '👑┃Founder Talk', null, 'founder'],
      ['afk', '💤┃AFK'] ] },
    { key: 'ticketkat', name: '━━━━ 🎫 ᴛɪᴄᴋᴇᴛs ━━━━', zugang: 'team',  // Tickets
      kanaele: [] },
    { key: 'team', name: '━━━━ 🔒 ᴛᴇᴀᴍ ━━━━', zugang: 'team',  // Team
      kanaele: [
      ['teamchat', '🔒┃team-chat'],
      ['designchat', '🎨┃designer-chat', 'Only for designers and the team', 'team', 'designer'],
      ['ticketlog', '📁┃ticket-logs'] ] },
  ],

  tickets: [
    { id: 'buy',     emoji: '🛒', name: 'Buy',         info: 'You want to order something',   frage: 'What would you like to buy, and how would you like to pay?' },
    { id: 'help',    emoji: '🔧', name: 'Support',     info: 'Something is not working',      frage: 'Which mod is it, and what exactly happens? A screenshot helps a lot.' },
    { id: 'partner', emoji: '🤝', name: 'Partnership', info: 'You want to become a partner',  frage: 'What is your server called, and how many members does it have?' },
    { id: 'apply',   emoji: '📝', name: 'Application', info: 'You want to join the team',     frage: 'What are you applying for, and what have you done so far?' },
  ],

  // Kanäle unter "Programs": Name, Erklärung, Schritte, Hinweis, Knopf (Link) oder Datei aus dem Ordner "dateien"
  programme: {
    p_openiv: { titel: 'OpenIV', bild: 'programs.jpg', text: 'Opens GTA V archives, so you can look inside an .rpf and swap models or textures.',
      schritte: ['Download and install it', 'Choose GTA V for Windows and pick your game folder', 'Turn on **Edit mode** before you change anything'],
      hinweis: 'Always make a backup first. To install our FiveM mods you do **not** need OpenIV.', link: 'https://openiv.com/', knopf: 'openiv.com' },
    p_winrar: { titel: 'WinRAR', bild: 'programs.jpg', text: 'Unpacks .rar and .zip files. Many mods are packed like that.',
      schritte: ['Download the 64-bit version for Windows and install it', 'Right-click the downloaded mod', 'Choose **Extract here**'],
      hinweis: 'A .zip opens in Windows even without WinRAR.', link: 'https://www.rarlab.com/download.htm', knopf: 'rarlab.com' },
    p_afix: { titel: 'ArchiveFix', bild: 'programs.jpg', text: 'Encrypts an .rpf again after you edited it, so the game can load it without OpenIV.',
      schritte: ['Download it from the creator\'s thread and unpack it', 'Start GTA V once and run `archivefix.exe fetch` to get the keys', 'Drag your edited .rpf onto **ArchiveFix.exe**'],
      hinweis: 'Mods for the FiveM `mods` folder do **not** need this. Only use the link from the creator, there are many fake copies.', link: 'https://gtaforums.com/topic/871168-affix-fix-your-rpf-archives-and-work-without-openiv/', knopf: 'GTAForums' },
    p_viewer: { titel: 'Afraid Mods Viewer', bild: 'viewer.jpg', text: 'Our own tool. See weapon skins and clothing in 3D, plus textures, BloodFX and minimaps, without starting the game.',
      schritte: ['Download the file below', 'Double-click it, it opens in your browser', 'Drag an .rpf or .zip into the window'],
      hinweis: 'Your files stay on your PC, nothing gets uploaded. Works without internet.', datei: 'Afraid_Mods_Viewer.html' },
  },

  // Text im Kanal "mod-paths"
  pfade: [
    ['Mod files (.rpf)', 'FiveM Application Data\\mods'],
    ['BloodFX (.dat)', 'citizen\\common\\data\\effects'],
    ['Hit effects', 'citizen\\platform\\textures'],
    ['Kill effects', 'citizen\\common\\data\\timecycle'],
    ['HUD colors and minimap', 'citizen\\common\\data\\ui'],
  ],
};
