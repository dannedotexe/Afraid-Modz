// ───────────────────────────────────────────────
//  AFRAID MODZ – hier könnt ihr alles anpassen
// ───────────────────────────────────────────────
module.exports = {
  name: 'Afraid Modz',
  farbe: 0xb9a7e0,

  // Preisliste (steht im Kanal "preise"). Einfach die Preise eintragen.
  preise: [
    ['Redux (komplett)', 'auf Anfrage'],
    ['Gunpack', 'auf Anfrage'],
    ['Revolver / einzelne Waffe', 'auf Anfrage'],
    ['Minimap', 'auf Anfrage'],
    ['BloodFX / Tracer', 'auf Anfrage'],
    ['Kleidung', 'auf Anfrage'],
  ],

  regeln: [
    ['Respekt', 'Kein Beleidigen, kein Hass, keine Diskriminierung.'],
    ['Kein Spam', 'Keine Massen-Nachrichten und kein unnötiges Pingen.'],
    ['Keine Werbung', 'Andere Server und Shops nur nach Absprache mit dem Team.'],
    ['Unsere Mods', 'Nicht weiterverkaufen und nicht als eure eigenen ausgeben.'],
    ['Fremde Mods', 'Postet nur Mods, die ihr posten dürft, und nennt den Ersteller.'],
    ['Keine Cheats', 'Keine Cheats, Exploits oder Range-Mods. Wer sowas postet, fliegt.'],
    ['Käufe nur im Ticket', 'Das Team schreibt euch nie zuerst privat wegen Geld an.'],
  ],

  // Rollen von oben nach unten. team: true = sieht Tickets und Team-Bereich, alt = frühere Farbe, wird automatisch ersetzt
  rollen: [
    { key: 'owner',    name: '👑 Owner',           farbe: 0x8a63d8, alt: 0xa30f1b, team: true },
    { key: 'manager',  name: '⚔️ Management',      farbe: 0xa688e0, alt: 0xc2414b, team: true },
    { key: 'mod',      name: '🛡️ Moderator',       farbe: 0xc3b1ec, alt: 0xe0777f, team: true, mod: true },
    { key: 'designer', name: '🎨 Designer',        farbe: 0xd9d9de, postet: true },
    { key: 'creator',  name: '🎬 Content Creator', farbe: 0xb388ff },
    { key: 'partner',  name: '🤝 Partner',         farbe: 0x7f8c9b },
    { key: 'vip',      name: '⭐ VIP',             farbe: 0xe6c35c },
    { key: 'kunde',    name: '💸 Kunde',           farbe: 0x6fbf8b },
    { key: 'booster',  name: '💎 Booster',         farbe: 0xf47fff },
    { key: 'member',   name: '🩸 Member',          farbe: 0x8a8d93 },
  ],

  // Bereiche und Kanäle.
  // zugang:  start = alle | lesen = Member liest | schreiben = Member schreibt
  //          kunde / booster = nur diese Rolle | team = nur Team | stats = nur Anzeige
  bereiche: [
    { name: '📊 ─ STATISTIK', zugang: 'stats', voice: true, kanaele: [
      ['stat_member', '👥 Mitglieder: 0'], ['stat_online', '🌐 Online: 0'], ['stat_sterne', '⭐ Bewertung: –'] ] },
    { name: '🚪 ─ START', zugang: 'start', kanaele: [
      ['willkommen', '👋・willkommen'], ['regeln', '📜・regeln'], ['verify', '✅・verify'] ] },
    { name: '📌 ─ WICHTIG', zugang: 'lesen', kanaele: [
      ['news', '📢・ankündigungen'], ['vorschau', '👀・vorschau', 'Einblicke in neue Sachen, bevor sie rauskommen'],
      ['giveaway', '🎉・giveaways'], ['partner', '🤝・partner'] ] },
    { name: '🛒 ─ BESTELLEN', zugang: 'lesen', kanaele: [
      ['preise', '💸・preise'], ['ticket', '🎫・ticket'], ['bewertungen', '⭐・bewertungen', 'Mit /bewerten könnt ihr eine Bewertung abgeben'],
      ['arbeiten', '💼・unsere-arbeiten'] ] },
    { name: '💬 ─ COMMUNITY', zugang: 'schreiben', kanaele: [
      ['chat', '💬・chat'], ['media', '📸・media'], ['modsuche', '🔎・mod-suche', 'Ihr sucht eine Mod? Schreibt hier rein, was ihr braucht'],
      ['ideen', '💡・vorschläge'], ['befehle', '🤖・befehle'] ] },
    { name: '🕷️ ─ AFRAID MODS', zugang: 'lesen', posten: true, kanaele: [
      ['o_redux', '🌑・afraid-redux'], ['o_revo', '🔫・afraid-revolver'], ['o_gunpack', '📦・afraid-gunpack'],
      ['o_blood', '🩸・afraid-bloodfx'], ['o_map', '🗺️・afraid-minimap'], ['o_kleid', '👕・afraid-kleidung'] ] },
    { name: '🔫 ─ WAFFEN', zugang: 'lesen', posten: true, kanaele: [
      ['revolver', '🔫・revolver'], ['karabiner', '🔫・karabiner'], ['pistolen', '🔫・pistolen'], ['schrot', '🔫・schrotflinten'],
      ['gunpack', '📦・gunpacks'], ['sound', '🔊・soundpacks'] ] },
    { name: '🧩 ─ FIVEM MODS', zugang: 'lesen', posten: true, kanaele: [
      ['redux', '🌍・redux'], ['citizen', '📁・citizen'], ['blood', '🩸・bloodfx'], ['tracer', '✨・tracer'], ['killfx', '💀・hit-und-kill-effekte'],
      ['minimap', '🗺️・minimaps'], ['hud', '🎨・hud-farben'], ['himmel', '🌙・himmel-und-timecycle'], ['strassen', '🛣️・straßen-und-bäume'],
      ['kleidung', '👕・kleidung'] ] },
    { name: '🛠️ ─ HILFE', zugang: 'lesen', kanaele: [
      ['pfade', '📂・mod-pfade'], ['tutorial', '🎬・tutorials'], ['reshade', '🌈・reshade'], ['fix', '🔧・fixes'] ] },
    { name: '💎 ─ BOOSTER', zugang: 'lesen', kanaele: [
      ['b_vorschau', '💎・booster-vorschau', 'Das bekommt ihr, wenn ihr den Server boostet'], ['b_mods', '🔒・booster-mods', null, 'booster'] ] },
    { name: '🔑 ─ KUNDEN', zugang: 'kunde', posten: true, kanaele: [ ['paid', '🔑・paid-mods'] ] },
    { name: '🔊 ─ VOICE', zugang: 'schreiben', voice: true, kanaele: [
      ['warte', '⏳ Warteraum'], ['talk1', '🔊 Talk 1'], ['talk2', '🔊 Talk 2'], ['arbeit', '💼 Arbeitsplatz', null, 'team'], ['afk', '💤 AFK'] ] },
    { name: '🎫 ─ TICKETS', key: 'ticketkat', zugang: 'team', kanaele: [] },
    { name: '🔒 ─ TEAM', zugang: 'team', kanaele: [ ['teamchat', '🔒・team-chat'], ['ticketlog', '📁・ticket-logs'] ] },
  ],

  tickets: [
    { id: 'kauf',      emoji: '🛒', name: 'Kaufen',        info: 'Du willst etwas bestellen',        frage: 'Was möchtest du kaufen, und wie möchtest du bezahlen?' },
    { id: 'support',   emoji: '🔧', name: 'Hilfe',         info: 'Etwas funktioniert nicht',         frage: 'Welche Mod ist es, und was passiert genau? Am besten mit Screenshot.' },
    { id: 'partner',   emoji: '🤝', name: 'Partnerschaft', info: 'Du willst Partner werden',         frage: 'Wie heißt dein Server, und wie viele Mitglieder hat er?' },
    { id: 'bewerbung', emoji: '📝', name: 'Bewerbung',     info: 'Du willst ins Team',               frage: 'Wofür bewirbst du dich, und was hast du schon gemacht?' },
  ],

  // Text im Kanal "mod-pfade"
  pfade: [
    ['Mod-Dateien (.rpf)', 'FiveM Application Data\\mods'],
    ['BloodFX (.dat)', 'citizen\\common\\data\\effects'],
    ['Hit-Effekte', 'citizen\\platform\\textures'],
    ['Kill-Effekte', 'citizen\\common\\data\\timecycle'],
    ['HUD-Farben und Minimap', 'citizen\\common\\data\\ui'],
  ],
};
