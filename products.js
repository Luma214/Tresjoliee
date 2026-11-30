/* =========================================================
   Très Joliee – DEMO dáta
   Všetky produkty, ceny a počty kusov sú FIKTÍVNE.
   Nový produkt pridáš skopírovaním jedného bloku { ... }.
   ========================================================= */

const CATEGORIES = [
  {
    id: 'mihalnice', name: 'Mihalnice', art: 'lashes',
    intro: 'Mihalnice na predlžovanie v rôznych zakriveniach, hrúbkach a dĺžkach.',
    subs: [
      { id: 'klasicke', name: 'Klasické (1:1)' },
      { id: 'volume', name: 'Volume 2D – 6D' },
      { id: 'mega-volume', name: 'Mega volume' },
      { id: 'easy-fan', name: 'Easy fan' },
      { id: 'trsy', name: 'Hotové trsy' },
      { id: 'yy', name: 'YY a špeciálne tvary' },
      { id: 'farebne', name: 'Farebné' }
    ]
  },
  {
    id: 'lepidla', name: 'Lepidlá a prípravky', art: 'glue',
    intro: 'Lepidlá podľa rýchlosti schnutia, primery, odstraňovače a bondery.',
    subs: [
      { id: 'rychle', name: 'Rýchle lepidlá (0,5 – 1 s)' },
      { id: 'stredne', name: 'Stredné lepidlá (1 – 2 s)' },
      { id: 'citlive', name: 'Pre citlivé oči (2 – 4 s)' },
      { id: 'primery', name: 'Primery a čistenie' },
      { id: 'odstranovace', name: 'Odstraňovače' },
      { id: 'bondery', name: 'Bondery a fixátory' }
    ]
  },
  {
    id: 'pinzety', name: 'Pinzety', art: 'tweezers',
    intro: 'Izolačné, klasické aj volume pinzety z nerezovej ocele.',
    subs: [
      { id: 'izolacne', name: 'Izolačné' },
      { id: 'klasicke-p', name: 'Klasické' },
      { id: 'volume-p', name: 'Volume' },
      { id: 'sady', name: 'Sady pinziet' }
    ]
  },
  {
    id: 'prislusenstvo', name: 'Príslušenstvo', art: 'pads',
    intro: 'Všetko, čo potrebujete k práci: podložky, pásky, kefky a vybavenie salóna.',
    subs: [
      { id: 'podlozky', name: 'Podložky pod oči' },
      { id: 'pasky', name: 'Pásky' },
      { id: 'kefky', name: 'Kefky a aplikátory' },
      { id: 'kruzky', name: 'Krúžky na lepidlo' },
      { id: 'palety', name: 'Palety a držiaky' },
      { id: 'vybavenie', name: 'Vybavenie salóna' }
    ]
  },
  {
    id: 'starostlivost', name: 'Starostlivosť', art: 'shampoo',
    intro: 'Domáca starostlivosť o predĺžené aj prirodzené mihalnice.',
    subs: [
      { id: 'sampony', name: 'Šampóny' },
      { id: 'uzatvarace', name: 'Uzatvárače' },
      { id: 'sera', name: 'Séra' }
    ]
  },
  {
    id: 'kozmetika', name: 'Kozmetika', art: 'makeup',
    intro: 'Vybraná kozmetika a darčekové sady Très Joliee.',
    subs: [
      { id: 'make-up', name: 'Make-up a líčenie' },
      { id: 'plet', name: 'Starostlivosť o pleť' },
      { id: 'darcekove', name: 'Darčekové sady' }
    ]
  }
];

/* Varianty mihalníc – opakujú sa, preto sú pripravené tu */
const CURL_ALL = ['B', 'C', 'CC', 'D'];
const LEN_CLASSIC = ['8 mm', '9 mm', '10 mm', '11 mm', '12 mm', '13 mm', '14 mm', '15 mm', 'Mix 8 – 13 mm', 'Mix 10 – 15 mm'];
const LEN_VOLUME = ['8 mm', '9 mm', '10 mm', '11 mm', '12 mm', '13 mm', '14 mm', 'Mix 8 – 13 mm'];

