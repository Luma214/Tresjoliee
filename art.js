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

/* Logo – kaligrafické srdce s malým srdiečkom (finálne logo C4) */
const HEART_PATH = "M62.1 127.9 L59.1 126.1 L56.4 124.3 L53.7 122.3 L51.2 120.3 L48.8 118.1 L46.6 115.9 L44.6 113.5 L42.6 111.1 L40.9 108.7 L39.2 106.2 L37.8 103.6 L36.4 101.0 L35.3 98.4 L34.3 95.8 L33.4 93.2 L32.7 90.6 L32.1 88.0 L31.7 85.4 L31.4 82.9 L31.3 80.4 L31.3 77.9 L31.4 75.5 L31.7 73.2 L32.1 70.9 L32.7 68.7 L33.4 66.6 L34.2 64.6 L35.2 62.7 L36.2 60.9 L37.5 59.1 L38.8 57.5 L40.2 56.0 L41.8 54.6 L43.6 53.2 L45.4 52.0 L47.5 50.9 L48.9 50.2 L50.4 49.6 L51.8 49.2 L53.2 48.8 L54.5 48.5 L55.9 48.3 L57.2 48.2 L58.5 48.2 L59.7 48.2 L61.0 48.4 L62.3 48.6 L63.5 48.9 L64.8 49.4 L66.1 49.8 L67.3 50.4 L68.5 51.1 L69.8 51.9 L71.0 52.7 L72.2 53.6 L73.4 54.7 L74.5 55.8 L75.7 56.9 L76.8 58.2 L77.8 59.5 L78.9 60.9 L79.9 62.4 L80.8 63.9 L81.8 65.5 L82.6 67.2 L83.5 68.9 L84.3 70.7 L85.0 72.5 L85.7 74.3 L86.3 76.2 L86.9 78.2 L88.4 80.4 L89.3 77.0 L90.1 74.0 L91.1 71.1 L92.1 68.3 L93.3 65.6 L94.5 63.0 L95.9 60.5 L97.3 58.1 L98.8 55.8 L100.4 53.7 L102.0 51.6 L103.8 49.6 L105.5 47.8 L107.4 46.0 L109.3 44.4 L111.2 42.9 L113.2 41.4 L115.2 40.1 L117.2 38.9 L119.3 37.8 L121.4 36.9 L123.5 36.0 L125.7 35.2 L127.8 34.5 L129.9 34.0 L132.1 33.5 L134.3 33.2 L136.4 32.9 L138.5 32.8 L140.7 32.7 L142.8 32.8 L144.9 33.0 L147.0 33.2 L149.1 33.6 L151.2 34.1 L153.1 34.6 L155.1 35.4 L157.1 36.4 L158.9 37.5 L160.5 38.7 L162.1 40.0 L163.5 41.4 L164.8 42.9 L166.0 44.5 L167.0 46.2 L168.0 48.0 L168.8 49.9 L169.5 51.8 L170.1 53.9 L170.6 55.9 L170.9 58.1 L171.2 60.3 L171.3 62.5 L171.4 64.8 L171.3 67.1 L171.1 69.5 L170.8 71.8 L170.5 74.2 L170.0 76.6 L169.4 79.0 L168.7 81.3 L167.9 83.7 L167.0 86.0 L166.1 88.4 L165.0 90.7 L163.8 92.9 L162.6 95.1 L161.2 97.3 L159.8 99.4 L158.3 101.4 L156.7 103.4 L155.0 105.3 L153.4 107.1 L151.7 108.8 L150.0 110.5 L148.2 112.2 L146.3 113.9 L144.4 115.6 L142.5 117.2 L140.6 118.9 L138.6 120.5 L136.6 122.1 L134.5 123.8 L132.5 125.4 L130.4 127.0 L128.3 128.6 L126.3 130.2 L124.2 131.8 L122.2 133.4 L120.1 135.0 L118.1 136.5 L116.1 138.1 L114.2 139.7 L112.2 141.3 L110.3 142.9 L108.5 144.5 L106.7 146.1 L104.9 147.7 L103.2 149.3 L101.6 150.9 L100.0 152.6 L98.5 154.2 L97.1 155.9 L95.8 157.6 L94.5 159.3 L93.3 161.1 L92.3 162.9 L91.3 164.7 L90.9 165.8 L90.6 166.8 L90.3 167.7 L90.1 168.6 L90.0 169.6 L89.9 170.5 L89.9 171.4 L89.9 172.3 L90.0 173.1 L90.1 174.0 L90.3 174.8 L90.5 175.6 L90.8 176.4 L91.1 177.2 L91.4 177.9 L91.8 178.7 L92.1 179.4 L92.6 180.0 L93.0 180.7 L93.5 181.3 L94.0 181.9 L94.5 182.5 L95.0 183.0 L95.5 183.6 L96.1 184.1 L96.7 184.6 L97.2 185.1 L97.8 185.6 L98.4 186.0 L99.1 186.5 L99.7 187.0 L100.3 187.4 L100.9 187.8 L101.6 188.3 L102.3 188.7 L102.9 189.1 L103.1 188.9 L102.4 188.4 L101.8 188.0 L101.2 187.5 L100.6 187.0 L100.0 186.5 L99.5 186.0 L99.0 185.5 L98.5 184.9 L98.1 184.3 L97.6 183.7 L97.3 183.1 L96.9 182.5 L96.6 181.9 L96.3 181.3 L96.0 180.6 L95.8 180.0 L95.6 179.4 L95.4 178.7 L95.3 178.1 L95.2 177.5 L95.1 176.8 L95.1 176.2 L95.0 175.6 L95.0 174.9 L95.1 174.3 L95.1 173.7 L95.2 173.1 L95.3 172.4 L95.4 171.8 L95.5 171.2 L95.7 170.5 L95.8 169.9 L96.0 169.2 L96.3 168.5 L96.5 167.8 L96.7 167.3 L97.5 165.8 L98.4 164.3 L99.4 162.8 L100.6 161.3 L101.8 159.8 L103.1 158.3 L104.5 156.8 L106.0 155.4 L107.6 153.9 L109.2 152.4 L110.9 150.9 L112.7 149.4 L114.5 148.0 L116.4 146.5 L118.3 145.0 L120.3 143.5 L122.3 142.0 L124.4 140.5 L126.4 139.0 L128.5 137.5 L130.6 136.0 L132.8 134.5 L134.9 132.9 L137.0 131.4 L139.1 129.8 L141.3 128.2 L143.4 126.5 L145.5 124.9 L147.5 123.2 L149.6 121.5 L151.6 119.8 L153.6 118.0 L155.5 116.3 L157.4 114.4 L159.2 112.6 L161.0 110.7 L162.9 108.5 L164.7 106.3 L166.3 103.9 L167.9 101.5 L169.4 99.1 L170.8 96.6 L172.0 94.0 L173.1 91.4 L174.2 88.8 L175.1 86.1 L175.9 83.4 L176.5 80.7 L177.1 78.0 L177.5 75.3 L177.9 72.7 L178.1 70.0 L178.2 67.3 L178.1 64.7 L178.0 62.1 L177.7 59.5 L177.3 57.0 L176.7 54.5 L176.1 52.1 L175.3 49.8 L174.3 47.5 L173.3 45.3 L172.1 43.2 L170.7 41.2 L169.2 39.3 L167.6 37.5 L165.8 35.8 L163.9 34.2 L161.9 32.8 L159.7 31.5 L157.4 30.4 L154.9 29.4 L152.5 28.7 L150.1 28.2 L147.8 27.9 L145.4 27.6 L143.0 27.5 L140.6 27.5 L138.2 27.7 L135.8 28.0 L133.4 28.4 L131.1 28.9 L128.7 29.6 L126.4 30.3 L124.1 31.2 L121.9 32.2 L119.7 33.4 L117.5 34.6 L115.4 35.9 L113.3 37.4 L111.3 38.9 L109.3 40.6 L107.4 42.3 L105.5 44.2 L103.8 46.1 L102.0 48.1 L100.4 50.3 L98.8 52.5 L97.3 54.8 L95.8 57.3 L94.5 59.8 L93.2 62.4 L92.0 65.1 L90.9 67.8 L89.9 70.7 L89.0 73.7 L88.1 76.7 L87.6 79.6 L88.1 77.9 L87.5 75.9 L86.9 73.9 L86.3 72.0 L85.6 70.1 L84.9 68.3 L84.2 66.5 L83.4 64.7 L82.6 63.0 L81.7 61.3 L80.9 59.7 L79.9 58.1 L79.0 56.6 L78.0 55.1 L76.9 53.7 L75.8 52.3 L74.7 51.0 L73.5 49.8 L72.3 48.6 L71.0 47.6 L69.7 46.6 L68.3 45.6 L66.8 44.8 L65.3 44.1 L63.8 43.5 L62.2 43.0 L60.6 42.6 L58.9 42.3 L57.2 42.2 L55.4 42.2 L53.6 42.3 L51.8 42.6 L50.0 43.0 L48.2 43.5 L46.4 44.2 L44.5 45.1 L42.1 46.5 L39.8 48.0 L37.7 49.7 L35.7 51.6 L34.0 53.5 L32.5 55.6 L31.1 57.9 L30.0 60.2 L29.0 62.6 L28.3 65.0 L27.7 67.5 L27.3 70.1 L27.0 72.7 L27.0 75.4 L27.1 78.0 L27.3 80.7 L27.8 83.4 L28.3 86.1 L29.1 88.8 L29.9 91.4 L30.9 94.1 L32.1 96.7 L33.4 99.3 L34.8 101.9 L36.4 104.5 L38.1 106.9 L39.9 109.4 L41.8 111.8 L43.9 114.1 L46.1 116.4 L48.4 118.5 L50.9 120.6 L53.5 122.7 L56.2 124.6 L59.0 126.4 L61.9 128.1 Z";
const SMALL_HEART = "M0 -6 C-3 -13 -14 -12 -14 -3 C-14 4 -6 9 0 15 C6 9 14 4 14 -3 C14 -12 3 -13 0 -6 Z";
function heartLogo(size) {
  return `<svg width="${size}" height="${Math.round(size * 195 / 210)}" viewBox="0 0 210 195" aria-hidden="true" fill="currentColor">
    <path d="${HEART_PATH}"/><path transform="translate(186 26) rotate(18) scale(0.6)" d="${SMALL_HEART}"/></svg>`;
}
