/*
 * Drawings as SVG strings: character portraits (320×220) and ending images (320×200).
 * A new character is easiest to build from the ready parts: backdrop, shoulders, ears, head, eyes.
 */
const path = (d, color, extra = '') => `<path d="${d}" fill="${color}" ${extra}/>`;
const circle = (x, y, radius, color, extra = '') => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}" ${extra}/>`;
const rect = (x, y, width, height, color, extra = '') =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}" ${extra}/>`;
const stroke = (d, color, thickness = 4, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${thickness}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const group = (x, y, scale, content, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${content}</g>`;

const TAR = '#1d1512';
const OCHRE = '#9c3a26';
const LIGHT = '#e8e5d8';

const text = (x, y, content, size = 18, color = TAR) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${color}" font-family="sans-serif">${content}</text>`;

const backdrop = (a, b) => rect(0, 0, 320, 220, a) +
      circle(160, 96, 92, b);

const shoulders = (f, k = 0) =>
  path(`M${40-k} 220q6-46 74-54h92q68 8 74 54z`, f) +
  path(`M206 166q68 8 ${74+k} 54h-60q8-34-34-54z`, '#000', 'opacity=".2"');

const head = (f) =>
  rect(138, 150, 44, 34, f) +
  path('M138 168q22 16 44 0v6q-22 18-44 0z', '#000', 'opacity=".25"') +
  path('M110 96q0-54 50-54t50 54v26q0 50-50 58-50-8-50-58z', f) +
  path('M168 42q42 6 42 54v26q0 50-50 58 34-30 32-74 0-40-24-64z', '#000', 'opacity=".15"');

const ears = (f) =>
  circle(108, 112, 11, f) +
  circle(212, 112, 11, f);

const eyes = (y = 106, r = 5, c = TAR) =>
  circle(140, y, r, c) +
  circle(180, y, r, c) +
  circle(141.5, y-1.5, 1.6, '#fff') +
  circle(181.5, y-1.5, 1.6, '#fff');

const CHARACTERS = {
  vaino: {
    name: 'Väinämöinen',
    portrait: () =>
      rect(0, 0, 320, 220, '#7fc0c4') +
      rect(0, 120, 320, 100, '#2f7f8c') +
      circle(262, 46, 24, '#fff3cf') +
      path('M0 132l40-6 40 6 40-6 40 6 40-6 40 6 40-6 40 6v88H0z', '#256c79') +
      shoulders('#1f2f4f') +
      ears('#d49c7c') +
      head('#dba98a') +
      path('M110 116q14 14 30 14 10-8 20-6 10-2 20 6 16 0 30-14 6 44-4 70q-6 14-22 16h-48q-16-2-22-16-10-26-4-70z', '#ece9e0') +
      path('M184 130q14-2 26-14 6 44-4 70q-6 14-22 16h-10q22-20 10-72z', '#c3c2bd') +
      stroke('M150 156v34M170 156v34', '#d8d5cc', 2) +
      path('M128 134q18-16 32-6 14-10 32 6-18 8-32 2-14 6-32-2z', '#fff') +
      stroke('M128 134q-10-2-12-10M192 134q10-2 12-10', '#fff', 5) +
      stroke('M162 146q12 4 20-4', '#8c6a5a', 3) +
      path('M154 104h12l5 18q-11 7-22 0z', '#c98f70') +
      path('M114 96h92l-5 22q-20 10-34-8h-14q-14 18-34 8z', '#1a1a22') +
      path('M122 100h16l-10 12zM172 100h16l-10 12z', '#5d86a8') +
      path('M102 86q-2-52 58-54 60 2 58 54z', '#f2f0ea') +
      path('M172 33q44 8 46 53h-20q0-34-26-53z', '#d6d3ca') +
      rect(102, 74, 116, 14, '#1a1a22', 'rx="3"') +
      circle(160, 81, 6, '#e8bd4c') +
      path('M100 86q60 16 120 0l-6 12q-54 12-108 0z', '#1a1a22') +
      stroke('M110 90q50 10 100 0', '#e8bd4c', 3),
  },
  ilmari: {
    name: 'Ilmarinen',
    portrait: () =>
      backdrop('#4a1f14', '#a3482a') +
      path('M40 60l6 10-8 2zM70 30l5 9-8 1zM278 44l-5 10 8 2zM254 84l5 8-8 2zM60 120l6 8-8 2zM288 120l-4 9 7 1z', '#ffd08a') +
      shoulders('#6b4a33', 10) +
      path('M112 170h96l12 50H100z', '#2c211b') +
      ears('#c78b69') +
      head('#cf9472') +
      path('M108 112q8 18 26 20 26-12 52 0 18-2 26-20 6 62-52 78-58-16-52-78z', '#231a17') +
      path('M138 142q22-10 44 0-22 14-44 0z', '#7c3428') +
      stroke('M132 107q8-7 16 0', '#231a17', 4) +
      circle(180, 106, 5, TAR) +
      path('M154 104h12l4 18h-20z', '#b67c5c') +
      path('M126 92l26 3v5l-26-2zM194 90l-26 5v5l26-4z', '#231a17') +
      path('M190 116q12 2 14 10-12 2-14-10z', '#5a4034', 'opacity=".6"') +
      path('M96 86q-4-66 64-68 68 2 64 68-64-16-128 0z', '#3b4347') +
      path('M172 18q56 6 52 68l-24-4q0-44-28-64z', '#252b2e') +
      rect(122, 40, 76, 24, '#0f1a16', 'rx="4"') +
      rect(128, 45, 28, 8, '#4d8a70', 'rx="2"'),
  },
  lemmi: {
    name: 'Lemminkäinen',
    portrait: () =>
      rect(0, 0, 320, 220, '#a3b0b3') +
      rect(0, 120, 320, 100, '#4f6d74') +
      path('M0 132l40-6 40 6 40-6 40 6 40-6 40 6 40-6 40 6v88H0z', '#47646b') +
      shoulders('#6f7c86') +
      path('M132 168l28 44 28-44z', '#d79b72') +
      ears('#d39568') +
      head('#e0a378') +
      path('M100 80q-16 64-8 124l14 6 6-10 10 6q-10-50-4-120zM220 80q16 64 8 124l-14 6-6-10-10 6q10-50 4-120z', '#9c7838') +
      circle(160, 20, 9, '#56677a') +
      path('M100 82q-4-60 60-62 64 2 60 62z', '#4a5866') +
      path('M180 24q40 12 40 58h-18q0-38-22-58z', '#3d4955') +
      text(160, 44, 'MOTOR', 12, LIGHT) +
      text(160, 66, 'BÅT', 20, LIGHT) +
      path('M96 72q64-10 128 0v16q-64-8-128 0z', '#56677a') +
      stroke('M108 72v14M120 70v14M132 69v14M144 68v14M156 68v14M168 68v14M180 69v14M192 70v14M204 71v14M216 72v14', '#4a5866', 2) +
      circle(116, 52, 3, '#f3efe4') +
      circle(204, 42, 2.5, '#f3efe4') +
      circle(150, 80, 2, '#f3efe4') +
      eyes(108) +
      stroke('M130 120q10 5 20 0M170 120q10 5 20 0', '#b9805c', 3) +
      stroke('M128 100l22-6M192 100l-22-6', '#8a6430', 4) +
      path('M112 122q10 20 28 24 10-8 20-6 10-2 20 6 18-4 28-24 6 40-6 66l-8 14-10-8-10 16-10-14-12 12-8-16-10 8-8-14q-12-26-6-66z', '#9c7838') +
      stroke('M122 150l-4 14M140 162l-2 12M182 162l2 12M198 150l4 14', '#7d5e2a', 3) +
      stroke('M146 150q14-6 28 0', '#5a2f1e', 4),
  },
  louhi: {
    name: 'Louhi',
    portrait: () =>
      backdrop('#161f30', '#2f4460') +
      path('M96 96q-30 60-14 118h156q16-58-14-118z', '#9da3a6') +
      shoulders('#1b2433', 6) +
      circle(140, 198, 5, '#d8a640') +
      circle(180, 198, 5, '#d8a640') +
      path('M110 94q0-50 50-50t50 50v24q-6 42-38 70-10 6-20 0-36-26-42-70z', '#c2ad94') +
      path('M174 46q36 8 36 48v24q-6 42-38 70 14-50 12-80 0-26-10-38z', '#000', 'opacity=".17"') +
      eyes(108, 4.5) +
      stroke('M126 98l24 6M194 98l-24 6', '#6f7274', 6) +
      path('M156 100q10 0 12 14l12 20q-12 10-24 0l-8-6z', '#a98f76') +
      circle(171, 134, 3, '#6b4a3a') +
      stroke('M132 156q28-12 54 2', '#5d2a26', 5) +
      path('M150 153h8v9h-8z', '#fff') +
      path('M94 76q66-20 132 0l-4 14q-62-16-124 0z', '#0f141d') +
      path('M90 70q6-46 70-46t70 46q-70-20-140 0z', '#eceae2') +
      path('M178 25q48 6 52 45l-34-7q0-24-18-38z', '#c2c3c3') +
      stroke('M160 42v20M151 54q9 14 18 0M154 47h12', '#b5892c', 3.5),
  },
  vipu: {
    name: 'Antero Vipunen',
    portrait: () =>
      rect(0, 0, 320, 220, '#10201a') +
      circle(160, 130, 120, '#1d4433') +
      path('M52 220q-14-150 108-156 122 6 108 156z', '#6d7a62') +
      path('M190 68q88 20 78 152h-50q14-90-28-152z', '#4d5a47') +
      path('M52 190q-8-120 108-126 116 6 108 126-20-60-50-70-58-24-116 0-30 10-50 70z', '#4f7a3f') +
      path('M90 82l14-44 14 44zM94 62l10-34 10 34zM150 70l18-56 18 56zM155 44l13-38 13 38zM212 84l12-38 12 38z', '#1f3d28') +
      circle(132, 66, 5, '#a33524') +
      circle(200, 70, 4, '#a33524') +
      stroke('M96 142q20-12 40 0M184 142q20-12 40 0', '#39452f', 7) +
      stroke('M104 152q14 8 28 0M190 152q14 8 28 0', '#23301f', 4) +
      path('M148 134h24l10 38q-22 12-44 0z', '#5b6852') +
      stroke('M108 194q52-16 104 0', '#23301f', 7) +
      stroke('M116 208q44 14 88 0', '#8b9a7c', 4) +
      rect(8, 8, 304, 204, 'none', 'rx="16" stroke="#7de0a8" stroke-width="2" opacity=".35"'),
  },
  jouka: {
    name: 'Joukahainen',
    portrait: () =>
      backdrop('#76591f', '#b98f37') +
      shoulders('#3d5a45') +
      ears('#e0ab8c') +
      head('#e9b896') +
      eyes(108) +
      stroke('M128 96q12-10 24-2M170 90q12-8 24 2', '#a4491f', 5) +
      path('M155 106h10l5 18h-20z', '#d29a78') +
      stroke('M138 140q12-8 22-1 10-7 22 1', '#a4491f', 4) +
      stroke('M144 154q20 8 34-6', '#7c3428', 4) +
      path('M106 100q-8-20 4-34h100q12 14 4 34l-8-22H114z', '#b8562a') +
      path('M106 78q0-46 54-46t54 46z', '#e6e2d2') +
      path('M172 33q42 6 42 45h-20q0-30-22-45z', '#b7b3a4') +
      path('M132 78q28-26 56 0z', '#e9b896') +
      stroke('M132 78q28-26 56 0', '#8d897c', 4) +
      path('M236 220v-54q-12-6-10-20l4-10v-52q0-9 8-9t8 9v46l22 6q10 6 8 22l-8 62z', '#e9b896') +
      path('M258 136q12 4 14 22l-6 62h-14q14-44 6-84z', '#000', 'opacity=".15"') +
      path('M230 188h42l-3 32h-38z', '#3d5a45'),
  },
  hiisi: {
    name: 'Myyjä, Hiiden Rauta',
    portrait: () =>
      rect(0, 0, 320, 220, '#3a1712') +
      [34, 96].map((y) => rect(0, y, 320, 6, '#6c2b1f') +
      [8, 34, 60, 232, 258, 284].map((x, i) => rect(x, y-24-(i%3)*3, 20, 24+(i%3)*3, ['#d8a640', '#4d7680', '#cbc6b4'][i%3])).join('')).join('') +
      shoulders('#24201f') +
      path('M116 170h88l8 50H108z', '#c4402a') +
      rect(182, 184, 26, 14, LIGHT, 'rx="2"') +
      stroke('M186 191h18', TAR, 2) +
      path('M116 66q-22-16-14-48 10 26 36 32zM204 66q22-16 14-48-10 26-36 32z', '#e4d6b4') +
      path('M100 104l-20-14 10 34zM220 104l20-14-10 34z', '#a83c28') +
      head('#c04a32') +
      eyes(110, 5) +
      stroke('M126 100l24 2M194 100l-24 2', '#3a1712', 5) +
      path('M154 106h12l6 20h-24z', '#9d3522') +
      stroke('M134 148h52', '#3a1712', 4) +
      path('M150 164h20l-10 26z', '#24160f') +
      path('M112 82q8-46 48-42 40-4 48 42-20-22-48-20-28-2-48 20z', '#24160f'),
  },
  vellamo: {
    name: 'Myyjä, Venetarvike Vellamo',
    portrait: () =>
      backdrop('#0f4a52', '#2a8086') +
      path('M88 220q-16-60 8-96-12-70 64-88 76 18 64 88 24 36 8 96z', '#3fb0a6') +
      stroke('M100 214q-14-40 8-70M118 218q-12-30-2-54M222 214q14-40-8-70M204 218q12-30 2-54', '#8fdccf', 4) +
      shoulders('#143038') +
      head('#e3bd9f') +
      eyes(110) +
      stroke('M130 98q10-6 20-1M170 97q10-5 20 1', '#1d6a68', 4) +
      path('M155 108h10l4 17h-18z', '#cfa286') +
      path('M140 144q10-6 20-2 10-4 20 2-20 16-40 0z', '#b8455a') +
      path('M106 104q-2-66 54-68 56 2 54 68-14-34-40-40-10 22-68 40z', '#3fb0a6') +
      stroke('M116 86q30-10 48-34', '#8fdccf', 4) +
      [122, 136, 150, 164, 178, 192].map((x, i) => circle(x+3, 180+[0, 6, 9, 9, 6, 0][i], 5, '#f3efe4')).join('') +
      `<g transform="rotate(12 262 150)">${rect(236, 136, 54, 30, LIGHT, 'rx="4"')}${circle(243, 151, 3, '#143038')}<text x="268" y="157" font-size="16" font-weight="700" text-anchor="middle" fill="#9c3a26" font-family="sans-serif">×10</text></g>`,
  },
  lahetti: {
    name: 'Hiiden hirvi, lähetti',
    portrait: () =>
      backdrop('#54452c', '#86704a') +
      stroke('M126 60q-40 4-60-34M96 52q-2-18-14-30M112 57q0-18-4-30M194 60q40 4 60-34M224 52q2-18 14-30M208 57q0-18 4-30', '#d9c49a', 9) +
      shoulders('#b0472d') +
      path('M108 84l-34-6q8 24 34 22zM212 84l34-6q-8 24-34 22z', '#5c402b') +
      path('M118 70q42-24 84 0l-6 70q14 44-36 46-50-2-36-46z', '#7a5638') +
      path('M176 60q18 2 26 10l-6 70q14 44-36 46 30-40 16-126z', '#000', 'opacity=".2"') +
      path('M126 146q34-16 68 0 8 38-34 38t-34-38z', '#a68058') +
      circle(146, 158, 5, TAR) +
      circle(174, 158, 5, TAR) +
      stroke('M144 174q16 6 32 0', TAR, 3) +
      eyes(108, 5) +
      stroke('M130 98l20-3M190 98l-20-3', '#3e2a1b', 5) +
      path('M112 72q4-36 48-36t48 36z', '#b0472d') +
      rect(106, 68, 108, 9, '#7c2d1a', 'rx="4"') +
      rect(214, 168, 92, 52, '#c79a62') +
      path('M214 168h92l-10-14h-74z', '#dcb47e') +
      rect(252, 154, 14, 66, '#a87c46') +
      stroke('M224 196l18 16M242 196l-18 16', '#9c3a26', 5),
  },
  pena: {
    name: 'Pena, Kauppatorvi',
    portrait: () =>
      backdrop('#2b2a33', '#4a4857') +
      path('M84 220q-20-190 76-196 96 6 76 196z', '#3d4a3a') +
      path('M176 26q74 20 60 194h-38q16-120-22-194z', '#2b352a') +
      path('M104 110q0-64 56-66 56 2 56 66v30q-6 40-56 46-50-6-56-46z', '#1c211b') +
      head('#c99b7d') +
      path('M112 126q6 44 48 54 42-10 48-54-14 16-48 16t-48-16z', '#5e4a40', 'opacity=".55"') +
      eyes(112, 4.5) +
      path('M128 104h26v5h-26zM166 104h26v5h-26z', '#8c6952') +
      path('M155 110h10l5 18h-20z', '#b38467') +
      stroke('M144 150q18 0 34-9', '#4c241c', 4) +
      rect(176, 143, 20, 4, '#e9e2cf', 'rx="2" transform="rotate(8 176 143)"') +
      path('M104 100q-2-60 56-62 58 2 56 62-20-34-56-34t-56 34z', '#3d4a3a') +
      rect(232, 120, 42, 76, '#14151a', 'rx="6"') +
      rect(236, 127, 34, 58, '#dfe8ea') +
      `<g transform="translate(253 158) scale(.2)">${boat('#9c3a26')}</g>` +
      path('M222 220q-2-30 12-40l14 6-4 34zM262 176q18-2 16 16l-6 28h-20z', '#c99b7d'),
  },
  kyllikki: {
    name: 'Kyllikki',
    portrait: () =>
      backdrop('#6d4148', '#b9786b') +
      shoulders('#e0dccb') +
      path('M108 100q-10 40 2 72h100q12-32 2-72z', '#6b3b21') +
      head('#ecc4a6') +
      eyes(110) +
      stroke('M128 99h22', '#5a2f1a', 4) +
      stroke('M170 92q12-8 22 1', '#5a2f1a', 4) +
      path('M155 108h10l4 17h-18z', '#d8a988') +
      stroke('M144 150h30', '#a8473f', 5) +
      path('M106 108q-4-68 54-70 58 2 54 70-8-36-34-46-34 24-74 46z', '#7d4526') +
      path('M176 40q42 10 38 68-6-32-26-42 2-14-12-26z', '#58301b') +
      stroke('M212 128q18 14 10 34t6 40', '#7d4526', 18) +
      stroke('M206 142l22 4M210 162l20-2M212 184l20 2', '#58301b', 3) +
      rect(216, 196, 20, 7, OCHRE) +
      path('M74 220q4-26 34-26h84q22 2 22 14t-22 10z', '#cbc6b2') +
      path('M184 196q22-2 24 10t-22 12l-10-10z', '#ecc4a6'),
  },
  ukko: {
    name: 'Ukko ylijumala',
    portrait: () =>
      rect(0, 0, 320, 220, '#38424f') +
      [[50, 40, 40], [110, 24, 44], [200, 22, 46], [270, 44, 42]].map((a) => circle(...a, '#59677a')).join('') +
      [[74, 190, 48], [120, 206, 52], [200, 206, 52], [248, 190, 48], [92, 140, 34], [228, 140, 34]].map((a) => circle(...a, '#aeb9c4')).join('') +
      head('#b98f7c') +
      [[120, 150, 26], [146, 164, 28], [176, 164, 28], [200, 150, 26], [134, 186, 30], [186, 186, 30], [160, 198, 32]].map((a) => circle(...a, '#dfe5e9')).join('') +
      eyes(110, 5, '#1c3a5c') +
      stroke('M122 100q14-14 30 0M198 100q-14-14-30 0', '#eef2f4', 9) +
      path('M154 106h12l6 20h-24z', '#9d7462') +
      stroke('M146 146q14 8 28 0', '#5b2f2a', 5) +
      [[124, 62, 22], [150, 48, 24], [180, 50, 24], [202, 66, 20]].map((a) => circle(...a, '#dfe5e9')).join('') +
      path('M268 66l-26 44h18l-14 46 44-60h-20l18-30z', '#f5d25a') +
      stroke('M30 120l-10 24M52 150l-10 24M290 180l-8 20', '#8fb4cf', 4),
  },
  kullervo: {
    name: 'Kullervo',
    portrait: () =>
      backdrop('#214a6b', '#3a739c') +
      shoulders('#2f62a0', 36) +
      path('M120 140h80l14 40q-54 26-108 0z', '#d99f7b') +
      ears('#d99f7b') +
      head('#e6af8b') +
      eyes(112, 5.5) +
      stroke('M128 100h22M170 100h22', '#c98f2c', 6) +
      path('M152 110h16l4 18h-24z', '#cf946f') +
      path('M132 142h56q-4 24-28 24t-28-24z', '#fff') +
      stroke('M132 142h56M146 142v20M160 142v23M174 142v20', '#7c3428', 3) +
      path('M104 104q-6-68 56-70 62 2 56 70l-10-20H114z', '#e9b43c') +
      path('M176 36q44 8 40 68l-10-20h-16q0-34-14-48z', '#bd8620') +
      `<g transform="rotate(18 270 130)">${rect(263, 96, 14, 120, '#8a5a34', 'rx="4"')}${rect(236, 70, 68, 34, '#59626a', 'rx="4"')}${rect(236, 90, 68, 14, '#3b4248')}</g>` +
      path('M250 220q-6-34 14-40 26 0 22 40z', '#d99f7b'),
  },
  sampsa: {
    name: 'Sampsa Pellervoinen, välittäjä',
    portrait: () =>
      rect(0, 0, 320, 220, '#8fb0a0') +
      path('M0 150q80-50 160-20t160-10v100H0z', '#5e8a5a') +
      `<g transform="translate(14 88) scale(.34)">${cottage()}</g>` +
      shoulders('#2b3a33') +
      path('M134 168l26 52 26-52z', LIGHT) +
      path('M152 176h16l6 44h-28z', OCHRE) +
      ears('#dba684') +
      head('#e6b594') +
      eyes(108) +
      stroke('M128 97q12-9 24-2M168 95q12-7 24 2', '#4c3521', 5) +
      path('M155 106h10l5 18h-20z', '#cf9a78') +
      path('M136 140q24 8 48 0-4 22-24 22t-24-22z', '#fff') +
      stroke('M134 139q26 10 52 0', '#8c4a33', 3) +
      path('M106 96q-4-54 54-56 58 2 54 56-6-24-18-30-40 6-76-4-10 10-14 34z', '#4c3521') +
      stroke('M160 42q-2-16 0-26', '#3f7a35', 4) +
      path('M160 24q-22 4-28-12 22-6 28 12zM160 20q18 0 24-16-20-2-24 16z', '#6fb552') +
      circle(262, 150, 11, 'none', 'stroke="#e3b44a" stroke-width="6"') +
      stroke('M262 161v38M262 186h12M262 198h12', '#e3b44a', 6),
  },
  lokki: {
    name: 'Lokki',
    portrait: () =>
      rect(0, 0, 320, 220, '#8ea9b0') +
      rect(0, 150, 320, 70, '#56757f') +
      path('M20 220q20-40 60-44h170q34 6 50 44z', OCHRE) +
      path('M60 184q100-24 200 0l-10 14H70z', '#c8a566') +
      stroke('M70 190l40-10M100 196l60-14M150 194l60-10M190 196l50-8M80 182l50 12M180 180l50 14', '#8a6a36', 3) +
      path('M196 176q60-20 84-60-60 10-96 24z', '#5b6972') +
      path('M92 116q-10 62 70 64 66-4 70-46-60 10-76-34-6-42-40-44-34 6-24 60z', '#f4f3ee') +
      path('M150 112q24 50 82 22-14 44-70 46 14-30-12-68z', '#9fabb1') +
      circle(120, 92, 8, '#f0c64a') +
      circle(120, 92, 4, TAR) +
      stroke('M104 80l26 4', TAR, 4) +
      path('M96 96l-58 8q-4 14 8 14l54-4z', '#eaa92f') +
      path('M46 118q-2-8 4-8l50-2v6z', '#b97716') +
      circle(54, 110, 4, '#b83a26') +
      `<ellipse cx="116" cy="178" rx="15" ry="11" fill="#b9b48f"/><ellipse cx="240" cy="180" rx="15" ry="11" fill="#b9b48f"/>`,
  },
  tiera: {
    name: 'Tiera, katsastaja',
    portrait: () =>
      backdrop('#39443c', '#66776a') +
      shoulders('#e2e04a') +
      path('M66 196l200-0v10H60z', '#d9dbd6') +
      path('M140 168l20 24 20-24z', '#2d3a4a') +
      ears('#d6a387') +
      head('#e0b093') +
      eyes(110, 4) +
      circle(140, 110, 17, 'none', 'stroke="#23211f" stroke-width="5"') +
      circle(180, 110, 17, 'none', 'stroke="#23211f" stroke-width="5"') +
      stroke('M157 108h6', '#23211f', 5) +
      path('M155 114h10l4 14h-18z', '#c99475') +
      path('M130 146q14-18 30-8 16-10 30 8-16 6-30 0-14 6-30 0z', '#7c7a74') +
      stroke('M150 158h20', '#7c3428', 4) +
      path('M108 88q6-46 52-46t52 46q-20-14-52-14t-52 14z', '#7c7a74') +
      `<g transform="rotate(-8 60 160)">${rect(18, 112, 78, 104, '#7d5836', 'rx="5"')}${rect(25, 122, 64, 90, LIGHT)}${rect(42, 106, 30, 14, '#8d979b', 'rx="3"')}${[134, 150, 166, 182].map((y, i) => rect(32, y, 9, 9, 'none', 'stroke="#1d1512" stroke-width="2"') +
      rect(47, y+3, [34, 26, 36, 22][i], 3, '#8b8779')).join('')}${stroke('M33 138l4 4 7-9M33 154l4 4 7-9', OCHRE, 3)}</g>`,
  },
  ahto: {
    name: 'Ahto, kivi',
    portrait: () =>
      rect(0, 0, 320, 220, '#7d9da0') +
      rect(0, 96, 320, 124, '#1f5058') +
      path('M74 160q-6-104 60-122 54-10 82 26 36 40 32 96z', '#6b7274') +
      path('M170 34q80 10 78 126h-44q8-80-34-126z', '#4b5254') +
      path('M134 44l10-26 12 20 10-24 12 26 14-20 4 32z', '#c9b25c') +
      eyes(104, 5.5) +
      stroke('M124 92l28 5M196 92l-28 5', '#3a4143', 7) +
      path('M150 104h20l8 26q-18 8-36 0z', '#5a6163') +
      stroke('M136 146q24-8 48 0', '#262c2d', 6) +
      [104, 124, 144, 164, 184, 204].map((x, i) => stroke(`M${x} ${142+(i%2)*8}q${i%2?10:-10} 24 0 44`, '#4f7d4a', 8)).join('') +
      path('M0 170q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0v50H0z', '#2f7f88') +
      stroke('M20 196h40M120 204h60M240 192h50', '#8cc6c7', 4),
  },
  sampo: {
    name: 'Sampo',
    portrait: () =>
      backdrop('#2a2140', '#574080') +
      path('M84 200h152l-12-60H96z', '#7c4a2c') +
      path('M200 140h24l12 60h-30z', '#55301b') +
      stroke('M100 160h122M94 180h134', '#55301b', 4) +
      path('M96 140q0-84 64-90 64 6 64 90z', OCHRE) +
      path('M176 52q48 14 48 88h-30q4-54-18-88z', '#6f2618') +
      [[130, 112], [160, 96], [190, 112], [145, 78], [175, 78]].map((a) => path(`M${a[0]} ${a[1]-10}l3 7 7 3-7 3-3 7-3-7-7-3 7-3z`, '#f2cf6b')).join('') +
      rect(90, 134, 140, 10, '#d8a640', 'rx="5"') +
      circle(160, 46, 9, '#d8a640') +
      stroke('M232 156h30v-34', '#b9bdc0', 8) +
      circle(262, 116, 9, '#7c4a2c') +
      [[64, 206], [88, 212], [112, 204], [210, 208], [236, 212], [258, 204], [140, 211], [170, 206]].map((a) => circle(...a, 10, '#e8bd4c') +
      circle(...a, 6, '#c99a2c')).join(''),
  },
};

function boat(hull = '#9c3a26', cabin = LIGHT) {
  return (
    path('M-26-4l8-32h36l14 28z', cabin) +
    path('M-14-14l5-16h13v15zM9-30h7l8 14H9z', '#2e4a55') +
    path('M-72-6q70 4 148-10-12 40-34 46h-98q-16-8-16-36z', hull) +
    path('M-72 14q0 10 16 16h98q12-4 20-18-60 8-134 2z', '#000', 'opacity=".28"') +
    stroke('M-72-4q70 4 146-10', LIGHT, 3) +
    rect(-88, -10, 14, 26, '#3b4347', 'rx="3"')
  );
}

function cottage() {
  return (
    path('M-70 80v-76h140v76z', OCHRE) +
    path('M20 4h50v76h-50z', '#6f2618') +
    path('M-84 10l84-62 84 62-8 8-76-50-76 50z', '#2a211d') +
    rect(-50, 26, 34, 30, '#f4d79a') +
    stroke('M-33 26v30M-50 41h34', LIGHT, 4) +
    rect(24, 28, 28, 52, LIGHT) +
    rect(34, -44, 16, 24, '#59504a')
  );
}

const stands = stroke('M-46 66l10-36 10 36M22 66l10-36 10 36M-50 62h28M18 62h28', '#6d5037', 6);

const yard = (a, b) => rect(0, 0, 320, 200, a) +
      rect(0, 150, 320, 50, b);

const wave = (y, f, extra) => path(`M0 ${y}q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0V200H0z`, f, extra);

const ENDING_IMAGES = {
  soldCheap: () =>
    yard('#8a7f6c', '#5c4f40') +
      group(150, 110, 1.15, boat('#7d7a55')+stands) +
      group(236, 66, 1, rect(-44, -24, 88, 46, '#f2df9b', 'rx="4"') +
      circle(-34, -2, 4, TAR) +
      text(6, 7, '30 €', 24, OCHRE), 10) +
      stroke('M196 60q-20-4-30 20', TAR, 2),
  secondBoat: () =>
    yard('#5b7f8a', '#3d4a3a') +
      group(206, 84, .85, boat('#2f6d78')+stands) +
      group(122, 118, 1.05, boat()+stands),
  haulOut: () =>
    yard('#6b7787', '#dfe3e6') +
      stroke('M250 200V20h-90v34', TAR, 8) +
      stroke('M160 54q0 14-10 12', TAR, 5) +
      group(150, 112, 1.1, boat()+stands+path('M-74-8q30-14 50-2l8-30q20-8 34 0l16 26q20-6 40-4-60 16-148 10z', '#fff')) +
      [[30, 30], [70, 70], [100, 24], [210, 60], [290, 40], [290, 110], [40, 120], [220, 26]].map((a) => circle(...a, 4, '#fff')).join(''),
  breakdown: () =>
    `<g transform="translate(0 -10)">${CHARACTERS.lemmi.portrait()}</g>` +
      path('M136 116q-10 18 0 24 10-6 0-24zM184 116q-10 18 0 24 10-6 0-24zM184 146q-8 14 0 20 8-6 0-20z', '#7cc4e8') +
      rect(20, 132, 44, 68, '#d8a640', 'rx="4"') +
      rect(30, 120, 24, 14, '#3b4347') +
      text(42, 172, '–70 %', 13) +
      rect(256, 132, 44, 68, '#d8a640', 'rx="4"') +
      rect(266, 120, 24, 14, '#3b4347') +
      text(278, 172, '–70 %', 13),
  enlightenment: () =>
    rect(0, 0, 320, 200, '#d98a5f') +
      [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M160 96l-16-220h32z" fill="#f0b07d" transform="rotate(${a} 160 96)"/>`).join('') +
      rect(0, 160, 320, 40, '#5c4a35') +
      group(160, 112, 1.15, boat()+stands) +
      `<ellipse cx="160" cy="50" rx="40" ry="9" fill="none" stroke="#fff3cf" stroke-width="6"/>`,
  flowerBed: () =>
    yard('#9cb9b4', '#5d8a4f') +
      group(160, 124, 1.25, boat('#7c4a35'), -5) +
      [[84, 104, '#d9587a'], [104, 92, '#f3c04e'], [126, 100, '#fff'], [196, 88, '#d9587a'], [214, 98, '#f3c04e'], [234, 86, '#fff'], [150, 70, '#c4402a'], [170, 72, '#d9587a']].map(([x, y, f]) => stroke(`M${x} ${y}v26`, '#2f5a2c', 4) +
      [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y-7}" r="6" fill="${f}" transform="rotate(${a} ${x} ${y})"/>`).join('') +
      circle(x, y, 4, '#5a3a10')).join(''),
  sank: () =>
    rect(0, 0, 320, 200, '#d59a7c') +
      rect(0, 86, 320, 114, '#1f5964') +
      group(170, 138, 1.1, boat(), 24) +
      rect(0, 64, 96, 16, '#6d5037') +
      rect(20, 76, 12, 124, '#4a3424') +
      rect(70, 76, 12, 124, '#4a3424') +
      stroke('M84 62q20 6 22 36', '#e6d6ac', 4) +
      [[196, 84], [208, 66], [222, 92], [186, 72]].map((a, i) => circle(...a, 5-i%2*2, 'none', 'stroke="#cfe6e6" stroke-width="2"')).join('') +
      wave(98, '#2f7f88', 'opacity=".55"'),
  museum: () =>
    rect(0, 0, 320, 200, '#40242b') +
      rect(0, 156, 320, 44, '#24151a') +
      path('M160-40L40 160h240z', '#ffe9b8', 'opacity=".22"') +
      rect(70, 140, 180, 20, LIGHT) +
      group(160, 106, 1.05, boat('#c0432a', '#fff')) +
      path('M214 74l4-11 4 11 11 4-11 4-4 11-4-11-11-4zM104 98l3-8 3 8 8 3-8 3-3 8-3-8-8-3z', '#fff') +
      [30, 120, 200, 290].map((x) => rect(x-4, 146, 8, 50, '#d8a640') +
      circle(x, 144, 8, '#d8a640')).join('') +
      stroke('M30 152q45 34 90 0M120 152q40 34 80 0M200 152q45 34 90 0', '#b03a4a', 7),
  kyllikkiLeft: () =>
    rect(0, 0, 320, 200, '#b3a68c') +
      rect(0, 176, 320, 24, '#6d5037') +
      rect(98, 14, 124, 164, '#5b3a28') +
      rect(108, 24, 104, 154, LIGHT) +
      rect(120, 36, 80, 52, '#cfcabb') +
      rect(120, 100, 80, 66, '#cfcabb') +
      circle(204, 104, 6, '#b5892c') +
      group(160, 82, 1, rect(-34, -28, 68, 60, '#f3d35c') +
      stroke('M-24-14h46M-24-2h40M-24 10h28', '#6d5a1c', 4) +
      circle(0, -26, 5, OCHRE), -5) +
      group(264, 150, 1, rect(-28, -14, 56, 40, '#6d4148', 'rx="6"') +
      stroke('M-10-14v-12h20v12', '#3e2226', 5)),
  cabin: () =>
    yard('#8fb0a0', '#5e8a5a') +
      path('M0 150q60-60 120-24t200-20v44H0z', '#46704a') +
      group(160, 92, 1.05, cottage()) +
      path('M226 116q-8 14 0 19 8-5 0-19zM226 88q-7 12 0 17 7-5 0-17z', '#5aa9d6') +
      path('M210 148h32l-5 26h-22z', '#8d979b') +
      stroke('M210 148q16-18 32 0', '#59626a', 3),
  pledged: () =>
    yard('#4a2a1e', '#2a1b15') +
      group(160, 124, 1.25, boat()) +
      path('M214 90h34v26q0 10-10 10h-14q-10 0-10-10z', LIGHT) +
      stroke('M248 96q14 0 12 10t-14 8', LIGHT, 5) +
      stroke('M224 80q-6-10 0-18t0-18M238 80q-6-10 0-18t0-18', '#cfc6b8', 4) +
      path('M40 40l6 10-8 2zM70 20l5 9-8 1zM290 34l-5 10 8 2z', '#ffd08a'),
  seized: () =>
    rect(0, 0, 320, 200, '#202a3a') +
      path('M0 200V40L70 0h180l70 40v160q-20-90-90-120H90Q20 110 0 200z', '#111824') +
      rect(0, 164, 320, 36, '#2f3b4d') +
      group(160, 122, 1.15, boat()) +
      stroke('M80 92l160 72M240 88L80 164', '#9aa3ab', 9, 'stroke-dasharray="2 13"') +
      rect(130, 112, 60, 48, '#d8a640', 'rx="6"') +
      rect(172, 112, 18, 48, '#a87c22', 'rx="6"') +
      stroke('M142 112v-14q18-22 36 0v14', '#c9cfd3', 8) +
      circle(160, 132, 7, TAR) +
      rect(157, 134, 6, 15, TAR),
  legend: () =>
    rect(0, 0, 320, 200, '#15241d') +
      rect(50, 18, 220, 136, '#c9c2ab', 'rx="10"') +
      rect(64, 30, 192, 108, '#0c1a14', 'rx="4"') +
      rect(76, 42, 30, 30, '#4f7a3f') +
      [46, 58].map((y, i) => rect(116, y, [80, 54][i], 5, '#3f8c68')).join('') +
      text(160, 100, 'Korjasin sen. Kiitos.', 16, '#7de0a8') +
      text(160, 124, 'Ketju on lukittu.', 12, '#3f8c68') +
      rect(130, 154, 60, 16, '#a59e88') +
      rect(96, 170, 128, 12, '#c9c2ab', 'rx="4"'),
  autumn: () =>
    rect(0, 0, 320, 200, '#d9825a') +
      circle(236, 70, 30, '#ffe0ad') +
      path('M0 104l20-34 18 24 20-40 22 40 18-26 24 36z', '#5d3522') +
      path('M200 104l24-20 26 12 30-30 40 38z', '#7c3f24') +
      rect(0, 102, 320, 98, '#38555f') +
      path('M206 102h60l-20 98h-34z', '#e9a77c', 'opacity=".4"') +
      group(146, 116, 1.25, boat()) +
      wave(144, '#294650') +
      [[40, 30], [90, 52], [190, 24], [296, 120]].map((a) => `<ellipse cx="${a[0]}" cy="${a[1]}" rx="7" ry="4" fill="#f0b63f" transform="rotate(35 ${a})"/>`).join(''),
};

const svg = (i, h = 220) => `<svg viewBox="0 0 320 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${i}</svg>`;
