/* =========================================================
   Ilustrácie produktov (namiesto fotiek v deme).
   Pri ostrej verzii sa nahradia skutočnými fotkami.
   ========================================================= */

const INK = '#1F1A1A';
const ROSE = '#B97C7C';
const GOLD = '#C9A27E';

function lashRow(y, len, color) {
  let s = '';
  for (let i = 0; i < 9; i++) {
    const x = 52 + i * 12;
    s += `<path d="M${x} ${y} q 3 -${len * 0.6} 9 -${len}" stroke="${color}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}

function bottle(label, cap, body, wide) {
  const w = wide ? 64 : 48;
  const x = 100 - w / 2;
  return `
    <rect x="${100 - 11}" y="38" width="22" height="30" rx="4" fill="${cap}"/>
    <rect x="${x}" y="64" width="${w}" height="${wide ? 90 : 100}" rx="12" fill="${body}"/>
    <rect x="${x + 6}" y="${wide ? 92 : 98}" width="${w - 12}" height="34" rx="4" fill="#FBF7F5"/>
    <text x="100" y="${wide ? 114 : 120}" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="9" letter-spacing="1.5" fill="${INK}">${label}</text>`;
}

function productArt(type, tint) {
  const c = tint || INK;
  let inner = '';
  switch (type) {
    case 'lashes':
      inner = `<rect x="38" y="40" width="124" height="120" rx="10" fill="#FFFFFF" stroke="${GOLD}" stroke-width="1.2"/>
        ${lashRow(70, 14, c)}${lashRow(96, 17, c)}${lashRow(122, 20, c)}${lashRow(148, 22, c)}
        <rect x="38" y="40" width="124" height="14" rx="7" fill="${ROSE}" opacity="0.35"/>`;
      break;
    case 'fans':
      inner = `<rect x="38" y="40" width="124" height="120" rx="10" fill="#FFFFFF" stroke="${GOLD}" stroke-width="1.2"/>`;
      [[70, 110], [100, 110], [130, 110], [85, 150], [115, 150]].forEach(([x, y]) => {
        for (let a = -30; a <= 30; a += 12) {
          const r = (a * Math.PI) / 180;
          inner += `<path d="M${x} ${y} L${(x + Math.sin(r) * 26).toFixed(1)} ${(y - Math.cos(r) * 26).toFixed(1)}" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/>`;
        }
      });
      break;
    case 'glue':
      inner = `<path d="M92 26 L100 12 L108 26 Z" fill="${INK}"/>` + bottle('GLUE', INK, '#2B2424');
      break;
    case 'primer':
      inner = bottle('PRIMER', ROSE, '#F3E1DE');
      break;
    case 'bonder':
      inner = bottle('BONDER', GOLD, '#EFD9D5');
      break;
    case 'remover':
      inner = `<rect x="58" y="78" width="84" height="22" rx="6" fill="${ROSE}"/>
        <rect x="54" y="98" width="92" height="56" rx="12" fill="#F3E1DE"/>
        <text x="100" y="131" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="9" letter-spacing="1.5" fill="${INK}">GEL</text>`;
      break;
    case 'shampoo':
      inner = `<rect x="88" y="26" width="24" height="10" rx="3" fill="${INK}"/>
        <path d="M94 36 h12 v14 h-12z" fill="${INK}"/>` + bottle('CLEANSE', '#FFFFFF', '#F3E1DE', true);
      break;
    case 'serum':
      inner = `<rect x="94" y="22" width="12" height="52" rx="6" fill="${GOLD}"/>
        <rect x="80" y="70" width="40" height="96" rx="10" fill="${INK}"/>
        <rect x="86" y="104" width="28" height="30" rx="3" fill="#FBF7F5"/>
        <path d="M100 112 c-2-4-8-3-8 1 c0 4 5 6 8 9 c3-3 8-5 8-9 c0-4-6-5-8-1z" fill="${ROSE}"/>`;
      break;
    case 'tweezers':
      inner = `<path d="M70 168 L106 34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
        <path d="M130 168 L110 34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
        <path d="M70 168 Q100 186 130 168" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      break;
    case 'pads':
      inner = `<path d="M40 92 Q70 150 96 92 Q70 108 40 92 Z" fill="${ROSE}" opacity="0.75"/>
        <path d="M104 92 Q130 150 160 92 Q130 108 104 92 Z" fill="${ROSE}" opacity="0.75"/>`;
      break;
    case 'tape':
      inner = `<circle cx="100" cy="100" r="54" fill="#FFFFFF" stroke="${ROSE}" stroke-width="18"/>
        <circle cx="100" cy="100" r="30" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
      break;
    case 'brushes':
      [70, 90, 110, 130].forEach((x, i) => {
        inner += `<path d="M${x} 170 L${x + 6} 50" stroke="${i % 2 ? ROSE : INK}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="${x + 6}" cy="46" r="6" fill="${i % 2 ? INK : ROSE}"/>`;
      });
      break;
    case 'rings':
      [[78, 84], [122, 84], [100, 124]].forEach(([x, y]) => {
        inner += `<circle cx="${x}" cy="${y}" r="24" fill="#FFFFFF" stroke="${ROSE}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="8" fill="${GOLD}"/>`;
      });
      break;
    case 'palette':
      inner = `<rect x="44" y="60" width="112" height="80" rx="10" fill="#FFFFFF" stroke="${GOLD}" stroke-width="1.5"/>`;
      for (let i = 0; i < 5; i++) inner += `<rect x="56" y="${70 + i * 13}" width="88" height="5" rx="2.5" fill="${i % 2 ? ROSE : INK}" opacity="0.8"/>`;
      break;
    case 'pillow':
      inner = `<path d="M38 120 Q40 70 100 72 Q160 70 162 120 Q160 150 100 146 Q40 150 38 120 Z" fill="#F3E1DE" stroke="${ROSE}" stroke-width="2"/>
        <path d="M64 112 Q100 96 136 112" stroke="${ROSE}" stroke-width="2" fill="none"/>`;
      break;
    case 'makeup':
      inner = `<circle cx="100" cy="104" r="52" fill="#2B2424"/>
        <circle cx="100" cy="104" r="40" fill="${ROSE}"/>
        <circle cx="100" cy="104" r="40" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
      break;
    case 'gift':
      inner = `<rect x="50" y="80" width="100" height="80" rx="6" fill="#F3E1DE"/>
        <rect x="44" y="66" width="112" height="22" rx="4" fill="${ROSE}"/>
        <rect x="94" y="66" width="12" height="94" fill="${GOLD}"/>
        <path d="M100 66 C84 44 66 54 80 64 Z M100 66 C116 44 134 54 120 64 Z" fill="${GOLD}"/>`;
      break;
    default:
      inner = `<circle cx="100" cy="100" r="40" fill="${ROSE}"/>`;
  }
  return `<svg viewBox="0 0 200 200" role="img" aria-hidden="true" focusable="false">${inner}</svg>`;
}

/* Logo – otvorené srdce s malým srdiečkom */
function heartLogo(size) {
  return `<svg width="${size}" height="${Math.round(size * 0.94)}" viewBox="0 0 320 300" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">
    <g transform="rotate(-10 160 150)">
      <path d="M163 92 C157 60 133 37 101 41 C62 45 35 73 38 113 C41 168 104 214 158 266 C206 222 279 181 284 116 C287 77 268 48 239 43"/>
      <path stroke-width="2" opacity="0.5" d="M161 96 C154 63 131 40 100 44 C64 49 39 76 41 114 C45 166 106 210 157 262 C203 220 276 178 281 116 C283 80 266 52 241 46"/>
      <path d="M233 51 C230 42 219 42 219 50 C219 57 227 60 233 66 C239 60 246 55 245 48 C244 41 236 43 233 51 Z" fill="currentColor" stroke="none"/>
    </g>
  </svg>`;
}
