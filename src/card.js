import { validInitials } from './palettes.js';

let serial = 0;

export function cardSVG(palette, initials = '', back = false, thumbnail = false) {
  const uid = `art${++serial}`;
  const safeInitials = validInitials(initials) ? initials : '';
  const light = palette.id === 'ice';
  const accent = light ? '#597941' : '#e1ef8f';
  const accentEnd = light ? '#39796b' : '#94e7d6';
  const contours = Array.from({ length: 27 }, (_, i) =>
    `<ellipse cx="424" cy="257" rx="${86 + i * 11}" ry="${67 + i * 9}" transform="rotate(-36 424 257)" fill="none" stroke="${palette.line}" stroke-width="${i % 5 === 0 ? 1 : .65}" opacity="${.035 + (i % 5) * .008}"/>`
  ).join('');
  const star = `<path d="M309 37C326 83 355 113 399 132C355 148 326 179 309 223C291 180 263 149 220 132C263 113 291 83 309 37Z" fill="url(#${uid}accent)" opacity="${light ? '.8' : '.96'}"/>`;
  const brand = `<rect x="33" y="31" width="10" height="10" rx="1" transform="rotate(45 38 36)" fill="url(#${uid}accent)"/><text x="53" y="42" fill="${palette.ink}" font-family="Arial,sans-serif" font-size="16" font-weight="600">Beaconstone</text><text x="146" y="56" fill="${light ? '#254839' : accent}" font-family="Arial,sans-serif" font-size="10" text-anchor="end">financial</text>`;
  const chip = `<rect x="32" y="102" width="47" height="36" rx="7" fill="url(#${uid}chip)" stroke="#dcd0ab" stroke-width=".6"/><path d="M47 102v10l-6 5v8l6 4v9m18-36v10l6 5v8l-6 4v9m-33-23h10m-10 11h10m30-11h8m-8 11h8m-30-12h14v14H48Z" fill="none" stroke="#8b8167" stroke-width=".8"/><g fill="none" stroke="${palette.ink}" stroke-width="1.5" stroke-linecap="round" opacity=".8"><path d="M95 113q5 7 0 14m4-17q8 10 0 20m4-23q11 13 0 26"/></g>`;
  const front = `${brand}<text x="394" y="40" fill="${palette.ink}" font-family="Arial,sans-serif" font-size="8" text-anchor="end" letter-spacing="2.1">ALTITUDE</text>${chip}<text x="31" y="209" fill="${palette.ink}" font-family="Georgia,serif" font-size="33" letter-spacing="-1">Vantage</text><text x="33" y="232" fill="${palette.ink}" opacity=".65" font-family="Arial,sans-serif" font-size="6.5" letter-spacing="2.2">A DIFFERENT PERSPECTIVE</text><text x="394" y="236" fill="${palette.ink}" font-family="Arial,sans-serif" font-size="14" text-anchor="end" letter-spacing="3">${safeInitials}</text>`;
  const reverse = `<rect y="43" width="428" height="47" fill="#15211e" opacity=".82"/><rect x="30" y="115" width="245" height="28" rx="3" fill="${palette.ink}" opacity=".8"/><text x="40" y="134" fill="${palette.base}" font-family="Arial,sans-serif" font-size="10" letter-spacing="3">••••  ••••  ••••  2026</text><text x="310" y="133" fill="${palette.ink}" font-family="Arial,sans-serif" font-size="10" letter-spacing="2">•••</text><text x="30" y="177" fill="${palette.ink}" font-family="Arial,sans-serif" font-size="8">Your perspective. Your possibilities.</text><text x="30" y="195" fill="${palette.ink}" font-family="Arial,sans-serif" font-size="7" opacity=".7">beaconstone.financial · Product preview only</text><text x="394" y="236" fill="${palette.ink}" font-family="Arial,sans-serif" font-size="14" text-anchor="end" letter-spacing="3">${safeInitials}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 428 270" fill="none" aria-hidden="true"${thumbnail ? ' preserveAspectRatio="xMidYMid slice"' : ''}>
    <defs>
      <linearGradient id="${uid}accent" x1="220" y1="37" x2="399" y2="223" gradientUnits="userSpaceOnUse"><stop stop-color="${accent}"/><stop offset="1" stop-color="${accentEnd}"/></linearGradient>
      <linearGradient id="${uid}bg" x1="0" y1="0" x2="428" y2="270" gradientUnits="userSpaceOnUse"><stop stop-color="${palette.light}"/><stop offset=".5" stop-color="${palette.base}"/><stop offset="1" stop-color="${palette.light}"/></linearGradient>
      <linearGradient id="${uid}chip" x2="1" y2="1"><stop stop-color="#e7dbb7"/><stop offset=".5" stop-color="#bcad87"/><stop offset="1" stop-color="#e9dfc3"/></linearGradient>
      <clipPath id="${uid}clip"><rect width="428" height="270" rx="14"/></clipPath>
    </defs>
    <g clip-path="url(#${uid}clip)"><rect width="428" height="270" fill="url(#${uid}bg)"/>${contours}${back ? reverse : star + (thumbnail ? '' : front)}</g>
  </svg>`;
}