const lashVariants = (curls, thick, lens) => [
  { key: 'curl', label: 'Zakrivenie', options: curls },
  { key: 'thick', label: 'Hrúbka', options: thick },
  { key: 'len', label: 'Dĺžka', options: lens }
];

const PRODUCTS = [
  /* ---------------- MIHALNICE ---------------- */
  {
    id: 'silk-classic', name: 'Silk Classic', cat: 'mihalnice', sub: 'klasicke',
    price: 12.90, stock: 48, art: 'lashes', best: true, isNew: false,
    short: 'Hodvábne matné mihalnice na klasickú metódu 1:1.',
    desc: 'Silk Classic sú jemné matné mihalnice s prirodzeným leskom, ktoré sa ľahko oddeľujú od pásika. Hodia sa na klasickú metódu 1:1, kde sa na jednu prirodzenú mihalnicu nalepí jedna umelá. Výsledok pôsobí prirodzene a ľahko.',
    params: { 'Materiál': 'syntetické PBT vlákno', 'Balenie': '16 riadkov', 'Povrch': 'matný', 'Určené pre': 'klasická metóda 1:1' },
    variants: lashVariants(CURL_ALL, ['0,10 mm', '0,12 mm', '0,15 mm', '0,20 mm'], LEN_CLASSIC)
  },
  {
    id: 'velvet-volume', name: 'Velvet Volume', cat: 'mihalnice', sub: 'volume',
    price: 14.90, stock: 36, art: 'lashes', best: true,
    short: 'Ľahučké mihalnice na ručné skladanie trsov 2D – 6D.',
    desc: 'Velvet Volume sú tenké a mäkké mihalnice určené na ručnú tvorbu volume trsov. Vďaka nízkej hmotnosti nezaťažujú prirodzené mihalnice ani pri hustejších trsoch.',
    params: { 'Materiál': 'syntetické PBT vlákno', 'Balenie': '16 riadkov', 'Povrch': 'matný', 'Určené pre': 'volume 2D – 6D' },
    variants: lashVariants(['C', 'CC', 'D'], ['0,05 mm', '0,07 mm'], LEN_VOLUME)
  },
  {
    id: 'cloud-mega', name: 'Cloud Mega Volume', cat: 'mihalnice', sub: 'mega-volume',
    price: 15.90, stock: 3, art: 'lashes',
    short: 'Najtenšie mihalnice na dramatický mega volume efekt.',
    desc: 'Cloud Mega Volume majú hrúbku iba 0,03 mm, takže z nich zložíte husté trsy 8D a viac. Sú pre skúsené stylistky, ktoré chcú výrazný, no stále ľahký výsledok.',
    params: { 'Materiál': 'syntetické PBT vlákno', 'Balenie': '16 riadkov', 'Hrúbka': '0,03 mm', 'Určené pre': 'mega volume 7D+' },
    variants: lashVariants(['C', 'D'], ['0,03 mm'], ['9 mm', '10 mm', '11 mm', '12 mm', '13 mm', '14 mm'])
  },
  {
    id: 'bloom-easy', name: 'Bloom Easy Fan', cat: 'mihalnice', sub: 'easy-fan',
    price: 15.90, stock: 30, art: 'fans', best: true, isNew: true,
    short: 'Samorozvíjacie mihalnice, trs vytvoríte jedným pohybom.',
    desc: 'Bloom Easy Fan sa po dotyku pinzetou samé rozvinú do vejárika. Šetria čas a sú ideálne pre začiatočníčky v technike volume aj pre rýchle aplikácie v salóne.',
    params: { 'Materiál': 'syntetické PBT vlákno', 'Balenie': '16 riadkov', 'Typ': 'easy fan / samorozvíjacie', 'Určené pre': 'volume 2D – 10D' },
    variants: lashVariants(['C', 'CC', 'D'], ['0,05 mm', '0,07 mm'], LEN_VOLUME)
  },
  {
    id: 'ready-fans', name: 'Ready Fans 4D', cat: 'mihalnice', sub: 'trsy',
    price: 17.90, stock: 18, art: 'fans',
    short: 'Hotové trsy 4D, 500 kusov v balení.',
    desc: 'Ready Fans sú vopred pripravené trsy so stabilnou pätičkou. Stačí ich namočiť do lepidla a aplikovať. Hodia sa na rýchle volume aplikácie a doplnenie.',
    params: { 'Balenie': '500 trsov', 'Typ trsu': '4D', 'Hrúbka': '0,07 mm', 'Určené pre': 'rýchle volume' },
    variants: [
      { key: 'curl', label: 'Zakrivenie', options: ['C', 'D'] },
      { key: 'len', label: 'Dĺžka', options: ['9 mm', '10 mm', '11 mm', '12 mm', '13 mm'] }
    ]
  },
  {
    id: 'yy-lashes', name: 'YY Lashes', cat: 'mihalnice', sub: 'yy',
    price: 14.90, stock: 25, art: 'fans', isNew: true,
    short: 'Mihalnice v tvare Y pre efekt hustých mihalníc.',
    desc: 'YY Lashes majú tvar písmena Y, takže z jednej mihalnice vzniknú dve špičky. Výsledok je hustejší ako pri klasike a aplikácia je rýchlejšia.',
    params: { 'Balenie': '12 riadkov', 'Tvar': 'Y', 'Hrúbka': '0,07 mm', 'Určené pre': 'hybrid a efekt hustoty' },
    variants: lashVariants(['C', 'D'], ['0,07 mm'], ['8 mm', '9 mm', '10 mm', '11 mm', '12 mm', '13 mm', '14 mm'])
  },
  {
    id: 'color-mix', name: 'Color Mix', cat: 'mihalnice', sub: 'farebne',
    price: 13.90, stock: 0, art: 'lashes', tint: '#8E5A5A',
    short: 'Farebné mihalnice na jemné akcenty.',
    desc: 'Color Mix prinášajú farbu do klasických aj volume setov. Najkrajšie pôsobia ako niekoľko akcentov vo vonkajšom kútiku oka.',
    params: { 'Balenie': '12 riadkov', 'Farby': 'hnedá, ružová, modrá', 'Hrúbka': '0,07 mm' },
    variants: [
      { key: 'color', label: 'Farba', options: ['Hnedá', 'Ružová', 'Modrá'] },
      { key: 'curl', label: 'Zakrivenie', options: ['C', 'D'] }
    ]
  },

  /* ---------------- LEPIDLÁ A PRÍPRAVKY ---------------- */
  {
    id: 'flash-glue', name: 'Flash Glue 0,5 s', cat: 'lepidla', sub: 'rychle',
    price: 21.90, stock: 20, art: 'glue', best: true,
    short: 'Veľmi rýchle lepidlo pre skúsené stylistky.',
    desc: 'Flash Glue schne približne za pol sekundy a drží až 7 týždňov. Je určené pre rýchlu prácu skúsených stylistiek. Pred použitím fľaštičku dôkladne pretrepte.',
    params: { 'Schnutie': '0,5 s', 'Výdrž': 'až 7 týždňov', 'Odporúčaná vlhkosť': '40 – 60 %', 'Odporúčaná teplota': '20 – 24 °C' },
    variants: [{ key: 'size', label: 'Objem', options: ['5 ml', { v: '10 ml', add: 12 }] }]
  },
  {
    id: 'balance-glue', name: 'Balance Glue 1 – 2 s', cat: 'lepidla', sub: 'stredne',
    price: 19.90, stock: 26, art: 'glue',
    short: 'Univerzálne lepidlo pre stredne rýchlu prácu.',
    desc: 'Balance Glue dáva dostatok času na umiestnenie mihalnice a zároveň spoľahlivo drží. Je dobrou voľbou pre väčšinu stylistiek.',
    params: { 'Schnutie': '1 – 2 s', 'Výdrž': 'až 6 týždňov', 'Odporúčaná vlhkosť': '45 – 65 %', 'Odporúčaná teplota': '19 – 24 °C' },
    variants: [{ key: 'size', label: 'Objem', options: ['5 ml', { v: '10 ml', add: 11 }] }]
  },
  {
    id: 'sensitive-glue', name: 'Sensitive Glue 3 s', cat: 'lepidla', sub: 'citlive',
    price: 18.90, stock: 15, art: 'glue',
    short: 'Jemnejšie lepidlo s menším výparom pre citlivé oči.',
    desc: 'Sensitive Glue má pomalšie schnutie a nižší obsah výparov. Hodí sa pre klientky s citlivými očami a pre začiatočníčky.',
    params: { 'Schnutie': '2 – 4 s', 'Výdrž': 'až 5 týždňov', 'Odporúčaná vlhkosť': '50 – 70 %', 'Odporúčaná teplota': '18 – 23 °C' },
    variants: [{ key: 'size', label: 'Objem', options: ['5 ml'] }]
  },
  {
    id: 'pure-primer', name: 'Pure Primer', cat: 'lepidla', sub: 'primery',
    price: 9.90, stock: 40, art: 'primer',
    short: 'Odmasťuje prirodzené mihalnice pred aplikáciou.',
    desc: 'Pure Primer odstráni mastnotu a nečistoty z prirodzených mihalníc, aby lepidlo lepšie priľnulo. Nanáša sa mikroaplikátorom pred začatím aplikácie.',
    params: { 'Objem': '15 ml', 'Použitie': 'pred aplikáciou' },
    variants: []
  },
  {
    id: 'gel-remover', name: 'Gel Remover', cat: 'lepidla', sub: 'odstranovace',
    price: 11.90, stock: 33, art: 'remover',
    short: 'Gélový odstraňovač, ktorý nesteká.',
    desc: 'Gel Remover rozpustí lepidlo za niekoľko minút a vďaka gélovej konzistencii nesteká do oka. Po odstránení mihalníc zvyšky dôkladne očistite.',
    params: { 'Objem': '15 g', 'Konzistencia': 'gél', 'Pôsobenie': '3 – 5 minút' },
    variants: []
  },
  {
    id: 'super-bonder', name: 'Super Bonder', cat: 'lepidla', sub: 'bondery',
    price: 12.90, stock: 19, art: 'bonder',
    short: 'Urýchli spevnenie lepidla a predĺži výdrž.',
    desc: 'Super Bonder sa nanáša po aplikácii a pomáha lepidlu rýchlejšie spevnieť. Klientka si tak môže mihalnice skôr namočiť.',
    params: { 'Objem': '15 ml', 'Použitie': 'po aplikácii' },
    variants: []
  },

  /* ---------------- PINZETY ---------------- */
  {
    id: 'isolation-straight', name: 'Isolation Straight', cat: 'pinzety', sub: 'izolacne',
    price: 19.90, stock: 24, art: 'tweezers',
    short: 'Rovná pinzeta na oddelenie prirodzenej mihalnice.',
    desc: 'Rovná izolačná pinzeta s presným hrotom na oddelenie jednej prirodzenej mihalnice od ostatných. Vyrobená z nerezovej ocele.',
    params: { 'Materiál': 'nerezová oceľ', 'Dĺžka': '12 cm', 'Tvar': 'rovná' },
    variants: []
  },
  {
    id: 'classic-curved', name: 'Classic Curved', cat: 'pinzety', sub: 'klasicke-p',
    price: 18.90, stock: 21, art: 'tweezers',
    short: 'Zahnutá pinzeta na klasickú metódu.',
    desc: 'Mierne zahnutá pinzeta na uchopenie a nasadenie mihalnice pri klasickej metóde. Dobre leží v ruke aj pri dlhej práci.',
    params: { 'Materiál': 'nerezová oceľ', 'Dĺžka': '12 cm', 'Tvar': 'zahnutá' },
    variants: []
  },
  {
    id: 'volume-l', name: 'Volume L 90°', cat: 'pinzety', sub: 'volume-p',
    price: 24.90, stock: 12, art: 'tweezers', best: true,
    short: 'Pinzeta v tvare L na skladanie volume trsov.',
    desc: 'Pinzeta so zahnutím 90° v tvare L uľahčuje skladanie volume trsov. Hroty dokonale doliehajú po celej dĺžke.',
    params: { 'Materiál': 'nerezová oceľ', 'Uhol': '90°', 'Určené pre': 'volume a mega volume' },
    variants: []
  },
  {
    id: 'starter-set', name: 'Starter Set', cat: 'pinzety', sub: 'sady',
    price: 59.90, stock: 2, art: 'tweezers',
    short: 'Sada 3 pinziet pre začiatočníčky.',
    desc: 'Sada obsahuje izolačnú, klasickú a volume pinzetu v ochrannom puzdre. Ideálny začiatok pre nové stylistky.',
    params: { 'Obsah': '3 pinzety + puzdro', 'Materiál': 'nerezová oceľ' },
    variants: []
  },

  /* ---------------- PRÍSLUŠENSTVO ---------------- */
  {
    id: 'hydrogel-pads', name: 'Hydrogel Pads', cat: 'prislusenstvo', sub: 'podlozky',
    price: 6.90, stock: 60, art: 'pads',
    short: 'Hydrogélové podložky na prekrytie spodných mihalníc.',
    desc: 'Tenké hydrogélové podložky prekryjú spodné mihalnice a jemne chladia. Nepodráždia pokožku pod očami.',
    params: { 'Materiál': 'hydrogél', 'Použitie': 'jednorazové' },
    variants: [{ key: 'pack', label: 'Balenie', options: ['50 párov', { v: '100 párov', add: 5 }] }]
  },
  {
    id: 'silicone-tape', name: 'Silicone Tape', cat: 'prislusenstvo', sub: 'pasky',
    price: 2.90, stock: 80, art: 'tape',
    short: 'Jemná silikónová páska, ktorá neťahá pokožku.',
    desc: 'Silikónová páska drží spodné mihalnice na mieste a pri odstraňovaní neťahá pokožku.',
    params: { 'Dĺžka': '5 m', 'Šírka': '1,25 cm' },
    variants: []
  },
  {
    id: 'micro-brushes', name: 'Micro Brushes', cat: 'prislusenstvo', sub: 'kefky',
    price: 3.90, stock: 75, art: 'brushes',
    short: 'Mikroaplikátory na primer a odstraňovač.',
    desc: 'Jednorazové mikroaplikátory na presné nanášanie primera, odstraňovača alebo bondera.',
    params: { 'Balenie': '100 ks' },
    variants: []
  },
  {
    id: 'glue-rings', name: 'Glue Rings', cat: 'prislusenstvo', sub: 'kruzky',
    price: 4.90, stock: 55, art: 'rings',
    short: 'Krúžky na lepidlo na prst.',
    desc: 'Jednorazové krúžky na lepidlo, ktoré si nasadíte na prst. Lepidlo máte vždy po ruke.',
    params: { 'Balenie': '100 ks' },
    variants: []
  },
  {
    id: 'lash-palette', name: 'Lash Palette', cat: 'prislusenstvo', sub: 'palety',
    price: 9.90, stock: 20, art: 'palette', isNew: true,
    short: 'Akrylová paleta na pásiky mihalníc.',
    desc: 'Priehľadná paleta na ruku alebo na stôl. Pásiky mihalníc máte zoradené podľa dĺžky na jednom mieste.',
    params: { 'Materiál': 'akryl', 'Rozmer': '7 × 5 cm' },
    variants: []
  },
  {
    id: 'salon-pillow', name: 'Salon Pillow', cat: 'prislusenstvo', sub: 'vybavenie',
    price: 34.90, stock: 4, art: 'pillow',
    short: 'Ergonomický vankúš pre pohodlie klientky.',
    desc: 'Vankúš s pamäťovou penou podoprie krk klientky počas celej aplikácie. Poťah sa dá ľahko utrieť.',
    params: { 'Materiál': 'pamäťová pena', 'Poťah': 'umývateľná ekokoža' },
    variants: []
  },

  /* ---------------- STAROSTLIVOSŤ ---------------- */
  {
    id: 'lash-shampoo', name: 'Lash Shampoo', cat: 'starostlivost', sub: 'sampony',
    price: 12.90, stock: 34, art: 'shampoo', best: true,
    short: 'Penový šampón na každodenné čistenie mihalníc.',
    desc: 'Jemná pena bez olejov, ktorá vyčistí predĺžené mihalnice bez narušenia lepidla. Ideálna na domácu starostlivosť.',
    params: { 'Objem': '50 ml', 'Bez olejov': 'áno' },
    variants: []
  },
  {
    id: 'lash-sealer', name: 'Lash Sealer', cat: 'starostlivost', sub: 'uzatvarace',
    price: 13.90, stock: 27, art: 'serum',
    short: 'Ochranná vrstva, ktorá predĺži výdrž setu.',
    desc: 'Lash Sealer vytvorí na mihalniciach tenkú ochrannú vrstvu, ktorá ich chráni pred mastnotou a predlžuje výdrž.',
    params: { 'Objem': '10 ml', 'Použitie': '2 – 3× týždenne' },
    variants: []
  },
  {
    id: 'lash-serum', name: 'Lash & Brow Serum', cat: 'starostlivost', sub: 'sera',
    price: 24.90, stock: 16, art: 'serum', isNew: true,
    short: 'Výživné sérum na mihalnice a obočie.',
    desc: 'Sérum s peptidmi a panthenolom vyživuje prirodzené mihalnice aj obočie. Nanáša sa večer na čistú pokožku.',
    params: { 'Objem': '3 ml', 'Použitie': 'denne večer' },
    variants: []
  },

  /* ---------------- KOZMETIKA ---------------- */
  {
    id: 'lip-cheek', name: 'Velvet Lip & Cheek', cat: 'kozmetika', sub: 'make-up',
    price: 14.90, stock: 22, art: 'makeup',
    short: 'Krémová farba na pery aj líca.',
    desc: 'Krémová farba, ktorá sa dá použiť na pery aj ako lícenka. Jemne sa roztiera prstami a vytvorí prirodzený púdrový efekt.',
    params: { 'Hmotnosť': '4 g' },
    variants: [{ key: 'shade', label: 'Odtieň', options: ['Púdrová', 'Stará ružová', 'Broskyňová'] }]
  },
  {
    id: 'calm-eye', name: 'Calm Eye Gel', cat: 'kozmetika', sub: 'plet',
    price: 16.90, stock: 18, art: 'remover',
    short: 'Chladivý gél na očné okolie.',
    desc: 'Ľahký gél, ktorý osvieži očné okolie. Hodí sa aj po aplikácii mihalníc, nanáša sa však len na pokožku, nie na mihalnice.',
    params: { 'Objem': '15 ml' },
    variants: []
  },
  {
    id: 'gift-set', name: 'Gift Set Très Joliee', cat: 'kozmetika', sub: 'darcekove',
    price: 39.90, stock: 9, art: 'gift', best: true,
    short: 'Darčeková sada starostlivosti o mihalnice.',
    desc: 'Sada obsahuje šampón na mihalnice, uzatvárač a kefku v darčekovej krabičke Très Joliee. Pekný darček pre každú milovníčku krásnych mihalníc.',
    params: { 'Obsah': 'šampón 50 ml, uzatvárač 10 ml, kefka' },
    variants: []
  }
];

