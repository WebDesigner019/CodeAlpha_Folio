/* Original vector editions. Run node prints.mjs to regenerate the storefront assets. */
import { writeFileSync } from 'node:fs'
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const shape = (d, c) => `<path d="${d}" fill="${c}"/>`
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`
const group = (x, y, s, body, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`
const cream = '#fff2d5',
  red = '#fa4824',
  navy = '#162a43',
  yellow = '#ffbe15',
  blue = '#163fb5',
  green = '#134637'
let seed = 114
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
function print(id, bg, art) {
  writeFileSync(
    'public/' + id + '.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
 <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".56" numOctaves="3" stitchTiles="stitch"/></filter>
 ${rect(0, 0, 600, 800, bg)}${art}<rect width="100%" height="100%" opacity=".21" filter="url(#paper)"/></svg>`,
  )
}
const boat = (x, y, s) =>
  group(
    x,
    y,
    s,
    shape('M-44 0H39L27 10H-28Z', navy) +
      shape('M-35 -6L-3 -101V-6ZM4 -80L32 -8H4Z', cream) +
      rect(-28, 17, 49, 3, '#71c9dc'),
  )
const tree = (x, y, s) =>
  group(x, y, s, rect(-3, -25, 6, 25, navy) + shape('M0 -165Q-42 6 0 -12Q34 -12 0 -165', green))
const house = (x, y, s, c) =>
  group(
    x,
    y,
    s,
    rect(0, -55, 57, 55, c) +
      rect(42, -55, 15, 55, '#dc7553') +
      rect(-3, -60, 62, 6, '#b34121') +
      repeat(2, (i) => repeat(2, (j) => rect(7 + i * 19, -45 + j * 23, 8, 14, green))),
  )
const umbrella = (x, y, s, a) =>
  group(
    x,
    y,
    s,
    rect(-3, 0, 6, 145, navy) +
      shape('M-118 0Q-9 -145 118 0Z', cream) +
      shape(
        'M-118 0Q-82 -57 0 -73Q-57 -44 -68 0ZM-21 0Q-20 -43 0 -73Q20 -43 21 0ZM68 0Q57 -44 0 -73Q82 -57 118 0Z',
        red,
      ) +
      repeat(5, (i) => shape(`M${-118 + i * 47} 0q22 31 47 0Z`, i % 2 ? '#f7d7b3' : '#d12a12')),
    a,
  )
const sky =
  dot(207, 232, 82, '#ffe06a') +
  repeat(5, (i) =>
    group(
      43 + i * 70,
      120 + rnd() * 110,
      0.5 + rnd() * 0.8,
      line('M-15 -6Q-4 -7 0 0Q7 -9 17 -8', navy, 2),
    ),
  )
const cliffs =
  shape('M0 332L86 295L160 321L246 311L310 345H0Z', '#5da5b6') +
  shape('M600 57L513 138L458 153L402 215L331 232L307 279L249 317L216 345H600Z', '#518c85') +
  shape('M600 122L490 171L446 252L333 279L300 328L246 345L600 357Z', '#235457')
const sea =
  rect(0, 345, 600, 455, '#1269ba') +
  shape('M0 437Q230 412 390 470L600 451V800H0Z', '#0f9db3') +
  repeat(108, () =>
    rect(
      600 * rnd(),
      347 + rnd() * 225,
      4 + 48 * rnd(),
      1 + rnd() * 2,
      rnd() > 0.38 ? '#64c5d7' : '#f9eec8',
    ),
  )
const shore =
  shape('M600 365Q307 405 531 442Q302 504 0 583V800H600Z', '#fff7dc') +
  shape('M600 368Q325 407 560 442Q177 558 0 603V800H600Z', '#ffc364')
const village =
  repeat(4, (j) =>
    repeat(5, (i) =>
      house(
        323 + i * 60 + j * 34,
        263 - j * 26 + i * 2 + j * 41 - i * 7,
        0.75 + rnd() * 0.5,
        [cream, '#ffb367', '#f39979'][Math.floor(rnd() * 3)],
      ),
    ),
  ) +
  shape('M600 303L465 339L399 330L363 357L293 363L277 384H600Z', green) +
  tree(468, 341, 0.94) +
  tree(493, 346, 1.25) +
  tree(578, 341, 1.85)
const beach =
  umbrella(473, 488, 0.32, 6) +
  umbrella(550, 508, 0.45, 6) +
  umbrella(379, 543, 0.45, -9) +
  umbrella(218, 592, 0.75, 8) +
  umbrella(49, 620, 0.98, -7) +
  umbrella(488, 628, 1.28, 11) +
  umbrella(255, 760, 1.65, -11)
print(
  1,
  '#91d9e9',
  sky + cliffs + sea + shore + village + boat(82, 408, 0.77) + boat(252, 382, 0.38) + beach,
)
print(
  2,
  cream,
  dot(295, 291, 205, red) +
    repeat(31, (i) => line(`M-30 ${320 + i * 18}q190 ${-120 + i * 6} 360 0t360 0`, navy, 11)),
)
const leaf = (x, y, a, s, c) =>
  group(
    x,
    y,
    s,
    shape('M0 0Q-92 -84 0 -178Q69 -80 0 0Z', c) + line('M0 0Q-12 -100 0 -142', cream, 1.7),
    a,
  )
print(
  3,
  '#eedbc4',
  rect(0, 714, 600, 86, '#d79062') +
    line('M297 495Q271 178 446 91M323 258L154 156M308 407L458 277', green, 7) +
    [
      [315, 245, -22, 0.94],
      [329, 217, 60, 0.83],
      [381, 154, 34, 0.84],
      [222, 195, -67, 0.88],
      [277, 372, -49, 1.2],
      [282, 428, -78, 0.8],
      [412, 313, 62, 0.72],
      [367, 352, 13, 0.72],
    ]
      .map(([x, y, a, s], i) => leaf(x, y, a, s, i % 2 ? green : '#658045'))
      .join('') +
    shape(
      'M197 413H403Q356 487 432 537Q514 628 385 726H215Q86 628 168 537Q244 487 197 413',
      '#fff7e9',
    ) +
    repeat(5, (i) =>
      line(`M${214 + i * 43} 417q${44 - i * 22} 57 ${-12 + i * 6} 122t0 181`, blue, 17),
    ),
)
const petal = shape('M0 0Q-100 -120 -41 -183C-2 -222 51 -192 28 -117Q14 -59 0 0', cream)
print(
  4,
  blue,
  group(
    300,
    397,
    1.32,
    repeat(12, (i) => group(0, 0, 0.87 + rnd() * 0.24, petal, i * 30)),
  ) + dot(300, 397, 44, yellow),
)
const lemon = shape(
  'M-111 0Q-102 -7 -91 -31Q-30 -132 98 -11L119 0Q97 10 88 37Q-31 133 -101 9Z',
  yellow,
)
print(
  5,
  '#ffb4a4',
  line('M58 0Q353 252 426 512M232 190L180 410', green, 9) +
    leaf(297, 271, 42, 1.56, green) +
    leaf(208, 168, -17, 1.15, green) +
    leaf(188, 309, -96, 0.97, green) +
    leaf(364, 360, 72, 1, green) +
    group(183, 465, 1.26, lemon, -51) +
    group(420, 556, 1.41, lemon, 65),
)
print(
  6,
  '#edd9b5',
  dot(375, 273, 107, '#ee723d') +
    repeat(5, (i) =>
      shape(
        `M0 ${221 + i * 90}l160 -88 149 112 173 -90 140 95V800H0Z`,
        ['#abc0ad', '#729c8b', '#406d61', green, navy][i],
      ),
    ) +
    shape('M0 588H600L245 661L450 745L408 800H91L316 733L130 673Z', '#99c8c9'),
)
print(
  7,
  '#efd5b7',
  repeat(10, (i) =>
    line(
      `M${48 + i * 26} 800V360a${252 - i * 26} ${252 - i * 26} 0 0 1 ${504 - i * 52} 0V800`,
      ['#a33a1e', '#db5f29', '#fb962e', cream][i % 4],
      21,
    ),
  ),
)
print(
  8,
  '#ffc57f',
  dot(346, 284, 162, red) +
    cliffs +
    sea +
    boat(298, 555, 1.78) +
    boat(83, 465, 0.58) +
    tree(538, 823, 2.9) +
    tree(603, 812, 2.4),
)

// Collection two
const lilac = '#c8b7e5',
  ivory = '#fff7e4',
  blush = '#ffa691',
  terra = '#be4632',
  lagoon = '#10837c'
const landscape = (x, y, s, c) =>
  group(x, y, s, shape('M0 0Q100 -100 260 -80T610 -85L665 580H-20Z', c))
const bloom = (x, y, r, color, center, n = 10) =>
  group(
    x,
    y,
    r,
    repeat(n, (i) =>
      group(0, 0, 1, shape('M0 0C-128 -116 56 -164 12 -38L0 0', color), (i * 360) / n),
    ) + dot(0, 0, 33, center),
  )
const arch = (x, y, w, c) => group(x, y, 1, shape(`M0 0v-290a${w / 2} ${w / 2} 0 0 1 ${w} 0V0Z`, c))
print(
  9,
  '#f7b895',
  dot(407, 202, 97, ivory) +
    landscape(-20, 456, 1.1, terra) +
    landscape(0, 506, 1.1, '#8a2930') +
    rect(0, 630, 600, 190, '#ffa644') +
    arch(-110, 800, 820, cream) +
    arch(68, 795, 464, blue) +
    dot(295, 404, 93, '#ffc243') +
    shape('M68 484L164 455L289 510L464 427L532 469V800H68Z', terra) +
    shape('M68 559Q209 477 414 602L532 521V800H68Z', '#ee7541') +
    shape('M68 649Q400 601 532 713V800H68Z', yellow) +
    tree(202, 673, 1.13) +
    tree(249, 661, 0.74) +
    tree(454, 744, 1.68),
)
const tulip = (x, y, s, a, c) =>
  group(x, y, s, shape('M-69 -65Q-75 61 0 64Q79 65 69 -65L32 -20L0 -96L-31 -20Z', c), ' ' + a)
print(
  10,
  '#f7d6df',
  line('M302 674Q297 371 139 280M307 694L330 191M300 597Q358 428 490 330', green, 9) +
    leaf(302, 541, -62, 1.25, green) +
    leaf(300, 545, 64, 1.27, green) +
    leaf(309, 401, -26, 0.84, lagoon) +
    tulip(125, 258, 1.08, -26, terra) +
    tulip(333, 168, 1.26, 4, red) +
    tulip(485, 322, 1, 31, terra) +
    rect(0, 697, 600, 105, ivory) +
    shape('M173 519H427L394 720H206Z', blue) +
    repeat(4, (i) => rect(225 + 44 * i, 519, 15, 201, ivory)),
)
print(
  11,
  navy,
  group(
    300,
    400,
    1,
    repeat(26, (i) =>
      group(
        0,
        0,
        1,
        shape('M14 50Q69 166 4 291L-42 274Q39 139 14 50', i % 2 ? '#ed8864' : '#f5e2b2'),
        (i * 360) / 26,
      ),
    ),
  ) + dot(300, 400, 60, red),
)
print(
  12,
  '#152949',
  repeat(92, () => dot(rnd() * 600, rnd() * 377, 1 + rnd() * 2, cream)) +
    dot(410, 194, 85, cream) +
    dot(440, 171, 82, '#152949') +
    shape('M0 442L118 233L185 341L276 188L459 382L542 255L600 321V800H0Z', '#4e6aa9') +
    shape('M198 320L276 188L362 282L277 241L289 269L246 246Z', ivory) +
    shape('M0 314L171 454L374 325L472 424L600 371V800H0Z', '#104345') +
    rect(0, 463, 600, 337, '#386890') +
    repeat(42, () => rect(330 + 150 * rnd(), 465 + rnd() * 315, 14 + rnd() * 44, 2, '#d1ddd5')) +
    repeat(20, () => tree(205 * rnd(), 670 + rnd() * 145, 1.2 + rnd() * 1.9)) +
    tree(566, 810, 2.8) +
    tree(488, 850, 1.7),
)
print(
  13,
  '#e39abc',
  repeat(3, (i) =>
    repeat(4, (j) =>
      group(
        75 + i * 222,
        70 + j * 220,
        0.8,
        bloom(0, 0, 1, (i + j) % 2 ? red : ivory, navy, 7),
        rnd() * 72,
      ),
    ),
  ),
)
const tiles = [red, navy, blue, '#df9063', yellow]
print(
  14,
  cream,
  repeat(4, (i) =>
    repeat(5, (j) =>
      group(
        93 + i * 138,
        123 + j * 138,
        1,
        shape('M-65 65V-65A130 130 0 0 1 65 65Z', tiles[(i + 3 * j) % 5]) + dot(-38, 38, 20, cream),
        90 * ((i * j + i + j) % 4),
      ),
    ),
  ),
)
const sail = (x, y, s, c) =>
  group(
    x,
    y,
    s,
    shape('M-100 0H91L70 24H-70Z', navy) +
      shape('M-91 -9L-7 -204V-9Z', c) +
      shape('M6 -154L79 -9H6Z', ivory),
  )
print(
  15,
  '#b1d9d4',
  dot(116, 202, 78, ivory) +
    shape('M0 295Q174 184 376 320L600 220V354H0Z', lagoon) +
    rect(0, 328, 600, 490, blue) +
    repeat(108, () =>
      rect(rnd() * 588, 341 + rnd() * 459, 16 + rnd() * 47, 1 + rnd() * 2, '#639ed6'),
    ) +
    sail(449, 382, 0.66, yellow) +
    sail(175, 559, 1.46, red) +
    sail(493, 688, 1.14, '#fa9871') +
    repeat(4, (i) => line(`M${192 + i * 55} ${97 + rnd() * 72}q20 -9 27 8q12 -19 34 -15`, navy, 4)),
)
print(
  16,
  green,
  line('M323 842Q300 341 142 235M283 557L455 350', cream, 6) +
    leaf(273, 566, -57, 1.4, '#8ab981') +
    leaf(325, 681, 62, 1.6, '#8ab981') +
    bloom(175, 215, 1.25, cream, red, 9) +
    bloom(431, 343, 1.35, yellow, terra, 11) +
    bloom(435, 97, 0.66, blush, navy, 7) +
    bloom(80, 723, 0.93, red, cream, 9),
)
print(
  17,
  '#e8dfca',
  repeat(21, (i) =>
    line(
      `M-44 ${160 + i * 24}Q97 ${55 + i * 19} 240 ${202 + i * 22}T650 ${48 + i * 34}`,
      i < 9 ? blue : i < 12 ? red : navy,
      15,
    ),
  ),
)
print(
  18,
  '#ffe0ab',
  dot(298, 242, 164, '#ec562a') +
    landscape(-32, 496, 1.1, '#aeba6f') +
    repeat(3, (i) => house(250 + i * 46, 390 + 5 * i, 0.94, cream)) +
    tree(412, 403, 0.99) +
    tree(454, 418, 1.43) +
    tree(201, 403, 0.83) +
    shape('M0 430C136 366 427 399 600 537V800H0Z', '#719450') +
    shape('M352 396C-179 557 983 549 105 800H480C861 605 1 517 363 396Z', '#f9ce76') +
    repeat(12, (i) => tree(24 + 13 * i, 533 + i * 20, 0.66 + i * 0.067)) +
    tree(530, 699, 1.55),
)
print(
  19,
  '#f6d37a',
  rect(0, 636, 600, 200, '#ffaf8a') +
    dot(310, 405, 235, ivory) +
    shape('M82 445Q141 288 406 306Q578 344 492 505Q343 685 119 534Z', '#ec8b3b') +
    repeat(3, (i) => group(188 + i * 110, 386 + (i % 2) * 85, 0.85, lemon, -44 + i * 20)) +
    leaf(302, 340, 45, 0.87, green) +
    leaf(281, 430, -51, 0.97, green) +
    leaf(393, 489, 66, 0.73, green),
)
print(
  20,
  blush,
  repeat(6, (i) =>
    repeat(8, (j) => ((i + j) % 2 ? rect(100 * i, 100 * j, 100, 100, '#bb4254') : '')),
  ) +
    dot(300, 400, 243, ivory) +
    dot(300, 400, 205, navy) +
    repeat(9, (i) => group(300, 400, 1, shape('M0 0Q70 -119 0 -206Q-94 -93 0 0', ivory), i * 40)) +
    dot(300, 400, 48, red),
)
