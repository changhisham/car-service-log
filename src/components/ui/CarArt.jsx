import React from 'react';

// First match wins, so "granite grey" and "dark blue" both land somewhere sensible.
const PAINT = [
  [/white|putih|pearl/i, '#eef2f0'], [/black|hitam/i, '#39434a'], [/silver|perak/i, '#c3cccd'], [/gr[ea]y|kelabu|granite/i, '#8e9b9f'],
  [/maroon|burgundy/i, '#8d2f3c'], [/red|merah/i, '#cf3d35'], [/blue|biru/i, '#3d7fc4'], [/green|hijau/i, '#3f9a72'],
  [/orange|oren/i, '#e3812f'], [/yellow|kuning/i, '#eec13d'], [/gold|emas|beige|champagne/i, '#cdb079'], [/brown|bronze|coklat/i, '#8a6248'], [/purple|ungu|violet/i, '#7a62ad'],
];
const paintFor = (color) => (PAINT.find(([re]) => re.test(color || '')) || [null, '#c3cccd'])[1];

function Wheel({ x }) {
  return (
    <g transform={`translate(${x} 104)`}>
      <circle r="25" fill="#11181a" /><circle r="16.5" fill="#cfd7d6" /><circle r="13" fill="#3a4648" />
      {[0, 72, 144, 216, 288].map(a => <path key={a} d="M-2.6 -3 L-3.4 -15 H3.4 L2.6 -3Z" fill="#cfd7d6" transform={`rotate(${a})`} />)}
      <circle r="4.4" fill="#cfd7d6" />
    </g>
  );
}

// Stands in for a photo until one is added, painted the vehicle's own colour.
export function CarArt({ color, className = '' }) {
  return (
    <svg className={`car-art ${className}`} viewBox="0 0 340 134" aria-hidden="true">
      <ellipse cx="170" cy="128" rx="156" ry="5" fill="#000" opacity="0.28" />
      <path d="M12 101 C10 84 13 68 24 60 L52 27 C58 19 68 15 80 14 C122 9 170 9 194 18 C214 26 233 41 249 55 C281 58 308 64 320 75 C329 83 330 94 328 104 C327 109 322 111 316 111 L24 111 C16 111 13 107 12 101Z" fill={paintFor(color)} />
      <path d="M12 101 C11 95 11 90 12 85 H329 C330 92 329 98 328 104 C327 109 322 111 316 111 L24 111 C16 111 13 107 12 101Z" fill="#000" opacity="0.13" />
      <path d="M46 56 L65 31 C69 26 75 24 83 23 C97 21 110 21 122 21 V56Z" fill="#17262a" />
      <path d="M130 21 C156 20 176 21 189 27 C204 34 218 45 229 56 H130Z" fill="#17262a" />
      <path d="M150 21 L172 22 L152 56 H132Z M76 24 L88 23 L70 56 H56Z" fill="#fff" opacity="0.1" />
      <path d="M126 58 V103 M46 64 C50 74 53 80 52 88 M226 60 C231 74 229 90 222 102" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="1.6" />
      <path d="M138 69 h17 M62 69 h17" stroke="#000" strokeOpacity="0.4" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M212 57 c-1 -9 5 -12 13 -10 l4 10Z" fill={paintFor(color)} stroke="#000" strokeOpacity="0.25" />
      <path d="M289 68 C303 70 315 74 321 81 L300 81 C294 78 291 73 289 68Z" fill="#fff6d6" />
      <path d="M22 63 L37 63 C38 71 35 78 28 81 L14 81 C15 73 17 67 22 63Z" fill="#e0483d" />
      <path d="M306 94 H328" stroke="#17262a" strokeWidth="5" />
      <path d="M46 111 A30 30 0 0 1 106 111Z M236 111 A30 30 0 0 1 296 111Z" fill="#0d1517" />
      <Wheel x="76" /><Wheel x="266" />
    </svg>
  );
}
