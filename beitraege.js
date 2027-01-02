// Mod-Posts, die der Bot selbst einträgt, im selben Aufbau wie /mod. Jeder kommt genau einmal (id nie doppelt vergeben).
module.exports = [
  { id: 'draco-gunpack', kanal: 'gunpack', title: 'Draco Gunpack', creator: 'Mischa, zev & 5k7v', bild: 'draco.jpg',
    text: '- Carbine: black with thorns and glowing white veins\n- Pump Shotgun: black and red see-through look\n- Revolver: black chrome with white veins on the grip\n\n**Install:** Put the .rpf into your `mods` folder.',
    link: 'https://workupload.com/file/6cruDZ6U3Dc', password: 'discord.gg/afraidmodz' },
  { id: 'ethm-carbine', kanal: 'karabiner', title: 'Ethm Carbine', creator: 'unknown. Is it yours? Open a ticket and we will add your name', bild: 'ethm.jpg',
    text: '- Glowing white skeleton look\n- Matching magazine\n\n**Install:** Put the .rpf into your `mods` folder.',
    link: 'https://workupload.com/file/DxkB9McYEGJ', password: 'discord.gg/afraidmodz' },
  { id: 'ege-mdsn-carbine', kanal: 'karabiner', title: 'Ege Mdsn Carbine', creator: 'Zayn', bild: 'ege-mdsn.jpg',
    text: '- Glowing white with spikes all over\n- Bat emblem on the side\n- Scope, silencer and magazine included in the model\n\n**Install:** Put the .rpf into your `mods` folder.',
    link: 'https://workupload.com/file/NfQutM37j9X', password: 'discord.gg/afraidmodz' },
  { id: 'pink-white-minimap', kanal: 'o_map', title: 'Pink White Minimap (Animated)', creator: '<@1224475416945758322>', bild: 'pink-white-minimap-animated-2.gif',
    text: '- Animated health and armor bar: white to pink marble that slowly flows, with numbers\n- Pink hit effect\n- Gas stations, ATMs and the waypoint route in pink, the other map icons keep their normal colors\n- Zooms out further when you open the map\n\n**Install:** Take your old minimap out of the `mods` folder, put the .rpf in and restart FiveM.',
    link: 'https://workupload.com/file/a27Fuj8SRfD', password: 'discord.gg/afraidmodz' },
  { id: 'blue-white-minimap', kanal: 'o_map', title: 'Blue White Minimap (Animated)', creator: '<@1491200498039132241>', bild: 'blue-white-minimap-animated.gif',
    text: '- Animated health and armor bar: white to blue marble that slowly flows, with numbers\n- Blue hit effect\n- Gas stations, ATMs and the waypoint route in turquoise, the other map icons keep their normal colors\n- Zooms out further when you open the map\n\n**Install:** Take your old minimap out of the `mods` folder, put the .rpf in and restart FiveM.',
    link: 'https://workupload.com/file/2gW4KzQGKDa', password: 'discord.gg/afraidmodz' },
  { id: 'white-pink-carbine-2', kanal: 'o_karabiner', title: 'White Pink Carbine', creator: 'Afraid Modz', bild: 'white-pink-carbine.jpg',
    text: '- White to pink gradient over the whole gun\n- Sight, flashlight, front grip and folding stock included in the model\n- Matching magazine\n\n**Install:** Put the .rpf into your `mods` folder and restart FiveM.',
    link: 'https://workupload.com/file/rzEgsJJjpTU', password: 'discord.gg/afraidmodz' },
];
// Neue Downloads für Posts, die mit /mod gemacht wurden: [Kanal, alter Link, neuer Link]. Der Bot ändert nur seine eigenen Nachrichten.
module.exports.links = [
  ['o_gunpack', 'https://workupload.com/file/xHPYU2WPqU7', 'https://workupload.com/file/d9E29vKZ2QL'], // lange Pump repariert
];