/* Akcie a bannery – meníš tu */
const PROMO = {
  topBar: 'Doprava zadarmo pri nákupe nad 50 €',
  heroTitle: 'Mihalnice, ktoré si obľúbia vaše klientky',
  heroText: 'Profesionálne mihalnice, lepidlá a pomôcky pre stylistky aj začiatočníčky.',
  strip: 'Kód JOLIEE10 = −10 % na prvý nákup',
  coupon: 'JOLIEE10',
  couponPercent: 10,
  freeShippingFrom: 50
};

const SHIPPING = [
  { id: 'packeta', name: 'Packeta – výdajné miesto / Z-BOX', price: 2.90 },
  { id: 'kurier', name: 'Kuriér na adresu', price: 4.90 },
  { id: 'osobne', name: 'Osobný odber v salóne', price: 0 }
];

const PAYMENTS = [
  { id: 'karta', name: 'Platba kartou online' },
  { id: 'apple', name: 'Apple Pay' },
  { id: 'google', name: 'Google Pay' }
];

/* FIKTÍVNE firemné údaje – pred ostrou verziou nahradiť */
const COMPANY = {
  name: 'Très Joliee s.r.o.',
  street: 'Ukážková 12',
  city: '000 00 Mesto',
  ico: '00 000 000',
  dic: '0000000000',
  email: 'info@tresjoliee-demo.sk',
  phone: '+421 900 000 000',
  hours: 'Po – Pi 9:00 – 17:00'
};
