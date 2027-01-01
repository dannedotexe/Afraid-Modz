// Mods von anderen Erstellern. Der Bot postet jeden Eintrag genau einmal in seinen Kanal.
// Immer mit Ersteller und Link zur Originalseite, nie neu hochladen: die meisten Ersteller verbieten das.
// Neuer Eintrag: [Kanal (key aus config.js), Titel, Ersteller, Punkte, Installation, Link]
const an = false; // false = der Bot löscht diese Posts wieder, true = er postet sie
const INSTALL = {
  mods: 'Ready for FiveM. Put the .rpf into your `mods` folder.',
  server: 'Comes with FiveM files, but made for servers. For your own `mods` folder it has to be packed into an .rpf first.',
  gta: 'Made for singleplayer (OpenIV). For FiveM it has to be packed into an .rpf first.',
  sfx: 'Goes into your GTA folder under `x64\\audio\\sfx`, not into `mods`. Back up the old files first.',
};
const G = 'https://www.gta5-mods.com/';
const liste = [
  ['revolver', 'Revolver & Revolver MK2', 'RV5M', ['Red and blue two-tone skin', 'White glow chain', 'Replaces both revolvers'], 'mods', G + 'weapons/revolver-revolvermk2-fivem-sp-rv5m'],
  ['revolver', 'Hawk & Little Snub Revolver', 'Sxprk', ['Short barrel', 'Fully animated', 'Working tints'], 'server', G + 'weapons/hawk-little-snub-revolver-animated-fivem-sp'],
  ['revolver', '"New World" Smith & Wesson', 'Macaulay', ['Replaces the revolver'], 'gta', G + 'weapons/new-world-smith-wesson-replace-fivem-ready'],
  ['revolver', 'Revolver Hands + New Sound', 'eazzymods', ['Replaces the revolver', 'Own sound included'], 'gta', G + 'weapons/revolver-hands-new-sound-replace-fivem-rage-mp'],

  ['karabiner', 'BCM4', 'DomaX', ['Replaces the Carbine Rifle', 'Fully animated'], 'server', G + 'weapons/ron-bcm4'],
  ['karabiner', 'FN SCAR-L CQC', 'DomaX', ['Replaces the Special Carbine', 'Two versions', '2K textures'], 'server', G + 'weapons/ron-fn-scar-l-cqc-2-versions'],
  ['karabiner', 'G3A3', 'DomaX', ['Replaces the Special Carbine', 'Black and green version', '4K textures'], 'server', G + 'weapons/ron-g3a3-2-versions'],

  ['pistolen', 'Glock 17 Gen 4', 'Sxprk', ['Fully animated'], 'server', G + 'weapons/glock-17-gen-4-animated-sp-fivem'],
  ['pistolen', 'Samurai Edge', 'Sxprk', ['Fully animated'], 'server', G + 'weapons/samurai-edge-animated-sp-fivem'],
  ['pistolen', 'Killer.45', 'Vesper_Paintjobs', ['Skin for the Heavy Pistol', 'Shows up on the "Etched Wood Grip Finish"'], 'gta', G + 'weapons/fivem-skin-killer-45-heavy-pistol-skin-retextured'],

  ['schrot', 'Remington 870', 'DomaX', ['Replaces the Pump Shotgun', 'Fully animated', '4K textures'], 'server', G + 'weapons/ron-remington-870'],
  ['schrot', 'Remington 870 Tactical', 'Crazy_Zack', ['Replaces the Pump Shotgun MK2', 'Fully animated'], 'gta', G + 'weapons/remington-870-replace-fivem'],
  ['schrot', 'Shrewsbury Sentinel Shotgun', 'AllenKennedy', ['Replaces the Pump Shotgun', 'Animated'], 'gta', G + 'weapons/shrewsbury-sentinel-shotgun-animated'],

  ['gunpack', 'Chrome GunPack', 'Litrium', ['10 weapons in chrome', 'Carbine, Special Carbine, Pump, Heavy Shotgun, SMG and more'], 'gta', G + 'weapons/chrome-gunpack-replace-fivem-rage-mp'],
  ['gunpack', 'Standard Gunpack with Chains', 'Litrium', ['Default weapons with bright chains'], 'gta', G + 'weapons/gunpack-standart-with-chains-replace-fivem-rage-mp'],

  ['sound', 'Weapon Sound Pack', 'wellalrightjacob', ['Pistols, carbine, rifles, shotgun, SMG, sniper', 'Several versions to choose from'], 'sfx', G + 'weapons/weapon-sound-pack-sp-fivem'],
  ['sound', 'Weapon Sound Pack [FiveM Ready]', 'hercet', ['New sounds for all weapons', 'Only you can hear them'], 'sfx', G + 'weapons/weapon-sound-pack-fivem'],
  ['sound', 'Realism Weapon Sound Pack', 'SantosMods', ['Harder and cleaner sounds', 'Pistols, rifles, SMGs and shotguns'], 'Follow the steps on the page.', G + 'weapons/realism-weapon-sound-pack'],

  ['redux', 'NaturalVision Evolved', 'Razed Mods', ['The best-known graphics overhaul', 'Needs a strong PC'], 'Use the FiveM package and follow its readme. Some servers block graphics mods.', 'https://razedmods.com/gtavlegacy'],
  ['redux', 'FiveM Graphics Pack', 'SipiOT', ['5 ReShade presets', 'Made for quality and FPS'], 'Goes into your `plugins` folder.', G + 'misc/free-gtav-fivem-graphics-pack-by-sipi'],
  ['redux', 'FiveM Graphics Pack 2', 'SipiOT', ['Second pack by the same creator'], 'Follow the steps on the page.', G + 'misc/gtav-fivem-graphics-pack-2-by-sipi'],

  ['citizen', 'FS-Graphics', 'IDKFORCE', ['New water, rain, clouds, sky and night', 'Can cause random bloom or missing textures'], 'Replaces files in your `citizen` folder. Back it up first.', 'https://forum.cfx.re/t/fs-graphics/5059135'],

  ['blood', 'Blood of the Fallen', 'Speedwagonus606', ['New blood and wounds', 'Pick the version marked [FiveM]'], 'mods', G + 'misc/realistic-blood-and-wound-improvements-sp-speedwagonus606'],

  ['tracer', 'Tracer FX', 'ziplocker', ['Tool to build your own tracers', 'Yellow, blue, red or white', 'Brightness, size, speed and smoke'], 'Click **Build for FiveM** in the tool and put the .rpf into your `mods` folder.', G + 'weapons/tracer-fx'],

  ['minimap', 'IR153 Road Map for FiveM', 'ItRandel153', ['Road map style for FiveM'], 'Follow the steps on the page.', G + 'misc/ir153-road-map-for-fivem'],

  ['hud', 'NEW Colorful HUD', 'useruser111 & Polopai', ['Colored weapon, radio and map icons'], 'gta', G + 'misc/new-colorful-hud-weapons-radio-map-blips'],

  ['himmel', 'Hyper-Realistic Milky Way Sky', 'Stavrit', ['Milky Way, colored stars and nebulas at night'], 'gta', G + 'misc/night-sky-milky-way-starfield-skydome'],

  ['strassen', 'European Road Mod', 'Kevin56436 / TheBearli', ['European road textures'], 'The FiveM version is on the creator\'s Discord, linked on the page.', G + 'misc/german-road-textures'],

  ['kleidung', 'Carhartt Active Hoodie', 'TrippyDaTruth', ['MP male', '3 textures'], 'server', G + 'player/carhartt-active-hoodie-for-mp-male'],
  ['kleidung', 'Hoodie with Jacket', 'ensART', ['MP male'], 'server', G + 'player/hoodie-with-jacket-for-mp-male'],
  ['kleidung', 'Zip Up Hoodie', 'LIGO3D', ['MP male'], 'server', G + 'player/mp-male-zip-up-hoodie-sp-fivem'],
];
module.exports.an = an;
module.exports.liste = liste.map(([kanal, titel, von, punkte, install, link]) => ({ kanal, link,
  text: `# ${titel}\n**By:** ${von}\n\n${punkte.map(p => `- ${p}`).join('\n')}\n\n**Install:** ${INSTALL[install] || install}\n**Original page:** ${link}` }));
