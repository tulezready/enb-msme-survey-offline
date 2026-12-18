/* =========================================================================
   ENBPA — Division of Commerce & Industry — Economic & MSME Survey (PHQ App)
   Connected to the shared Supabase database. Requires an internet connection.
   ========================================================================= */

const STORAGE_KEY = 'enb_msme_draft_cache_v1'; // local draft-only cache now, not the source of truth
const DRAFT_KEY = 'enb_msme_draft_v1';
const APP_ROLE = (document.body && document.body.dataset.role) || 'hq'; // 'hq' | 'enumerator'
const DISTRICTS = ['Gazelle', 'Kokopo', 'Pomio', 'Rabaul'];
// One distinct color per district, used purely for quick visual scanning
// (dots/badges) — chosen to be distinguishable from each other and from the
// existing green/amber business-status colors used elsewhere in the app.
const DISTRICT_COLORS = {
  'Gazelle': '#3A87AC',
  'Kokopo': '#D68A35',
  'Pomio': '#8058B5',
  'Rabaul': '#C74F45'
};
/* UI v2: one consistent SVG icon set (Lucide, ISC licence) instead of emoji. */
const SVG_ICONS = {"house": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />", "folder-open": "<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\" />", "arrow-left-right": "<path d=\"M8 3 4 7l4 4\" /> <path d=\"M4 7h16\" /> <path d=\"m16 21 4-4-4-4\" /> <path d=\"M20 17H4\" />", "map": "<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /> <path d=\"M15 5.764v15\" /> <path d=\"M9 3.236v15\" />", "search": "<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />", "list": "<path d=\"M3 5h.01\" /> <path d=\"M3 12h.01\" /> <path d=\"M3 19h.01\" /> <path d=\"M8 5h13\" /> <path d=\"M8 12h13\" /> <path d=\"M8 19h13\" />", "chart-column": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M18 17V9\" /> <path d=\"M13 17V5\" /> <path d=\"M8 17v-3\" />", "circle-dollar-sign": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\" /> <path d=\"M12 18V6\" />", "upload": "<path d=\"M12 3v12\" /> <path d=\"m17 8-5-5-5 5\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />", "download": "<path d=\"M12 15V3\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <path d=\"m7 10 5 5 5-5\" />", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m16 9-5.5 5.5L8 12\" />", "triangle-alert": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />", "pencil": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />", "x": "<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" />", "chevron-right": "<path d=\"m9 18 6-6-6-6\" />", "save": "<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /> <path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /> <path d=\"M7 3v4a1 1 0 0 0 1 1h7\" />", "mail": "<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /> <rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" />", "refresh-cw": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /> <path d=\"M21 3v5h-5\" /> <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /> <path d=\"M8 16H3v5\" />", "shuffle": "<path d=\"m18 14 4 4-4 4\" /> <path d=\"m18 2 4 4-4 4\" /> <path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22\" /> <path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\" /> <path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\" />", "inbox": "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\" /> <path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\" />", "plus": "<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />"};
function svgIcon(name, cls = '') {
  return `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SVG_ICONS[name] || ''}</svg>`;
}
const fmtNum = (n) => (Number(n) || 0).toLocaleString('en-US');

function districtDotHTML(district) {
  const color = DISTRICT_COLORS[district] || '#9C948A';
  return `<span class="district-dot" style="background:${color}"></span>`;
}
const LLG_BY_DISTRICT = {
  'Gazelle': ['Central Gazelle Rural', 'Inland Baining Rural', 'Lassul Baining Rural', 'Open Bay Rural', 'Livuan Rural', 'Reimber Rural', 'Toma Rural', 'Vunadidir Rural'],
  'Kokopo': ['Bitapaka Rural', 'Duke of York Rural', 'Kokopo-Vunamami Urban', 'Raluana Rural'],
  'Pomio': ['Central Pomio Rural', 'Inland Pomio Rural', 'East Pomio Rural', 'Melkoi Rural', 'Sinivit Rural', 'West Pomio Rural', 'Mamusi Rural'],
  'Rabaul': ['Balanataman Rural', 'Kombiu Rural', 'Rabaul Urban', 'Watom Island Rural']
};
// Total households in each LLG, supplied by the Division of Commerce & Industry
// (29 Oct 2026). Used only to show survey progress: records collected ÷ these totals.
// Update here if the Division revises a figure.
const LLG_HOUSEHOLDS = {
  'Central Gazelle Rural': 4972, /* LLG's own house-to-house count, Sept 2026 (was 10,574); review after follow-up of missed places */ 'Inland Baining Rural': 5892, 'Lassul Baining Rural': 1959, 'Open Bay Rural': 1013,
  'Livuan Rural': 3709, 'Reimber Rural': 3401, 'Toma Rural': 3707, 'Vunadidir Rural': 3172,
  'Bitapaka Rural': 3841, 'Duke of York Rural': 3426, 'Kokopo-Vunamami Urban': 5322, 'Raluana Rural': 2960,
  'Central Pomio Rural': 1979, 'Inland Pomio Rural': 1950, 'East Pomio Rural': 1472, 'Melkoi Rural': 2629,
  'Sinivit Rural': 3317, 'West Pomio Rural': 2123, 'Mamusi Rural': 1997,
  'Balanataman Rural': 4837, 'Kombiu Rural': 2263, 'Rabaul Urban': 928, 'Watom Island Rural': 650
};
function districtHouseholds(district) {
  return (LLG_BY_DISTRICT[district] || []).reduce((sum, llg) => sum + (LLG_HOUSEHOLDS[llg] || 0), 0);
}
function provinceHouseholds() {
  return DISTRICTS.reduce((sum, d) => sum + districtHouseholds(d), 0);
}
// "1,234 of 3,401 households · 36%" with a thin bar. Over 100% is shown as it is
// (not capped) and flagged, because it usually means duplicate entries.
function householdProgressHTML(recorded, totalHouseholds) {
  if (!totalHouseholds) return '';
  const n = Number(recorded) || 0;
  const pct = n / totalHouseholds;
  const over = pct > 1;
  return `<div class="hh-progress${over ? ' over' : ''}">
    <div class="hh-track"><div class="hh-fill" style="width:${Math.min(100, Math.round(pct * 100))}%"></div></div>
    <div class="hh-label">${fmtNum(n)} of ${fmtNum(totalHouseholds)} households · ${Math.round(pct * 100)}%${over ? ' — more records than households; check for duplicates' : ''}</div>
  </div>`;
}

function llgOptionsHTML(district, currentLlg) {
  const list = LLG_BY_DISTRICT[district] || [];
  let opts = `<option value="">${district ? 'Select LLG…' : 'Select district first'}</option>`;
  opts += list.map(llg => `<option value="${esc(llg)}" ${llg === currentLlg ? 'selected' : ''}>${esc(llg)}</option>`).join('');
  // Preserve an existing value that doesn't match the list (older records, imports) rather than silently wiping it
  if (currentLlg && !list.includes(currentLlg)) {
    opts += `<option value="${esc(currentLlg)}" selected>${esc(currentLlg)} (existing entry)</option>`;
  }
  return opts;
}

const WARDS_BY_LLG = {
  'Central Gazelle Rural': ['Napapar 1','Napapar 2','Napapar 3','Napapar 4','Napapar 5','Vunagogo','Takekel','Kadakada','Rakunai','Latlat','Navunaram','Tavui-liu','Malmaluan','Karavia no.1','Karavia no.2','Tavilo Settlement','Talakua','Kerevat Township','Tinganagalip'],
  'Inland Baining Rural': ['Alakasam','Lamarain','Raunsepna','Yayam','Malasaet','Burit','Nanapki','Liaga','Kereba','Vudal','Vunapalading #1','Vunapalading #2','Rangulit','Lamarainam','Mandres','Kulit','Radingi','Kamanakam','Ragaga','Rhungagi','Kadulaung settlement #1','Kadulaung settlement #2','Vungi','Gaulim','Kainagunan','Ivere','Malabonga'],
  'Lassul Baining Rural': ['Takia','Nangasn','Traiwara','Lassul','Puktas','Karo','Panarupkap','Laan','Yalom','Komgi','Naviu/Mamapit','Walmetki','Kolopom Settlement','Warakindam','Morokindam','Mobisberg Plantation'],
  'Open Bay Rural': ['Poniar/Kanako','Mobilum','Matanakunai','Mandrabit','Wilambemki/Poiniara','Open Bay Timbers'],
  'Livuan Rural': ['Rababat','Vunairoto','Kabakada','Nabata/Rakumkubur','Toboina','Raluana #3','Putanagororoi','Vunalir','Ratongor','Vunadavai','Lungalunga','Mei-Livuan','Volavolo/Rasimen'],
  'Reimber Rural': ['Vunalaka','Kuraip','Vunakalkalulu','Raburbur','Taranga','Rakotop','Kikitabu','Vunaulaiting','Totovel','Vunapaka','Rakada','Vunaiting','Ramalmal','Towaleka','Vunakainalama','Ramale'],
  'Vunadidir Rural': ['Gunanur','Rabagi no. 1','Rabagi no. 2','Raim','Rapitok no. 1','Rapitok no.2','Rapitok no.3','Rapitok no.4','Ratavul #1','Vunakabi','Tanaka','Taulil no.1','Taulil no.2','Vunadidir','Ratavul no. 2'],
  'Toma Rural': ['Bitakapuk no.1','Bitakapuk no. 2','Tagitagi no. 1','Tagitagi no. 2','Wairiki no. 1','Wairiki no. 2','Wairiki no. 3','Wairiki no. 4','Viviran no. 1','Viviran no. 2','Vunakaur','Baie','Papalaba','Vunararere','Tamanairik no. 1','Tamanairik no. 2','Rabata','Baitakapuk no. 3'],

  'Balanataman Rural': ['Ratung','Pilapila','Karavia','Ratavul','Volavolo','Nonga','Tavui no.1','Tavui no.2','Tavui no.3','Malaguna no.1','Malaguna no.2','Malaguna no.3','Iawakaka','Rapolo','Raluan no.1','Raluan no.2','Tavana','Valaur','Nonga Base Hospital'],
  'Kombiu Rural': ['Baai','Nodup','Matalau','Rakunat','Rabuana','Korere 1','Korere 2','Talvat','Matupit no. 1','Matupit no. 2','Matupit no. 3','Matupit no. 4','Matupit no. 5'],
  'Rabaul Urban': ['Ward 4','Ward 5','Ward 6','Ward 7','Ward 8','Ward 9','Ward 10','Ward 11','Ward 12','Ward 13','Ward 15'],
  'Watom Island Rural': ['Rakival','Taranata','Valaur','Vunabuk','Vunakabai','Vunaulaiar'],

  'Bitapaka Rural': ['Tavui no.1','Tavui no.2','Ratavul','Balada','Ralubang','Vunabaur','Watwat','Ganai','Marmar','Menebunbun','Bilur','Korai','Kamakamar','Birar','Makurapau','Rainau','Malakuna','Togoro','Tabuna','Katakatai','Londip','Ulaveo'],
  'Duke of York Rural': ['Makada/Nagaila','Molot','Maren','Butlivuan','Waira','Nabual','Inolo Kabatirai','Kumaina','Kabilomo','Urakukur','Kababiai','Mualim','Urian','Palipal','Utuan','Karawara','Urukuk','Pirtop','Nakukur no.1 & 2','Rakanda','Palpal'],
  'Kokopo-Vunamami Urban': ['Karavia','Vunamami','Bitarebarebe','Vunabalbal','Gunanba','Tinganavudu','Malakuna','Ulagunan','Livuan','Ramale','Bitagalip','Kabakaul','Takubar','Palnakuar','Ulaulatava','Vunapope','Ngunguna','Gunanur','Palavirua','Vunamai no.2'],
  'Raluana Rural': ['Raburua','Bitatita','Nugvalian','Barovon','Raluana','Ialakua','Vunatagia','Ranguna','Bitabaur','Vunamurmur','Livuan','Vunaulul','Ralalar','Turagunan','Kunakunai','Ngatur','Tinganalom','Nanuk','Balanataman','Ravat','Talakua'],

  'Melkoi Rural': ['Makmak','Lopun','Simi','Tavolo','Meletong','Uvol','Einahelei','Ruachana','Mininga','Maso','Esletenae','Mainge','Atu','Haumakia','Poio','Pilematana','Lausus','Kenmininga','Warale'],
  'Sinivit Rural': ['Rieit','Arabam','Maranagi','Lemengi','Sanbum','Marambu','Lat','Gar','Marai','Ili','Karong','Sunam','Marunga','Kavudemki','Tol','Sikut','Laup','Ivon/Gore'],
  'West Pomio Rural': ['Gugulena','Malmal','Maginuna','Totongpal','Kaiton','Puapal','Rowan/Malo','Pomai/Mu','Poro/Salel','Irena','Mauna','Lau','Bairaman','Tolel','Palmalmal'],
  'Mamusi Rural': ['Maitao','Serenguna','Paliavulu','Viosopuna','Pokapuna','Bili','Pakia','Okempuna','Kaitoto','Mapuna','Peling','Aona','Yauyau','Kaitou','Kinsena','Ulutu','Kerongkorona','Sivaona','Pepeng','Kangelona'],
  'Central Pomio Rural': ['Parole','Malakur','Kerkernena','Baien (West)','Galue','Marmar','Pomio','Olaipun','Sali','Bovalpun','Kalakuru','Baro','Tokai','Matong','Buka','Pulpul','Ngavale'],
  'Inland Pomio Rural': ['Pakia','Mile','Mukulu','Malvoni','Muele','Bago','Pakaraman','Birigi','Bagitave','Kapkena','Tuki','Lakiri','Marevu','Masuari','Manigugule','Gelioi','Kula/Kavale'],
  'East Pomio Rural': ['Lamarain','Long','Hoya','Kaukum','Milim','Guma','Klampun','Sampun','Wawas','Bain','Raolman','Ivai','Setwei']
};

function wardOptionsHTML(llg, currentWard) {
  const list = WARDS_BY_LLG[llg] || [];
  let opts = `<option value="">${llg ? 'Select ward…' : 'Select LLG first'}</option>`;
  opts += list.map(w => `<option value="${esc(w)}" ${w === currentWard ? 'selected' : ''}>${esc(w)}</option>`).join('');
  if (currentWard && !list.includes(currentWard)) {
    opts += `<option value="${esc(currentWard)}" selected>${esc(currentWard)} (existing entry)</option>`;
  }
  return opts;
}

// Supabase project: tulezready's enb-msme-survey
const SUPABASE_URL = 'https://lgfdzxcawggxrqvsgzpz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_cX_rXW51KpL-k9arZupk9w_6MS9Jlo_';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { storageKey: 'sb-enb-hq-auth' } });

// Wraps an RPC call with automatic retry - a single dropped or slow request
// shouldn't immediately surface as a hard failure to the person using the
// app when a short pause and one more attempt might just succeed. Only
// gives up and returns the error after every attempt has failed.
async function rpcWithRetry(name, params, maxAttempts = 3) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const { data, error } = await sb.rpc(name, params);
    if (!error) return { data, error: null };
    lastError = error;
    console.warn(`RPC "${name}" failed (attempt ${attempt}/${maxAttempts}):`, error.message || error);
    if (attempt < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, attempt * 900)); // 900ms, then 1800ms
    }
  }
  return { data: null, error: lastError };
}


const BUSINESS_ACTIVITIES = {
  general: { label: 'Commerce & Services', items: ['Trade store','Wholesale','Fast food outlet','Second hand clothing shop','Liquor / Bottle shop','Bakery','Service station','PMV / Transport / Taxi services','Pest Control','Professional services (accountancy/consultancy)','Tailoring','Coffin Making','Mechanical Workshop','Contracting services','Communication Towers'] },
  dpi: { label: 'DPI — Agriculture & Livestock', items: ['Cocoa Buying / Cocoa dealer','Livestock / Poultry / Cattle','Fresh produce','Cocoa/coconut nursery'] },
  tourism: { label: 'Tourism', items: ['Arts and craft','Guest house / hospitality','Restaurant','Tour operators','Tourism product owners','Sport tourism','Hiking','Bird watching','Homestay'] },
  nrmd: { label: 'Natural Resources (NRMD)', items: ['Nursery','Sawmilling','Mini down streaming (e.g. eaglewood)','Furniture (log to desk/tables)','Logging'] },
  fisheries: { label: 'Fisheries', items: ['Coastal fishing','Sea cucumber dealer','Inland fish farming'] }
};
const REG_FORM_TYPES = ['Company','Business Name','Business Group','Association','Co-operative','Other'];
const LICENSE_TYPES = ['Trading License','Liquor','Cocoa Dealers License','Frozen Goods License','Second hand License','Inflammable Liquids','Dangerous Goods License','Paddlers license','Others'];
const TRAINING_HISTORY_TYPES = ['Start Your Business (SYB)','Improve Your Business (IYB)','Business Awareness','Financial Literacy Training'];
const TRAINING_REQUIRED_TYPES = ['SIYB','Bookkeeping','Cost/Pricing & Financial Planning','Cash flows/Budgeting','Financial Literacy Training'];
const ASSISTANCE_TYPES = ['General Business Advice','Bookkeeping & Business Records','Costing/Pricing & Financial Planning','Cash flows','IPA Registration/Statutory Returns','IRC Statutory Returns','Financial Statement','Business Plan/Loan Proposals'];
const FIXED_CROPS = ['Cocoa','Coconut','Balsa','Coffee','Vanilla'];
const TURNOVER_BRACKETS = [['a','Less than K60,000'],['b','K60,001 – K250,000'],['c','K250,000 – K5,000,000'],['d','Over K5,000,000']];
const EXPENSE_BRACKETS = [['1','Less than K5,000'],['2','K5,001 – K250,000'],['3','K250,001 – K500,000'],['4','Over K500,001']];

const STEP_DEFS = {
  A: { letter: 'A', title: 'Location' },
  B: { letter: 'B', title: 'Employment & Business' },
  C: { letter: 'C', title: 'Business Background' },
  D: { letter: 'D', title: 'Development Assistance' },
  E: { letter: 'E', title: 'Economic Output' },
  F: { letter: 'F', title: 'Cash Crops' },
  G8: { letter: 'C8', title: 'Business Loan' },
  G: { letter: 'G', title: 'Informal Sector' },
  REVIEW: { letter: '✓', title: 'Review & Save' }
};

function stepsForStatus(status) {
  if (status === 'formal') return ['A', 'B', 'C', 'D', 'E', 'F', 'REVIEW'];
  if (status === 'informal') return ['A', 'B', 'F', 'G8', 'G', 'REVIEW'];
  return ['A', 'B', 'F', 'REVIEW'];
}

/* ---------------------------- storage layer ----------------------------
   recordsCache is the live, in-memory source of truth for everything the
   UI renders — kept in sync on every write so existing synchronous reads
   throughout the app keep working unchanged. saveRecords() pushes the
   whole current array to Supabase (upsert by id) — fine at this scale.
   Deletions go through deleteRecordRemote() explicitly, since upsert alone
   can't remove rows. Drafts stay local-only (plain, unsynced) — they're
   just in-progress wizard state, not part of the shared dataset. */
function loadRecords() { return recordsCache; }

function saveRecords(records) {
  recordsCache = records;
  persistRecords(records).catch(err => { console.error('Save failed:', err); toast('Could not save to the database — check your connection'); });
}
async function persistRecords(records) {
  if (records.length === 0) return;
  const rows = records.map(recordToRow);
  const { error } = await sb.from('msme_records').upsert(rows, { onConflict: 'id' });
  if (error) throw error;
}
// Single-record save — updates just this one row remotely and merges it into
// whatever's currently cached, rather than replacing the whole cache (which
// no longer holds "everything" now that Dashboard/Records/Summary each fetch
// only what they need).
async function upsertRecordRemote(record) {
  const idx = recordsCache.findIndex(r => r.id === record.id);
  if (idx >= 0) recordsCache[idx] = record; else recordsCache.push(record);
  const { error } = await sb.from('msme_records').upsert(recordToRow(record), { onConflict: 'id' });
  if (error) throw error;
}
async function checkDuplicateRemote(rec) {
  try {
    let query = sb.from('msme_records').select('id, date_collected')
      .eq('district', rec.location.district)
      .eq('llg', rec.location.llg)
      .eq('household_no', rec.location.householdNo)
      .is('deleted_at', null)
      .neq('id', rec.id || '');
    if (rec.location.ward) query = query.eq('ward', rec.location.ward);
    const { data, error } = await query.limit(1);
    if (error) throw error;
    return (data && data[0]) || null;
  } catch (e) {
    console.error('Duplicate check failed (continuing without it):', e);
    return null;
  }
}
function recordToRow(r) {
  return {
    id: r.id,
    district: r.location.district || null,
    llg: r.location.llg || null,
    village: r.location.village || null,
    ward: r.location.ward || null,
    household_no: r.location.householdNo || null,
    business_status: r.businessStatus || null,
    date_collected: r.location.dateCollected || null,
    business_name: (r.business && r.business.name) || null,
    contact_person: r.location.contactPerson || null,
    data: r
  };
}
async function deleteRecordRemote(id) {
  const { data: { user } } = await sb.auth.getUser();
  const { error } = await sb.from('msme_records')
    .update({ deleted_at: new Date().toISOString(), deleted_by: user ? user.id : null })
    .eq('id', id);
  if (error) throw error;
}
async function restoreRecordRemote(id) {
  const { error } = await sb.from('msme_records').update({ deleted_at: null, deleted_by: null }).eq('id', id);
  if (error) throw error;
}
// Supabase silently caps any unpaginated query at 1000 rows - a plain
// .select() on a table this size would quietly return only the first 1000
// and look like a complete result. This loops in pages until a
// less-than-full page confirms the true end has been reached.
async function fetchAllPaginated(queryBuilder) {
  const PAGE_SIZE = 1000;
  let allRows = [];
  let offset = 0;
  while (true) {
    const { data, error } = await queryBuilder().range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;
    allRows = allRows.concat(data || []);
    if (!data || data.length < PAGE_SIZE) break; // a partial page means we've reached the real end
    offset += PAGE_SIZE;
  }
  return allRows;
}

async function fetchAllRecords() {
  const rows = await fetchAllPaginated(() =>
    sb.from('msme_records').select('data').is('deleted_at', null).order('updated_at', { ascending: false })
  );
  return rows.map(row => row.data);
}

async function fetchRecordsForLLG(district, llg) {
  const rows = await fetchAllPaginated(() =>
    sb.from('msme_records').select('data').is('deleted_at', null).eq('district', district).eq('llg', llg).order('updated_at', { ascending: false })
  );
  return rows.map(row => row.data);
}

function saveDraft(d) {
  try { d == null ? localStorage.removeItem(DRAFT_KEY) : localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); }
  catch (e) { console.error('Draft save failed:', e); }
}
async function readDraft() {
  try { const raw = localStorage.getItem(DRAFT_KEY); return raw ? JSON.parse(raw) : null; }
  catch (e) { return null; }
}
function clearDraft() { localStorage.removeItem(DRAFT_KEY); }

function uid() {
  return 'r_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}

function newRecord() {
  return {
    id: uid(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    source: 'hq_manual', // this wizard is the only way HQ ever creates a record - field data always arrives via Upload instead
    location: { district: '', llg: '', village: '', ward: '', householdNo: '', dateCollected: todayStr(), contactPerson: '', mobile: '', postalAddress: '' },
    employment: { numFormallyEmployed: '', employedMembers: [], unemployedMembers: [], comments: '' },
    businessStatus: '', // 'formal' | 'informal' | 'none'
    business: {
      activities: { general: [], dpi: [], tourism: [], nrmd: [], fisheries: [], commTowerOwner: '', othersSpecify: '' },
      name: '', dateCommenced: '', owner: '', otherLocation: '',
      ipaRegistered: '', regForms: [], licenses: [], comment: '',
      loanAccess: '', loans: [], loanReasons: ''
    },
    development: {
      trainingAttended: '', trainingHistory: {}, specificTrainingRequired: '',
      trainingTypesRequired: [], assistanceRequired: [], assistanceOtherSpecify: '', comment: ''
    },
    economic: {
      casualsCount: '', casualsYears: '', permanentCount: '', permanentYears: '',
      casualWageK: '', permanentWageK: '',
      turnoverBracket: '', turnoverAmount: '', expensesBracket: '', expensesAmount: '',
      initialCapital: '', assetsValue: '', otherInvestments: '', otherInvestmentsSpecify: ''
    },
    cashCrops: { fixed: {}, others: [], comments: '' },
    informal: { entries: [], comments: '' }
  };
}
function todayStr() { return new Date().toISOString().slice(0, 10); }

/* ------------------------------- app state ------------------------------ */
let draft = null;
let editingExisting = false;
let stepIndex = 0;
let currentView = 'dashboard';
let currentDetailId = null; // tracks which record is open, so back/forward can restore it
let detailReturnView = 'records'; // which view "back" should return to - wherever openDetail was actually called from

// Real Android/iOS back-gesture support: every meaningful navigation change
// pushes a browser history entry describing exactly where the person is, so
// pressing back steps through the app's own navigation instead of closing
// it outright. Search-as-you-type and sort changes deliberately don't push -
// that would flood history with entries nobody wants to step back through.
let suppressNavPush = false;
function captureNavState() {
  return {
    view: currentView,
    drillLevel: recordsDrillLevel, drillDistrict: recordsDrillDistrict, drillLLG: recordsDrillLLG, drillWard: recordsDrillWard,
    flaggedCategory, flaggedLLG, flaggedWard, flaggedTitle,
    detailId: currentDetailId, detailReturnView,
    dqDrillLevel, dqDrillDistrict, dqDrillLLG, dqDrillWard,
  };
}
function pushNavState() {
  if (suppressNavPush) return;
  history.pushState(captureNavState(), '');
}
// Re-enters whatever the browser's back/forward already recorded, using the
// same entry-point functions the app normally navigates through - just with
// pushing suppressed, so restoring never creates a duplicate history entry.
async function restoreNavState(state) {
  // Can't usefully restore navigation behind the lock screen - the person
  // needs to sign back in first, and any cached data underneath is stale.
  if (document.body.classList.contains('locked')) return;

  // Only ask if there is genuinely still a draft to lose. A successful save
  // already clears it before leaving, and a stale wizard entry sitting
  // further back in history (from a past completed or cancelled survey)
  // has nothing left to discard either - both cases should leave silently.
  if (currentView === 'wizard') {
    const stillHasDraft = await readDraft();
    if (stillHasDraft && confirm('Discard this survey draft?')) clearDraft();
  }

  suppressNavPush = true;
  try {
    if (!state || !state.view) { switchView('dashboard'); return; }
    recordsDrillLevel = state.drillLevel || 'districts';
    recordsDrillDistrict = state.drillDistrict || null;
    recordsDrillLLG = state.drillLLG || null;
    recordsDrillWard = state.drillWard || null;
    flaggedCategory = state.flaggedCategory || null;
    flaggedLLG = state.flaggedLLG || null;
    flaggedWard = state.flaggedWard || null;
    flaggedTitle = state.flaggedTitle || null;
    detailReturnView = state.detailReturnView || 'records';
    dqDrillLevel = state.dqDrillLevel || 'districts';
    dqDrillDistrict = state.dqDrillDistrict || null;
    dqDrillLLG = state.dqDrillLLG || null;
    dqDrillWard = state.dqDrillWard || null;
    if (state.view === 'detail' && state.detailId) {
      await openDetail(state.detailId);
    } else {
      switchView(state.view);
    }
  } finally {
    suppressNavPush = false;
  }
}
window.addEventListener('popstate', (e) => { restoreNavState(e.state); });
let recordsCache = [];

/* -------------------------------- utils --------------------------------- */
function $(sel, root) { return (root || document).querySelector(sel); }
function $all(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
function esc(s) { return (s === undefined || s === null) ? '' : String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

const PREFERS_REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Background photo slideshow - free, keyless image API, no external
// dependency beyond a plain image URL. Two stacked layers crossfade;
// the next photo is preloaded before it's ever shown, so a slow
// connection never shows a half-loaded or blank frame mid-transition.
const BG_SLIDESHOW_QUERIES = [
  'volcano landscape', 'tropical rainforest', 'pacific ocean coastline',
  'coconut palm plantation', 'cocoa plantation', 'coral reef',
  'tropical island aerial', 'rainforest waterfall'
];
function startBackgroundSlideshow() {
  return; // UI v2: off - it downloaded a 1600x900 stock photo every few seconds on mobile data

  const layerA = document.getElementById('bg-layer-a');
  const layerB = document.getElementById('bg-layer-b');
  if (!layerA || !layerB) return;
  const bgUrl = (q) => `https://www.sourcesplash.com/i/random?q=${encodeURIComponent(q)}&w=1600&h=900`;

  let showingA = true;
  let queryIndex = Math.floor(Math.random() * BG_SLIDESHOW_QUERIES.length);
  layerA.style.backgroundImage = `url("${bgUrl(BG_SLIDESHOW_QUERIES[queryIndex])}")`;
  layerA.classList.add('show');

  if (PREFERS_REDUCED_MOTION) return; // one photo, no rotation

  function advance() {
    queryIndex = (queryIndex + 1) % BG_SLIDESHOW_QUERIES.length;
    const nextLayer = showingA ? layerB : layerA;
    const currentLayer = showingA ? layerA : layerB;
    const img = new Image();
    img.onload = () => {
      nextLayer.style.backgroundImage = `url("${img.src}")`;
      nextLayer.classList.add('show');
      currentLayer.classList.remove('show');
      showingA = !showingA;
    };
    img.onerror = () => { /* one skipped photo - not worth surfacing to the user */ };
    img.src = bgUrl(BG_SLIDESHOW_QUERIES[queryIndex]);
  }
  setInterval(advance, 28000);
}
startBackgroundSlideshow();

// Animates a number counting up to its final value - purely cosmetic, never
// delays the real value from being correct; if the element gets removed or
// re-rendered mid-animation, it simply stops (no error, no orphaned timer).
function animateCountUp(el, target, duration = 700) {
  if (!el) return;
  const value = Number(target) || 0;
  if (PREFERS_REDUCED_MOTION || value === 0) { el.textContent = fmtNum(value); return; }
  const start = performance.now();
  function tick(now) {
    if (!document.body.contains(el)) return; // element was re-rendered away - stop quietly
    const elapsed = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - elapsed, 3); // ease-out cubic
    el.textContent = fmtNum(Math.round(eased * value));
    if (elapsed < 1) requestAnimationFrame(tick);
    else el.textContent = fmtNum(value);
  }
  requestAnimationFrame(tick);
}

function skeletonRows(count = 4) {
  return Array.from({ length: count }).map(() => `
    <div class="skeleton-row">
      <div class="skeleton badge"></div>
      <div class="skeleton-lines">
        <div class="skeleton line-1"></div>
        <div class="skeleton line-2"></div>
      </div>
    </div>
  `).join('');
}
function skeletonStatGrid() {
  return `<div class="skeleton-stat-grid">${'<div class="skeleton"></div>'.repeat(4)}</div>`;
}
function skeletonChart() {
  return `<div class="skeleton skeleton-chart"></div>`;
}
// For content built as one large HTML string (like Summary) rather than
// individual element updates - render the number as a data attribute with
// "0" as the placeholder text, then call this once the HTML is in the DOM.
function activateCountUps(root) {
  $all('[data-countup]', root || document).forEach(el => {
    const target = Number(el.dataset.countup) || 0;
    animateCountUp(el, target);
  });
}
function getPath(obj, path) { return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj); }
function setPath(obj, path, value) {
  const parts = path.split('.');
  let o = obj;
  for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
  o[parts[parts.length - 1]] = value;
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._tm);
  toast._tm = setTimeout(() => t.classList.remove('show'), 2200);
}
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
// Upload timestamps are worth showing to the minute - unlike a collection
// date, the exact time a record arrived is genuinely useful when tracing
// which batch it came in with.
function fmtDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

/* ------------------------------ navigation ------------------------------- */
let autosaveInterval = null;
function startAutosaveInterval() {
  stopAutosaveInterval();
  autosaveInterval = setInterval(() => { if (draft) saveDraft(draft); }, 4000);
}
function stopAutosaveInterval() {
  if (autosaveInterval) { clearInterval(autosaveInterval); autosaveInterval = null; }
}

// Jumps from Dashboard directly into Records → Summary, optionally
// pre-scoped to a district (matching the scope selector Summary already
// has) and scrolled to a specific anchor once the render completes.
// Jumps from Dashboard straight into Records → the LLG list for one
// district, so a click leads directly to "which LLGs, which wards, how
// many" rather than the aggregate Summary view.
function goToDistrictLLGs(district) {
  recordsDrillLevel = 'llgs';
  recordsDrillDistrict = district;
  recordsDrillLLG = null;
  recordsDrillWard = null;
  const searchInput = $('#search-input');
  if (searchInput) searchInput.value = ''; // a leftover query would otherwise hijack this into flat search results
  $all('#records-mode-toggle .chip').forEach(b => b.classList.toggle('active', b.dataset.mode === 'list'));
  $('#records-list-mode').hidden = false;
  $('#records-summary-mode').hidden = true;
  $('#records-prices-mode').hidden = true;
  switchView('records');
}

// Jumps straight to a specific LLG's ward list, given both district and
// LLG - skips the intermediate LLG-list step entirely, since the Stale
// LLGs alert already knows exactly which LLG needs looking at.
function goToSpecificLLG(district, llg) {
  recordsDrillLevel = 'wards';
  recordsDrillDistrict = district;
  recordsDrillLLG = llg;
  recordsDrillWard = null;
  const searchInput = $('#search-input');
  if (searchInput) searchInput.value = '';
  $all('#records-mode-toggle .chip').forEach(b => b.classList.toggle('active', b.dataset.mode === 'list'));
  $('#records-list-mode').hidden = false;
  $('#records-summary-mode').hidden = true;
  $('#records-prices-mode').hidden = true;
  switchView('records');
}

async function goToSummary(opts = {}) {
  switchView('records');
  $all('#records-mode-toggle .chip').forEach(b => b.classList.toggle('active', b.dataset.mode === 'summary'));
  $('#records-list-mode').hidden = true;
  $('#records-summary-mode').hidden = false;
  $('#records-prices-mode').hidden = true;
  // Always set scope explicitly, one way or the other - the Dashboard's own
  // numbers are always province-wide, so a click from there must never land
  // on a stale district/LLG/ward left over from an earlier Summary visit.
  renderRecordsSummary._district = opts.district || null;
  renderRecordsSummary._llg = opts.llg || null;
  renderRecordsSummary._ward = null;
  await renderRecordsSummary();
  if (opts.scrollTo) {
    const el = document.getElementById(opts.scrollTo);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function switchView(view) {
  currentView = view;
  if (view !== 'wizard') stopAutosaveInterval();
  const twoPane = window.innerWidth >= 900 && view === 'detail';
  document.body.classList.toggle('two-pane', twoPane);
  ['dashboard', 'records', 'wizard', 'detail', 'transfer', 'dataquality', 'map', 'compose', 'snapshot'].forEach(v => {
    let shouldHide = (v !== view);
    if (twoPane && v === 'records') shouldHide = false; // keep the list visible alongside the detail panel
    $('#view-' + v).hidden = shouldHide;
  });
  $all('.bottomnav button').forEach(b => b.classList.remove('active'));
  const map = { dashboard: 'dashboard', records: 'records', detail: 'records', transfer: 'transfer' };
  const navBtn = $all('.bottomnav button').find(b => b.dataset.view === map[view]);
  if (navBtn) navBtn.classList.add('active');
  window.scrollTo(0, 0);
  if (view === 'dashboard') renderDashboard();
  if (view === 'records' || twoPane) renderRecordsList();
  if (view === 'transfer') renderTransfer();
  if (view === 'dataquality') renderDataQuality();
  if (view === 'map') renderProvinceMap();
  if (view === 'compose') renderComposeMessage();
  if (view === 'snapshot') renderSnapshot(); else stopSnapshotTimer();
  pushNavState();
}

$all('.bottomnav button').forEach(btn => {
  btn.addEventListener('click', () => {
    const v = btn.dataset.view;
    if (currentView === 'wizard') {
      if (!confirm('Leave this record? Your progress is autosaved — find it again from Records → "+ Add".')) return;
    }
    switchView(v);
  });
});
$('#btn-add-manual').addEventListener('click', startNewSurvey);

async function startNewSurvey() {
  const existingDraft = await readDraft();
  if (existingDraft && !editingExisting) {
    if (confirm('You have an unfinished survey saved on this device. Continue it? (Cancel starts a new blank survey)')) {
      draft = existingDraft;
      editingExisting = false;
      stepIndex = 0;
      switchView('wizard');
      renderWizard();
      startAutosaveInterval();
      return;
    } else {
      clearDraft();
    }
  }
  draft = newRecord();
  editingExisting = false;
  stepIndex = 0;
  switchView('wizard');
  renderWizard();
  startAutosaveInterval();
}

async function fetchRecordById(id) {
  const { data, error } = await sb.from('msme_records').select('data, created_at').eq('id', id).single();
  if (error) throw error;
  return { ...data.data, _uploadedAt: data.created_at };
}

async function editRecord(id) {
  let rec = recordsCache.find(r => r.id === id);
  if (!rec) {
    try { rec = await fetchRecordById(id); }
    catch (e) { console.error('Failed to load record for edit:', e); toast('Could not load record — check your connection'); return; }
  }
  draft = JSON.parse(JSON.stringify(rec));
  editingExisting = true;
  stepIndex = 0;
  switchView('wizard');
  renderWizard();
  startAutosaveInterval();
}

/* ------------------------------- dashboard -------------------------------- */
async function renderDashboard() {
  const dEl = $('#district-breakdown');
  const rEl = $('#recent-list');
  dEl.innerHTML = skeletonRows(4);
  rEl.innerHTML = skeletonRows(3);

  let stats;
  try {
    const { data, error } = await sb.rpc('get_dashboard_stats');
    if (error) throw error;
    stats = data;
  } catch (e) {
    console.error('Failed to load dashboard stats:', e);
    dEl.innerHTML = `<div class="review-line"><span class="k">Could not load — check your connection</span><span class="v"></span></div>
      <button class="btn btn-outline btn-full" style="margin-top:10px;" id="btn-retry-dashboard">Retry</button>`;
    const retryBtn = $('#btn-retry-dashboard');
    if (retryBtn) retryBtn.addEventListener('click', renderDashboard);
    return;
  }

  $('#record-count-pill').textContent = fmtNum(stats.total);
  animateCountUp($('#stat-total'), stats.total);
  animateCountUp($('#stat-week'), stats.this_week);
  animateCountUp($('#stat-formal'), stats.formal);
  animateCountUp($('#stat-informal'), stats.informal);

  // Formal/Informal jump straight to the matching composition section in
  // Summary. Total records and This week are deliberately left as plain
  // numbers for now - discussed and agreed those need their own decisions
  // first (records list vs. aggregate view, and whether "this week" becomes
  // a real time-scope alongside the existing geographic one).
  $('#stat-formal').closest('.stat-card').classList.add('clickable');
  $('#stat-formal').closest('.stat-card').onclick = () => goToSummary({ scrollTo: 'summary-status-anchor' });
  $('#stat-informal').closest('.stat-card').classList.add('clickable');
  $('#stat-informal').closest('.stat-card').onclick = () => goToSummary({ scrollTo: 'summary-status-anchor' });

  // Surfaces LLGs that have gone quiet BEFORE that becomes a real incident -
  // built directly out of the Central Gazelle situation, where nearly three
  // weeks of silence went unnoticed until the device itself was found
  // stranded.
  const staleCard = $('#stale-llgs-card');
  if (staleCard) {
    try {
      const { data: staleData, error: staleError } = await sb.rpc('get_stale_llgs', { p_days_threshold: 10 });
      if (staleError) throw staleError;
      const stale = staleData || [];
      if (stale.length === 0) {
        staleCard.hidden = true;
      } else {
        staleCard.hidden = false;
        staleCard.innerHTML = `
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">
            <span style="display:inline-flex; color:var(--accent-dark);">${svgIcon('clock')}</span>
            <strong style="font-size:14px;">${stale.length} LLG(s) haven't reported in a while</strong>
          </div>
          ${stale.slice(0, 6).map(s => `
            <div class="review-line clickable" data-district="${esc(s.district)}" data-llg="${esc(s.llg)}">
              <span class="k">${esc(s.llg)}</span>
              <span class="v" style="color:${s.never_reported ? 'var(--danger)' : 'var(--accent-dark)'};">${s.never_reported ? 'Never reported' : s.days_since_upload + ' days ago'}</span>
            </div>
          `).join('')}
          ${stale.length > 6 ? `<p style="font-size:11.5px; color:var(--text-muted); margin-top:6px;">+ ${stale.length - 6} more</p>` : ''}
        `;
        $all('.review-line.clickable[data-llg]', staleCard).forEach(el => {
          el.addEventListener('click', () => goToSpecificLLG(el.dataset.district, el.dataset.llg));
        });
      }
    } catch (e) {
      console.error('Failed to load stale LLGs:', e);
      staleCard.hidden = true; // fails silently - this is a helpful nudge, not core functionality, and shouldn't block the rest of Dashboard
    }
  }

  dEl.innerHTML = DISTRICTS.map(d => `
    <div class="review-line clickable" data-district="${esc(d)}"><span class="k">${districtDotHTML(d)}${esc(d)}</span><span class="v">${fmtNum((stats.by_district && stats.by_district[d]) || 0)} <span class="hh-of">of ${fmtNum(districtHouseholds(d))} · ${Math.round(((stats.by_district && stats.by_district[d]) || 0) / (districtHouseholds(d) || 1) * 100)}%</span></span></div>
  `).join('') + `<p class="hh-note">Records collected out of each district's total households.</p>`;
  $all('#district-breakdown .review-line').forEach(el => {
    el.addEventListener('click', () => goToDistrictLLGs(el.dataset.district));
  });

  const recent = stats.recent || [];
  if (recent.length === 0) {
    rEl.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('folder-open')}</div><p>No records yet.<br>They'll appear here once enumerators upload from the field.</p></div>`;
  } else {
    rEl.innerHTML = recent.map(recordItemHTML).join('');
    $all('#recent-list .record-item').forEach(el => el.addEventListener('click', () => openDetail(el.dataset.id)));
  }
}

// Records are always named District, LLG, Ward, Household — in that order —
// so they're easy to scan and locate regardless of business name (which may
// not exist for informal/no-business households).
function recordDisplayName(r) {
  const parts = [];
  if (r.location.district) parts.push(r.location.district);
  if (r.location.llg) parts.push(r.location.llg);
  if (r.location.ward) parts.push('Ward ' + r.location.ward);
  if (r.location.householdNo) parts.push('HH ' + r.location.householdNo);
  return parts.length ? parts.join(', ') : (r.business.name || 'Unnamed record');
}

function recordItemHTML(r) {
  const status = r.businessStatus || 'none';
  const initials = (r.location.village || r.location.district || '?').slice(0, 2).toUpperCase();
  const title = recordDisplayName(r);
  const sub = [r.location.village, r.business.name].filter(Boolean).join(' · ') || 'No further detail';
  const statusLabel = status === 'formal' ? 'Formal' : status === 'informal' ? 'Informal' : 'No business';
  const uploadedLine = r._uploadedAt
    ? `<strong>Uploaded:</strong> ${fmtDateTime(r._uploadedAt)}`
    : `<strong>Uploaded:</strong> —`;
  const hhBadge = r.location.householdNo
    ? `<div class="hh-badge">HH ${esc(r.location.householdNo)}</div>`
    : `<div class="hh-badge missing">No HH#</div>`;
  return `<div class="record-item" data-id="${r.id}">
    <div class="badge ${status}">${esc(initials)}</div>
    <div class="info">
      <strong>${districtDotHTML(r.location.district)}${esc(title)}</strong>
      <span>${esc(sub)}</span>
      <span class="record-dates"><strong>Collected:</strong> ${fmtDate(r.location.dateCollected)} &nbsp;&middot;&nbsp; ${uploadedLine}</span>
    </div>
    <div class="right-col">
      ${hhBadge}
      <div class="status-tag ${status}">${statusLabel}</div>
    </div>
  </div>`;
}

/* ------------------------------ records list ------------------------------ */
const RECORDS_PAGE_SIZE = 50;
let recordsDrillLevel = 'districts'; // 'districts' | 'llgs' | 'wards' | 'records'
let recordsDrillDistrict = null;
let recordsDrillLLG = null;
let recordsDrillWard = null;
// State for the Data Quality "click through to actual records" flow - a
// pseudo drill-level alongside the normal district/llg/ward hierarchy.
let flaggedCategory = null, flaggedLLG = null, flaggedWard = null, flaggedTitle = null;

async function renderFlaggedRecords() {
  const breadcrumbEl = $('#records-breadcrumb');
  if (breadcrumbEl) breadcrumbEl.innerHTML = `<button class="btn btn-outline btn-sm" id="btn-flagged-back">‹ Back to Data Quality</button> <strong style="margin-left:8px;">${esc(flaggedTitle || 'Flagged Records')}</strong>`;
  const backBtn = $('#btn-flagged-back');
  if (backBtn) backBtn.addEventListener('click', () => switchView('dataquality'));

  if (flaggedCategory === 'missing_business_status' && flaggedLLG) {
    return renderMissingStatusBatch();
  }

  const container = $('#records-list-container');
  container.innerHTML = skeletonRows(5);
  try {
    const { data, error } = await sb.rpc('get_flagged_records', { p_category: flaggedCategory, p_llg: flaggedLLG || null, p_ward: flaggedWard || null });
    if (error) throw error;
    const list = (data || []).map(row => ({ ...row.data, _uploadedAt: row.created_at }));
    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('circle-check', 'ok')}</div><p>No records currently match this — it may have already been corrected.</p></div>`;
    } else {
      container.innerHTML = list.map(recordItemHTML).join('');
      $all('.record-item', container).forEach(el => el.addEventListener('click', () => openDetail(el.dataset.id)));
    }
  } catch (e) {
    console.error('Failed to load flagged records:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-flagged">Retry</button></div>`;
    const retryBtn = $('#btn-retry-flagged');
    if (retryBtn) retryBtn.addEventListener('click', renderFlaggedRecords);
  }
}

// Missing Business Status is the one Data Quality category where the
// record's own existing data can genuinely indicate the right answer - not
// a guess, but what the survey wizard itself would have produced for that
// status (e.g. cash crop data present, nothing from any status-specific
// section = matches "no business" exactly). Records without a clear match
// stay individually reviewable, never swept into a batch action.
async function renderMissingStatusBatch() {
  const container = $('#records-list-container');
  container.innerHTML = skeletonRows(5);
  try {
    const { data, error } = await sb.rpc('get_missing_status_records_with_evidence', { p_llg: flaggedLLG, p_ward: flaggedWard || null });
    if (error) throw error;
    const records = data || [];
    if (records.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('circle-check', 'ok')}</div><p>No records currently match this — it may have already been corrected.</p></div>`;
      return;
    }
    const suggested = records.filter(r => r.suggested_status);
    const unclear = records.filter(r => !r.suggested_status);

    let html = '';
    if (suggested.length > 0) {
      html += `<div class="card" style="border:1.5px solid var(--primary); margin-bottom:16px;">
        <h4 style="margin:0 0 8px;">${suggested.length} record(s) look like genuine "No Business" households</h4>
        <p style="font-size:12.5px; color:var(--text-muted); margin-bottom:10px;">Every one of these has cash crop data (asked of every household regardless of status) but nothing at all from the formal or informal sections — exactly what the survey produces when "No business" is selected. Not a guess: this is what the record's own data already shows.</p>
        <button class="btn btn-outline btn-sm" id="btn-toggle-suggested-list">Show the list</button>
        <div id="suggested-list" hidden style="margin-top:10px; max-height:260px; overflow-y:auto; border-top:1px solid var(--border); padding-top:8px;">
          ${suggested.map(r => `<div class="review-line" style="font-size:12.5px;"><span class="k">${esc(r.ward)} · HH ${esc(r.household_no || '—')} · ${esc(r.village || '—')}</span><span class="v">${esc(r.date_collected || '—')}</span></div>`).join('')}
        </div>
        <button class="btn btn-primary btn-full" id="btn-apply-suggested" style="margin-top:12px;">Apply "No Business" to All ${suggested.length}</button>
      </div>`;
    }
    if (unclear.length > 0) {
      html += `<div class="card" style="margin-bottom:16px;">
        <h4 style="margin:0 0 8px;">${unclear.length} record(s) need individual review</h4>
        <p style="font-size:12.5px; color:var(--text-muted); margin-bottom:10px;">These don't have cash crop data either — genuinely incomplete rather than clearly "no business." Nothing here reliably indicates the right status, so each needs a real look rather than a batch guess.</p>
        ${unclear.map(r => `<div class="review-line clickable" data-id="${esc(r.id)}"><span class="k">${esc(r.ward)} · HH ${esc(r.household_no || '—')} · ${esc(r.village || '—')}</span><span class="v">${esc(r.date_collected || '—')}</span></div>`).join('')}
      </div>`;
    }
    container.innerHTML = html;

    const toggleBtn = $('#btn-toggle-suggested-list');
    const listEl = $('#suggested-list');
    if (toggleBtn && listEl) toggleBtn.addEventListener('click', () => {
      listEl.hidden = !listEl.hidden;
      toggleBtn.textContent = listEl.hidden ? 'Show the list' : 'Hide the list';
    });
    const applyBtn = $('#btn-apply-suggested');
    if (applyBtn) applyBtn.addEventListener('click', async () => {
      if (!confirm(`Set business status to "None" for all ${suggested.length} of these records? This can be undone afterward by editing any record individually, but not in bulk.`)) return;
      applyBtn.disabled = true;
      applyBtn.textContent = 'Applying…';
      try {
        const ids = suggested.map(r => r.id);
        const { data: updatedCount, error: applyError } = await sb.rpc('bulk_set_business_status', { record_ids: ids, new_status: 'none' });
        if (applyError) throw applyError;
        toast(`${updatedCount} record(s) updated`);
        renderMissingStatusBatch();
      } catch (e) {
        console.error('Bulk status update failed:', e);
        toast('Could not save — check your connection and try again');
        applyBtn.disabled = false;
        applyBtn.textContent = `Apply "No Business" to All ${suggested.length}`;
      }
    });
    $all('.review-line.clickable[data-id]', container).forEach(el => el.addEventListener('click', () => openDetail(el.dataset.id)));
  } catch (e) {
    console.error('Failed to load missing-status records with evidence:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-flagged">Retry</button></div>`;
    const retryBtn = $('#btn-retry-flagged');
    if (retryBtn) retryBtn.addEventListener('click', renderMissingStatusBatch);
  }
}

// Sets the flagged-records state, then switches into Records/List mode -
// mirrors goToDistrictLLGs' established pattern exactly, including clearing
// any leftover search text that would otherwise hijack the view.
function goToFlaggedRecords(category, llg, ward, title) {
  recordsDrillLevel = 'flagged';
  flaggedCategory = category;
  flaggedLLG = llg || null;
  flaggedWard = ward || null;
  flaggedTitle = title;
  const searchInput = $('#search-input');
  if (searchInput) searchInput.value = '';
  $all('#records-mode-toggle .chip').forEach(b => b.classList.toggle('active', b.dataset.mode === 'list'));
  $('#records-list-mode').hidden = false;
  $('#records-summary-mode').hidden = true;
  $('#records-prices-mode').hidden = true;
  switchView('records');
}

function drillInto(level, district, llg) {
  recordsDrillLevel = level;
  if (district !== undefined) recordsDrillDistrict = district;
  if (llg !== undefined) recordsDrillLLG = llg;
  renderRecordsList._page = 1;
  renderRecordsList._resetPage = false;
  renderRecordsList();
  pushNavState();
}

function renderBreadcrumb() {
  const el = $('#records-breadcrumb');
  if (!el) return;
  if (recordsDrillLevel === 'districts') { el.innerHTML = ''; return; }

  const backTarget = recordsDrillLevel === 'llgs' ? 'districts' : recordsDrillLevel === 'wards' ? 'llgs' : 'wards';
  const parts = [`<a data-nav="districts">Districts</a>`];
  if (recordsDrillDistrict) parts.push(`<span>›</span><a data-nav="llgs">${esc(recordsDrillDistrict)}</a>`);
  if (recordsDrillLLG) parts.push(`<span>›</span><a data-nav="wards">${esc(recordsDrillLLG)}</a>`);

  el.innerHTML = `
    <button class="btn btn-outline" id="btn-records-back" style="padding:7px 12px; font-size:12.5px; margin-bottom:8px;">‹ Back</button>
    <div class="records-breadcrumb">${parts.join(' ')}</div>
  `;
  $('#btn-records-back').addEventListener('click', () => {
    if (backTarget === 'districts') drillInto('districts', null, null);
    else if (backTarget === 'llgs') drillInto('llgs', recordsDrillDistrict, null);
    else if (backTarget === 'wards') drillInto('wards', recordsDrillDistrict, recordsDrillLLG);
  });
  $all('a[data-nav]', el).forEach(a => a.addEventListener('click', () => {
    const nav = a.dataset.nav;
    if (nav === 'districts') drillInto('districts', null, null);
    else if (nav === 'llgs') drillInto('llgs', recordsDrillDistrict, null);
    else if (nav === 'wards') drillInto('wards', recordsDrillDistrict, recordsDrillLLG);
  }));
}

function drillRowHTML(label, total, lastUploaded, colorDot, totalHouseholds) {
  const isRecent = lastUploaded && (Date.now() - new Date(lastUploaded).getTime()) < 48 * 60 * 60 * 1000;
  const dateLine = lastUploaded
    ? `<div class="drill-recent${isRecent ? '' : ' drill-older'}"><span class="dot"></span>Last uploaded: ${fmtDate(lastUploaded)}</div>`
    : `<div class="drill-recent drill-none">No uploads yet</div>`;
  return `<div class="record-item drill-row" data-value="${esc(label)}">
    <div class="info"><strong>${colorDot || ''}${esc(label)}</strong>${dateLine}${householdProgressHTML(total, totalHouseholds)}</div>
    <div class="stacked-total-badge">${total}</div>
    <div class="chev">›</div>
  </div>`;
}

async function renderRecordsList() {
  const q = ($('#search-input').value || '').trim();
  $('#records-breadcrumb').innerHTML = '';

  if (q) {
    await renderFlatSearch(q);
    return;
  }
  if (recordsDrillLevel === 'flagged') return renderFlaggedRecords();
  if (recordsDrillLevel === 'districts') return renderDistrictLevel();
  if (recordsDrillLevel === 'llgs') return renderLLGLevel();
  if (recordsDrillLevel === 'wards') return renderWardLevel();
  return renderRecordsAtWard();
}

async function renderDistrictLevel() {
  const container = $('#records-list-container');
  container.innerHTML = skeletonRows(5);
  try {
    const { data, error } = await sb.rpc('get_district_overview');
    if (error) throw error;
    const rows = data || [];
    container.innerHTML = rows.map(r => drillRowHTML(r.district, r.total, r.last_uploaded, districtDotHTML(r.district), districtHouseholds(r.district))).join('');
    $all('.drill-row', container).forEach(el => el.addEventListener('click', () => drillInto('llgs', el.dataset.value, null)));
  } catch (e) {
    console.error('Failed to load district overview:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-records">Retry</button></div>`;
    const retryBtn = $('#btn-retry-records');
    if (retryBtn) retryBtn.addEventListener('click', renderRecordsList);
  }
}

async function renderLLGLevel() {
  renderBreadcrumb();
  const container = $('#records-list-container');
  container.innerHTML = skeletonRows(5);
  try {
    const officialLLGs = LLG_BY_DISTRICT[recordsDrillDistrict] || [];
    const { data, error } = await sb.rpc('get_llg_overview', { p_district: recordsDrillDistrict, p_official_llgs: officialLLGs });
    if (error) throw error;
    const rows = data || [];
    container.innerHTML = rows.map(r => drillRowHTML(r.llg, r.total, r.last_uploaded, '', LLG_HOUSEHOLDS[r.llg])).join('');
    $all('.drill-row', container).forEach(el => el.addEventListener('click', () => drillInto('wards', recordsDrillDistrict, el.dataset.value)));
  } catch (e) {
    console.error('Failed to load LLG overview:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-records">Retry</button></div>`;
    const retryBtn = $('#btn-retry-records');
    if (retryBtn) retryBtn.addEventListener('click', renderRecordsList);
  }
}

async function renderWardLevel() {
  renderBreadcrumb();
  const container = $('#records-list-container');
  container.innerHTML = skeletonRows(5);
  try {
    const officialWards = WARDS_BY_LLG[recordsDrillLLG] || [];
    const { data, error } = await sb.rpc('get_ward_overview', { p_llg: recordsDrillLLG, p_official_wards: officialWards });
    if (error) throw error;
    const rows = data || [];
    container.innerHTML = rows.map(r => drillRowHTML(r.ward, r.total, r.last_uploaded)).join('');
    $all('.drill-row', container).forEach(el => el.addEventListener('click', () => {
      recordsDrillWard = el.dataset.value;
      drillInto('records', recordsDrillDistrict, recordsDrillLLG);
    }));
  } catch (e) {
    console.error('Failed to load ward overview:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-records">Retry</button></div>`;
    const retryBtn = $('#btn-retry-records');
    if (retryBtn) retryBtn.addEventListener('click', renderRecordsList);
  }
}

function getSortConfig() {
  const sel = $('#sort-select');
  const value = sel ? sel.value : 'uploaded_desc';
  switch (value) {
    case 'uploaded_asc': return { column: 'created_at', ascending: true };
    case 'collected_desc': return { column: 'date_collected', ascending: false };
    case 'collected_asc': return { column: 'date_collected', ascending: true };
    // household_no is free text ("11 Room 19" for multi-unit dwellings, etc.)
    // - sorting the raw column would order it alphabetically, not
    // numerically. household_no_sort_key extracts just the leading number
    // for a genuinely numeric sort without ever touching the original text.
    case 'household_asc': return { column: 'household_no_sort_key', ascending: true };
    case 'household_desc': return { column: 'household_no_sort_key', ascending: false };
    case 'uploaded_desc': default: return { column: 'created_at', ascending: false };
  }
}

async function renderRecordsAtWard() {
  renderBreadcrumb();
  if (renderRecordsList._resetPage !== false) renderRecordsList._page = 1;
  renderRecordsList._resetPage = true;
  const page = renderRecordsList._page || 1;

  const container = $('#records-list-container');
  container.innerHTML = skeletonRows(5);

  try {
    const sortConfig = getSortConfig();
    let query = sb.from('msme_records').select('data, created_at', { count: 'exact' }).is('deleted_at', null)
      .eq('district', recordsDrillDistrict).eq('llg', recordsDrillLLG).eq('ward', recordsDrillWard)
      .order(sortConfig.column, { ascending: sortConfig.ascending });
    query = query.range(0, page * RECORDS_PAGE_SIZE - 1);

    const { data, error, count } = await query;
    if (error) throw error;
    const list = (data || []).map(row => ({ ...row.data, _uploadedAt: row.created_at }));

    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('search')}</div><p>No records found.</p></div>`;
    } else {
      let html = list.map(recordItemHTML).join('');
      if (list.length < count) {
        html += `<button class="btn btn-outline btn-full" id="btn-load-more-records">Load more (${count - list.length} remaining)</button>`;
      }
      container.innerHTML = html;
      $all('.record-item', container).forEach(el => el.addEventListener('click', () => openDetail(el.dataset.id)));
      const loadMoreBtn = $('#btn-load-more-records');
      if (loadMoreBtn) loadMoreBtn.addEventListener('click', () => {
        renderRecordsList._page = page + 1;
        renderRecordsList._resetPage = false;
        renderRecordsList();
      });
    }
  } catch (e) {
    console.error('Failed to load records:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load records — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-records">Retry</button></div>`;
    const retryBtn = $('#btn-retry-records');
    if (retryBtn) retryBtn.addEventListener('click', () => { renderRecordsList._resetPage = false; renderRecordsList(); });
  }
}

async function renderFlatSearch(q) {
  if (renderRecordsList._resetPage !== false) renderRecordsList._page = 1;
  renderRecordsList._resetPage = true;
  const page = renderRecordsList._page || 1;

  const container = $('#records-list-container');
  container.innerHTML = skeletonRows(5);

  try {
    const term = `%${q}%`;
    const sortConfig = getSortConfig();
    let query = sb.from('msme_records').select('data, created_at', { count: 'exact' }).is('deleted_at', null)
      .or(`village.ilike.${term},household_no.ilike.${term},contact_person.ilike.${term},business_name.ilike.${term},ward.ilike.${term},llg.ilike.${term}`)
      .order(sortConfig.column, { ascending: sortConfig.ascending });
    query = query.range(0, page * RECORDS_PAGE_SIZE - 1);

    const { data, error, count } = await query;
    if (error) throw error;
    const list = (data || []).map(row => ({ ...row.data, _uploadedAt: row.created_at }));

    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('search')}</div><p>No matching records.</p></div>`;
    } else {
      let html = list.map(recordItemHTML).join('');
      if (list.length < count) {
        html += `<button class="btn btn-outline btn-full" id="btn-load-more-records">Load more (${count - list.length} remaining)</button>`;
      }
      container.innerHTML = html;
      $all('.record-item', container).forEach(el => el.addEventListener('click', () => openDetail(el.dataset.id)));
      const loadMoreBtn = $('#btn-load-more-records');
      if (loadMoreBtn) loadMoreBtn.addEventListener('click', () => {
        renderRecordsList._page = page + 1;
        renderRecordsList._resetPage = false;
        renderRecordsList();
      });
    }
  } catch (e) {
    console.error('Failed to load search results:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-records">Retry</button></div>`;
    const retryBtn = $('#btn-retry-records');
    if (retryBtn) retryBtn.addEventListener('click', () => { renderRecordsList._resetPage = false; renderRecordsList(); });
  }
}
let searchDebounceTimer = null;
$('#search-input').addEventListener('input', () => {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(renderRecordsList, 200);
});
$('#sort-select').addEventListener('change', () => {
  renderRecordsList();
});

/* ------------------------------ records summary (all roles) ------------------------------ */
$('#records-mode-toggle').style.display = 'flex';
$all('#records-mode-toggle .chip').forEach(btn => btn.addEventListener('click', () => {
  $all('#records-mode-toggle .chip').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const mode = btn.dataset.mode;
  $('#records-list-mode').hidden = (mode !== 'list');
  $('#records-summary-mode').hidden = (mode !== 'summary');
  $('#records-prices-mode').hidden = (mode !== 'prices');
  if (mode === 'summary') renderRecordsSummary();
  if (mode === 'prices') renderMarketPricesTab();
}));

function tallyEntries(tallyObj) {
  return Object.entries(tallyObj).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
}

function marketPricesCardHTML(marketPrices) {
  const commodities = ['Cocoa', 'Coconut/Copra', 'Coffee'];
  const cards = commodities.map(c => {
    const d = marketPrices[c];
    if (!d) {
      return `<div class="stat-card"><div class="num">—</div><div class="lbl">${esc(c)}<br><span style="font-weight:400; font-size:11px;">No observations yet</span></div></div>`;
    }
    return `<div class="stat-card">
      <div class="num">K${Number(d.avg_price).toFixed(2)}</div>
      <div class="lbl">${esc(c)} — avg/kg (last 30 days)<br>
        <span style="font-weight:400; font-size:11px;">${d.observation_count} observation(s) · latest K${Number(d.latest_price).toFixed(2)} at ${esc(d.latest_location)}, ${fmtDate(d.latest_date)}</span>
        ${c === 'Coffee' ? '<br><span style="font-weight:400; font-size:10.5px; color:var(--accent-dark);">\u26a0 National export unit value, not a direct farmgate observation</span>' : ''}
      </div>
    </div>`;
  }).join('');

  return `<div class="review-block card">
    <h4>Local Market Prices</h4>
    <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">Manually logged from actual market visits — averaged over the last 30 days per commodity.</p>
    <div class="stat-grid" style="margin-bottom:10px;">${cards}</div>
    <button class="btn btn-outline btn-full" id="btn-toggle-price-form">+ Log a Price Observation</button>
    <div id="price-observation-form" hidden style="margin-top:12px;">
      <div class="field"><label>Commodity</label>
        <select id="price-commodity-select">
          <option value="Cocoa">Cocoa</option>
          <option value="Coconut/Copra">Coconut/Copra</option>
          <option value="Coffee">Coffee</option>
          <option value="Balsa">Balsa</option>
        </select>
      </div>
      <div class="field-row">
        <div class="field"><label id="price-value-label">Price per kg (K)</label><input type="number" id="price-value-input" step="0.01" min="0.01" placeholder="e.g. 8.75"></div>
        <div class="field"><label>Date</label><input type="date" id="price-date-input" value="${todayStr()}"></div>
      </div>
      <div class="field"><label>Market / Location</label><input type="text" id="price-location-input" placeholder="e.g. Kokopo Market"></div>
      <div class="field"><label>Notes (optional)</label><textarea id="price-notes-input" placeholder="Buyer name, quality grade, anything worth noting"></textarea></div>
      <div class="lock-error" id="price-form-error"></div>
      <button class="btn btn-primary btn-full" id="btn-save-price-observation">Save Observation</button>
    </div>
  </div>`;
}

// PNG-specific smallholder yield averages, dry/processed weight per tree per
// year - cocoa as dry bean, coconut as copra, coffee as dry parchment
// (matching whichever processed stage local prices are actually quoted
// against, per discussion). These are provincial averages standing in for
// ENB specifically, not measured ENB data - genuinely useful for spotting
// relative potential between LLGs, not a precise per-farm prediction.
const CROP_YIELD_PER_TREE_KG = { 'Cocoa': 0.38, 'Coconut': 7.7, 'Coffee': 0.43 };
const CROP_TO_PRICE_COMMODITY = { 'Cocoa': 'Cocoa', 'Coconut': 'Coconut/Copra', 'Coffee': 'Coffee' };
// Balsa is fundamentally different from the three above: it's a one-time
// harvest volume (m3), not a repeating annual weight yield - a balsa tree
// is cut down to get the wood, it isn't picked from year after year like
// cocoa or coffee. 0.4 m3/tree is derived from real ENB plantation data
// (ACIAR Technical Report 73 / Jenkin et al. 2019): ~200 m3/ha conservative
// yield at a typical 5-year harvest, divided by the ~450-550 trees/ha that
// remain after standard thinning by that age (not the denser initial
// planting count). Assumes a mature, harvest-ready tree - this survey
// doesn't yet capture tree age, so a young, newly-planted stand would be
// valued as if it were ready to cut, which it isn't.
const BALSA_YIELD_M3_PER_TREE = 0.4;

function priceComparisonCardHTML(priceComparison, marketPrices, cashCrops) {
  const byCommodity = {};
  (priceComparison || []).forEach(p => { byCommodity[p.commodity] = p; });
  const commodities = ['Cocoa', 'Coconut/Copra', 'Coffee', 'Balsa'];
  const unitLabel = u => u === 'm3' ? 'm\u00b3' : 'kg';

  // Per-crop comparison cards - unit-aware now, since Balsa's card must read
  // "/m³" not "/kg", and its international reference is quoted per m³, not
  // per tonne.
  const rows = commodities.map(c => {
    const p = byCommodity[c] || {};
    const u = p.unit || (c === 'Balsa' ? 'm3' : 'kg');
    const hasBoth = p.local_price_pgk_unit != null && p.intl_price_pgk_unit != null;
    const ratioColor = !hasBoth ? 'var(--text-muted)' : (p.ratio_pct >= 90 ? 'var(--primary)' : p.ratio_pct >= 60 ? 'var(--accent-dark)' : 'var(--danger)');
    return `<div class="review-block" style="margin-bottom:14px; padding-bottom:12px; border-bottom:1px solid var(--border);">
      <h5 style="margin:0 0 8px; font-size:13.5px; font-weight:700; color:var(--primary-dark);">${esc(c)}</h5>
      <div class="stat-grid" style="grid-template-columns:repeat(3,1fr); gap:8px;">
        <div class="stat-card" style="padding:10px;"><div class="num" style="font-size:18px;">${p.local_price_pgk_unit != null ? 'K' + p.local_price_pgk_unit : '—'}</div><div class="lbl" style="font-size:10.5px;">Local /${unitLabel(u)}</div></div>
        <div class="stat-card" style="padding:10px;"><div class="num" style="font-size:18px;">${p.intl_price_pgk_unit != null ? 'K' + p.intl_price_pgk_unit : '—'}</div><div class="lbl" style="font-size:10.5px;">International /${unitLabel(u)} (converted)</div></div>
        <div class="stat-card" style="padding:10px; border-color:${ratioColor};"><div class="num" style="font-size:18px; color:${ratioColor};">${p.ratio_pct != null ? p.ratio_pct + '%' : '—'}</div><div class="lbl" style="font-size:10.5px;">Local as % of intl.</div></div>
      </div>
      ${p.intl_price_usd_unit != null ? `<p style="font-size:11px; color:var(--text-muted); margin:8px 0 0;">International: $${p.intl_price_usd_unit}/${u === 'm3' ? 'm\u00b3' : 'tonne'}${p.exchange_rate ? ` · converted at $1 = K${p.exchange_rate}${p.exchange_rate_date ? ' (' + fmtDate(p.exchange_rate_date) + ')' : ''}` : ' · no exchange rate on file yet'}</p>` : ''}
      ${c === 'Coffee' && p.local_price_pgk_unit != null ? `<p style="font-size:11px; color:var(--accent-dark); margin:6px 0 0;">\u26a0 Local figure is PNG's national export unit value (UN Comtrade), not a direct farmgate observation like the other crops \u2014 likely somewhat above what an individual farmer actually receives.</p>` : ''}
    </div>`;
  }).join('');

  // The table: for each crop, what the reported trees are actually worth at
  // local price versus at international price, for this exact scope.
  // Cocoa/Coconut/Coffee are real annual figures - the same trees produce
  // again next year. Balsa is fundamentally different - a one-time harvest
  // value, not a yearly one - so its row says "if harvested" explicitly,
  // right where it's read, not just in the caption above the table.
  const tableRows = commodities.map(c => {
    const p = byCommodity[c] || {};
    if (c === 'Balsa') {
      const treeCount = cashCrops && cashCrops['Balsa'] ? Number(cashCrops['Balsa'].trees) || 0 : 0;
      if (treeCount === 0) {
        return `<tr><td class="crop-name">Balsa</td><td class="num" colspan="4" style="color:var(--text-muted); font-style:italic;">No trees reported for this scope</td></tr>`;
      }
      const estM3 = treeCount * BALSA_YIELD_M3_PER_TREE;
      const localValue = p.local_price_pgk_unit != null ? estM3 * p.local_price_pgk_unit : null;
      const intlValue = p.intl_price_pgk_unit != null ? estM3 * p.intl_price_pgk_unit : null;
      const gap = (localValue != null && intlValue != null) ? intlValue - localValue : null;
      return `<tr>
        <td class="crop-name">Balsa <span style="font-weight:400; color:var(--text-muted); font-size:11px;">(if harvested now)</span></td>
        <td class="num">${estM3.toFixed(1)} m\u00b3</td>
        <td class="num">${localValue != null ? 'K' + Math.round(localValue).toLocaleString() : '—'}</td>
        <td class="num">${intlValue != null ? 'K' + Math.round(intlValue).toLocaleString() : '—'}</td>
        <td class="num ${gap != null && gap > 0 ? 'gap-positive' : ''}">${gap != null ? (gap > 0 ? '+' : '') + 'K' + Math.round(gap).toLocaleString() : '—'}</td>
      </tr>`;
    }
    const cropKey = Object.keys(CROP_TO_PRICE_COMMODITY).find(k => CROP_TO_PRICE_COMMODITY[k] === c);
    const treeCount = cropKey && cashCrops && cashCrops[cropKey] ? Number(cashCrops[cropKey].trees) || 0 : 0;
    const yieldPerTree = cropKey ? CROP_YIELD_PER_TREE_KG[cropKey] : null;
    if (treeCount === 0 || !yieldPerTree) {
      return `<tr><td class="crop-name">${esc(c)}</td><td class="num" colspan="4" style="color:var(--text-muted); font-style:italic;">No trees reported for this scope</td></tr>`;
    }
    const estKg = treeCount * yieldPerTree;
    const localValue = p.local_price_pgk_unit != null ? estKg * p.local_price_pgk_unit : null;
    const intlValue = p.intl_price_pgk_unit != null ? estKg * p.intl_price_pgk_unit : null;
    const gap = (localValue != null && intlValue != null) ? intlValue - localValue : null;
    return `<tr>
      <td class="crop-name">${esc(c)}</td>
      <td class="num">${Math.round(estKg).toLocaleString()} kg</td>
      <td class="num">${localValue != null ? 'K' + Math.round(localValue).toLocaleString() : '—'}</td>
      <td class="num">${intlValue != null ? 'K' + Math.round(intlValue).toLocaleString() : '—'}</td>
      <td class="num ${gap != null && gap > 0 ? 'gap-positive' : ''}">${gap != null ? (gap > 0 ? '+' : '') + 'K' + Math.round(gap).toLocaleString() : '—'}</td>
    </tr>`;
  }).join('');

  const anyTreesReported = commodities.some(c => {
    if (c === 'Balsa') return cashCrops && cashCrops['Balsa'] && Number(cashCrops['Balsa'].trees) > 0;
    const cropKey = Object.keys(CROP_TO_PRICE_COMMODITY).find(k => CROP_TO_PRICE_COMMODITY[k] === c);
    return cropKey && cashCrops && cashCrops[cropKey] && Number(cashCrops[cropKey].trees) > 0;
  });

  const valueTableHTML = anyTreesReported ? `<div style="margin-top:16px;">
    <h5 style="margin:0 0 4px; font-size:13.5px; font-weight:700; color:var(--primary-dark);">Estimated Value — Local vs. International</h5>
    <p style="font-size:11px; color:var(--text-muted); margin:0 0 8px;">Based on reported trees for this scope × a provincial smallholder average yield — a rough estimate, not measured ENB data. Cocoa/Coconut/Coffee figures are annual (the same trees produce again next year); Balsa is a one-time harvest value, since the tree is cut to get the wood. "Gap" is what the same production would be worth at international price instead of local.</p>
    <div class="value-table-wrap">
      <table class="value-table">
        <thead><tr><th>Crop</th><th class="num">Est. Production</th><th class="num">Local Value</th><th class="num">Intl. Value</th><th class="num">Gap</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
  </div>` : '';

  return `<div class="review-block card">
    <h4>Local vs. International Prices</h4>
    <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">International prices are entered manually for now — see the note below on connecting a live price feed. Converted to PGK per kg using the most recent exchange rate on file.</p>
    ${rows}
    ${valueTableHTML}
    <div style="display:flex; gap:8px; margin-top:16px;">
      <button class="btn btn-outline" style="flex:1;" id="btn-toggle-intl-form">+ Log International Price</button>
      <button class="btn btn-outline" style="flex:1;" id="btn-toggle-rate-form">Update Exchange Rate</button>
    </div>
    <div id="intl-price-form" hidden style="margin-top:12px;">
      <div class="field"><label>Commodity</label>
        <select id="intl-commodity-select">
          <option value="Cocoa">Cocoa</option>
          <option value="Coconut/Copra">Coconut/Copra</option>
          <option value="Coffee">Coffee</option>
          <option value="Balsa">Balsa</option>
        </select>
      </div>
      <div class="field-row">
        <div class="field"><label id="intl-value-label">Price (USD per tonne)</label><input type="number" id="intl-value-input" step="0.01" min="0.01" placeholder="e.g. 8000"></div>
        <div class="field"><label>Date</label><input type="date" id="intl-date-input" value="${todayStr()}"></div>
      </div>
      <div class="field"><label>Source (optional)</label><input type="text" id="intl-source-input" placeholder="e.g. ICE futures, trade press"></div>
      <div class="lock-error" id="intl-form-error"></div>
      <button class="btn btn-primary btn-full" id="btn-save-intl-price">Save International Price</button>
    </div>
    <div id="rate-form" hidden style="margin-top:12px;">
      <div class="field-row">
        <div class="field"><label>USD → PGK rate</label><input type="number" id="rate-value-input" step="0.0001" min="0.0001" placeholder="e.g. 3.75"></div>
        <div class="field"><label>Date</label><input type="date" id="rate-date-input" value="${todayStr()}"></div>
      </div>
      <div class="lock-error" id="rate-form-error"></div>
      <button class="btn btn-primary btn-full" id="btn-save-rate">Save Exchange Rate</button>
    </div>
  </div>`;
}

// Estimated annual turnover: recorded monthly amounts x 12 (server-side, get_summary_turnover).
// Brackets are not annualised - only exact amounts are used. Entries the server treats as
// entry errors (K1m+/month, or above the record's own bracket) are left out and counted.
function annualTurnoverHTML(t, areaWord) {
  if (!t) return '';
  const f = t.formal || {}, inf = t.informal || {};
  const total = (Number(f.annual_total) || 0) + (Number(inf.annual_total) || 0);
  const n = (Number(f.count) || 0) + (Number(inf.count) || 0);
  if (n === 0) {
    return `<div class="review-block card"><h4>E. Estimated Annual Turnover</h4><p style="font-size:14px; color:var(--text-muted);">No monthly turnover amounts recorded in this area yet.</p></div>`;
  }
  const k = v => 'K' + fmtNum(Math.round(Number(v) || 0));
  const areaBlock = areaWord && (t.by_area || []).length > 1 ? (() => {
    const max = Math.max(1, ...t.by_area.map(a => Number(a.annual) || 0));
    const rows = t.by_area.map(a => {
      const pct = Math.round((Number(a.annual) || 0) / max * 100);
      return `<div class="chart-row">
        <div class="chart-label">${esc(a.label)} <span style="color:var(--text-muted); font-size:12px;">(${fmtNum(a.count)})</span></div>
        <div class="chart-track"><div class="chart-fill" style="width:${pct}%"></div></div>
        <div class="chart-value">${esc(k(a.annual))}</div>
      </div>`;
    }).join('');
    return `<h4 style="margin-top:16px;">By ${esc(areaWord)}</h4>${rows}`;
  })() : '';
  return `<div class="review-block card">
    <h4>E. Estimated Annual Turnover</h4>
    <p style="font-size:13px; color:var(--text-muted); margin-bottom:10px;">Monthly turnover amounts recorded in the survey &times; 12. Only exact amounts are used; brackets can&rsquo;t be turned into a yearly figure. Figures are estimates.</p>
    <div class="stat-grid" style="grid-template-columns:repeat(2,1fr);">
      <div class="stat-card accent" style="grid-column:1 / -1;"><div class="num">${k(total)}</div><div class="lbl">Estimated annual turnover<br><span style="font-weight:400; font-size:12px;">from ${fmtNum(n)} business(es) with an amount</span></div></div>
      <div class="stat-card"><div class="num">${k(f.annual_total)}</div><div class="lbl">Formal businesses<br><span style="font-weight:400; font-size:12px;">${fmtNum(f.count)} with an amount &middot; typical ${f.annual_median != null ? k(f.annual_median) : '—'}/yr</span></div></div>
      <div class="stat-card"><div class="num">${k(inf.annual_total)}</div><div class="lbl">Informal activities<br><span style="font-weight:400; font-size:12px;">${fmtNum(inf.count)} with an amount &middot; typical ${inf.annual_median != null ? k(inf.annual_median) : '—'}/yr</span></div></div>
    </div>
    ${areaBlock}
    ${t.excluded ? `<p style="font-size:12.5px; color:var(--text-muted); margin-top:10px;">${fmtNum(t.excluded)} amount(s) left out as likely entry errors (K1,000,000+ a month, or above the bracket ticked on the same record). See Data Quality to correct them.</p>` : ''}
  </div>`;
}

// Survey progress against the Division's household totals, at the summary's scope.
function householdCoverageHTML(s, total, scopeDistrict, scopeLLG, scopeWard) {
  if (scopeWard) return ''; // no household totals at ward level yet
  const recs = row => (Number(row.formal) || 0) + (Number(row.informal) || 0) + (Number(row.none) || 0) + (Number(row.unknown) || 0);
  let headTotal, rows = [];
  if (scopeLLG) {
    headTotal = LLG_HOUSEHOLDS[scopeLLG] || 0;
  } else if (scopeDistrict) {
    headTotal = districtHouseholds(scopeDistrict);
    rows = (s.by_llg || []).map(r => [r.label, recs(r), LLG_HOUSEHOLDS[r.label] || 0]);
  } else {
    headTotal = provinceHouseholds();
    const byD = {}; (s.by_district || []).forEach(r => { byD[r.label] = recs(r); });
    rows = DISTRICTS.map(d => [d, byD[d] || 0, districtHouseholds(d)]);
  }
  if (!headTotal) return '';
  const rowsHTML = rows.map(([label, n, hh]) => `<div class="hh-row"><div class="hh-row-label">${esc(label)}</div>${householdProgressHTML(n, hh)}</div>`).join('');
  return `<div class="review-block card">
    <h4>Survey Progress — Households Reached</h4>
    <p style="font-size:13px; color:var(--text-muted); margin-bottom:10px;">Records collected against the total households in each area, as supplied by the Division.</p>
    ${householdProgressHTML(total, headTotal)}
    ${rowsHTML ? `<div class="hh-rows">${rowsHTML}</div>` : ''}
  </div>`;
}

function barBlockHTML(title, pairs, opts = {}) {
  const max = Math.max(1, ...pairs.map(([, v]) => Number(v) || 0));
  const rows = pairs.map(([label, value]) => {
    const pct = Math.round(((Number(value) || 0) / max) * 100);
    return `<div class="chart-row">
      <div class="chart-label">${esc(label)}</div>
      <div class="chart-track"><div class="chart-fill${opts.accent ? ' accent' : ''}" style="width:${pct}%"></div></div>
      <div class="chart-value">${esc(value)}</div>
    </div>`;
  }).join('');
  return `<div class="review-block card"><h4>${esc(title)}</h4>${rows}</div>`;
}

// Donut chart via CSS conic-gradient — no library needed, prints fine with
// the color-preservation rule already added to the print stylesheet.
function donutChartHTML(title, segments) {
  const total = segments.reduce((s, seg) => s + (Number(seg.value) || 0), 0) || 1;
  let cursor = 0;
  const stops = segments.map(seg => {
    const pct = (Number(seg.value) || 0) / total * 100;
    const start = cursor;
    cursor += pct;
    return `${seg.color} ${start}% ${cursor}%`;
  }).join(', ');
  const legend = segments.map(seg => {
    const pct = Math.round((Number(seg.value) || 0) / total * 100);
    return `<div class="donut-legend-row"><span class="donut-swatch" style="background:${seg.color}"></span>${esc(seg.label)} — ${fmtNum(seg.value)} (${pct}%)</div>`;
  }).join('');
  return `<div class="review-block card"><h4>${esc(title)}</h4>
    <div class="donut-wrap">
      <div class="donut" style="background:conic-gradient(${stops})"><div class="donut-hole"><div class="donut-total">${total}</div><div class="donut-total-label">Total</div></div></div>
      <div class="donut-legend">${legend}</div>
    </div>
  </div>`;
}

// 100%-stacked composition bar per row (e.g. per district) — shows the mix
// of formal/informal/none within each row rather than just a raw total.
function stackedBarBlockHTML(title, rowsData, colorKeyField, groupByField, subtitle) {
  let rows = '';
  let lastGroup = null;
  rowsData.forEach(d => {
    if (groupByField && d[groupByField] !== lastGroup) {
      lastGroup = d[groupByField];
      rows += `<div class="chart-group-header">${districtDotHTML(lastGroup)}${esc(lastGroup)}</div>`;
    }
    const unknown = d.unknown || 0;
    const total = d.formal + d.informal + d.none + unknown;
    const fPct = total ? Math.round(d.formal / total * 100) : 0;
    const iPct = total ? Math.round(d.informal / total * 100) : 0;
    const uPct = total ? Math.round(unknown / total * 100) : 0;
    const nPct = total ? Math.max(0, 100 - fPct - iPct - uPct) : 0;
    const colorKey = colorKeyField ? d[colorKeyField] : d.label;
    rows += `<div class="chart-row${groupByField ? ' chart-row-grouped' : ''}">
      <div class="chart-label">${groupByField ? '' : districtDotHTML(colorKey)}${esc(d.label)}</div>
      <div class="chart-track stacked-track">
        <div class="stacked-seg formal" style="width:${fPct}%"></div>
        <div class="stacked-seg informal" style="width:${iPct}%"></div>
        <div class="stacked-seg none" style="width:${nPct}%"></div>
        ${unknown ? `<div class="stacked-seg" style="width:${uPct}%; background:var(--border);"></div>` : ''}
      </div>
      <div class="stacked-total-badge">${total}</div>
    </div>`;
  });
  const legend = `<div class="stacked-legend">
    <span><i class="dot formal"></i>Formal</span>
    <span><i class="dot informal"></i>Informal</span>
    <span><i class="dot none"></i>No business</span>
    ${rowsData.some(d => d.unknown) ? `<span><i class="dot" style="background:var(--border);"></i>Status not recorded</span>` : ''}
  </div>`;
  const subtitleHTML = subtitle ? `<p style="font-size:12px; color:var(--text-muted); margin:-6px 0 12px;">${esc(subtitle)}</p>` : '';
  return `<div class="review-block card"><h4>${esc(title)}</h4>${subtitleHTML}${rows}${legend}</div>`;
}

// Buckets records into the last N calendar weeks by date collected, so the
// trend always shows a consistent recent window even if some weeks had zero.
function computeWeeklyTrend(records, weeksBack = 8) {
  const now = new Date();
  const todayDow = now.getDay();
  const buckets = [];
  for (let i = weeksBack - 1; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(now.getDate() - todayDow - (i * 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    buckets.push({ start: weekStart, end: weekEnd, count: 0, label: `${weekStart.getMonth() + 1}/${weekStart.getDate()}` });
  }
  records.forEach(r => {
    const raw = r.location && r.location.dateCollected;
    if (!raw) return;
    const d = new Date(raw);
    if (isNaN(d)) return;
    const bucket = buckets.find(b => d >= b.start && d < b.end);
    if (bucket) bucket.count++;
  });
  return buckets;
}

function trendChartHTML(title, buckets) {
  const max = Math.max(1, ...buckets.map(b => b.count));
  const w = 600, h = 150, pad = 26;
  const stepX = buckets.length > 1 ? (w - pad * 2) / (buckets.length - 1) : 0;
  const coords = buckets.map((b, i) => ({
    x: pad + i * stepX,
    y: h - pad - ((b.count / max) * (h - pad * 2)),
  }));
  const points = coords.map(c => `${c.x},${c.y}`).join(' ');
  const areaPoints = `${pad},${h - pad} ${points} ${w - pad},${h - pad}`;
  const dots = coords.map(c => `<circle cx="${c.x}" cy="${c.y}" r="3.5" style="fill:var(--primary)"></circle>`).join('');
  const labels = buckets.map((b, i) => `<text x="${coords[i].x}" y="${h - 6}" font-size="10" style="fill:var(--text-muted)" text-anchor="middle">${esc(b.label)}</text>`).join('');
  return `<div class="review-block card"><h4>${esc(title)}</h4>
    <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; display:block;">
      <polygon points="${areaPoints}" style="fill:var(--primary-glow)"></polygon>
      <polyline points="${points}" fill="none" style="stroke:var(--primary)" stroke-width="2.5"></polyline>
      ${dots}
      ${labels}
    </svg>
  </div>`;
}

async function renderRecordsSummary() {
  const container = $('#records-summary-mode');
  container.innerHTML = skeletonStatGrid() + skeletonChart() + skeletonRows(3);

  const scopeDistrict = renderRecordsSummary._district || null;
  const scopeLLG = renderRecordsSummary._llg || null;
  const scopeWard = renderRecordsSummary._ward || null;
  const scopeOfficialWards = scopeLLG ? (WARDS_BY_LLG[scopeLLG] || []) : null;

  // Four independent calls instead of one large one - each is individually
  // faster, and critically, a failure in one no longer takes the whole
  // screen down. Run together for speed; core is essential (everything
  // else is built around total/by_status/by_llg), the other three degrade
  // gracefully - a missing section shows an honest note, not a blank page.
  const [coreResult, businessResult, developmentResult, cropsResult, turnoverResult] = await Promise.allSettled([
    rpcWithRetry('get_summary_core', { p_district: scopeDistrict, p_llg: scopeLLG, p_ward: scopeWard, p_official_wards: scopeOfficialWards }),
    rpcWithRetry('get_summary_business', { p_district: scopeDistrict, p_llg: scopeLLG, p_ward: scopeWard }),
    rpcWithRetry('get_summary_development', { p_district: scopeDistrict, p_llg: scopeLLG, p_ward: scopeWard }),
    rpcWithRetry('get_summary_crops_trend', { weeks_back: 8, p_district: scopeDistrict, p_llg: scopeLLG, p_ward: scopeWard }),
    rpcWithRetry('get_summary_turnover', { p_district: scopeDistrict, p_llg: scopeLLG, p_ward: scopeWard }),
  ]);

  const coreOk = coreResult.status === 'fulfilled' && !coreResult.value.error;
  if (!coreOk) {
    console.error('Failed to load summary core:', coreResult.status === 'rejected' ? coreResult.reason : coreResult.value.error);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load summary after a few attempts — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-summary">Retry</button></div>`;
    const retryBtn = $('#btn-retry-summary');
    if (retryBtn) retryBtn.addEventListener('click', renderRecordsSummary);
    return;
  }

  const failedSections = [];
  const businessOk = businessResult.status === 'fulfilled' && !businessResult.value.error;
  const developmentOk = developmentResult.status === 'fulfilled' && !developmentResult.value.error;
  const cropsOk = cropsResult.status === 'fulfilled' && !cropsResult.value.error;
  if (!businessOk) { failedSections.push('Business & Employment'); console.error('Failed to load summary business section:', businessResult.status === 'rejected' ? businessResult.reason : businessResult.value.error); }
  if (!developmentOk) { failedSections.push('Development & Economic'); console.error('Failed to load summary development section:', developmentResult.status === 'rejected' ? developmentResult.reason : developmentResult.value.error); }
  const turnoverOk = turnoverResult.status === 'fulfilled' && !turnoverResult.value.error;
  if (!turnoverOk) { failedSections.push('Annual Turnover'); console.error('Failed to load summary turnover section:', turnoverResult.status === 'rejected' ? turnoverResult.reason : turnoverResult.value.error); }
  if (!cropsOk) { failedSections.push('Cash Crops & Trend'); console.error('Failed to load summary crops/trend section:', cropsResult.status === 'rejected' ? cropsResult.reason : cropsResult.value.error); }

  const s = {
    ...coreResult.value.data,
    ...(businessOk ? businessResult.value.data : {}),
    ...(developmentOk ? developmentResult.value.data : {}),
    ...(cropsOk ? cropsResult.value.data : {}),
  };

  const total = s.total || 0;
  if (total === 0) {
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('chart-column')}</div><p>No records yet.<br>The summary fills in once records are collected or imported.</p></div>`;
    return;
  }

  const byStatus = s.by_status || { formal: 0, informal: 0, none: 0, unknown: 0 };
  const byDistrictStatus = {};
  DISTRICTS.forEach(d => byDistrictStatus[d] = { formal: 0, informal: 0, none: 0, unknown: 0 });
  (s.by_district || []).forEach(row => { if (byDistrictStatus[row.label]) byDistrictStatus[row.label] = { formal: row.formal, informal: row.informal, none: row.none, unknown: row.unknown || 0 }; });

  const employment = s.employment || { total_formally_employed: 0, employed_listed: 0, unemployed_listed: 0 };
  const topActivities = (s.top_activities || []).map(a => [a.label, a.count]);
  const ipaLoans = s.ipa_loans || { ipa_yes: 0, ipa_no: 0, loan_yes: 0, loan_no: 0 };
  const training = s.training || { attended_yes: 0, attended_no: 0 };
  const trainingReqList = (s.training_required || []).map(a => [a.label, a.count]);
  const assistanceList = (s.assistance_required || []).map(a => [a.label, a.count]);
  const turnoverBracket = s.turnover_bracket || {};
  const expensesBracket = s.expenses_bracket || {};
  const cashCrops = s.cash_crops || {};
  const informalCount = s.informal_count || 0;

  const printHeader = `<div class="print-header"><div class="ph-row">
    <div class="ph-seal"><img src="logo.svg" alt="ENB logo"></div>
    <div>
      <div class="ph-sub-label" style="font-size:10px; color:var(--text-muted); letter-spacing:.04em; text-transform:uppercase;">East New Britain Provincial Administration</div>
      <div class="ph-title">Division of Commerce &amp; Industry — Economic &amp; MSME Survey Report</div>
      <div class="ph-sub-label" style="font-size:10px; color:var(--text-muted); letter-spacing:.04em; text-transform:uppercase;">Provincial HQ (PHQ)</div>
      <div class="ph-sub">Generated ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })} · ${total} record(s)</div>
    </div>
  </div></div>`;

  const scopeLabel = scopeWard ? `${scopeLLG} — ${scopeWard}` : scopeLLG ? scopeLLG : scopeDistrict ? scopeDistrict : 'the whole province';
  const scopeLLGList = scopeDistrict ? (LLG_BY_DISTRICT[scopeDistrict] || []) : [];
  const scopeWardList = scopeLLG ? (WARDS_BY_LLG[scopeLLG] || []) : [];

  const scopeSelectorHTML = `<div class="review-block card">
    <h4>View Summary For</h4>
    <div class="field-row">
      <div class="field"><label>District</label>
        <select id="summary-scope-district">
          <option value="">All Districts (province-wide)</option>
          ${DISTRICTS.map(d => `<option value="${esc(d)}" ${d === scopeDistrict ? 'selected' : ''}>${esc(d)}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>LLG</label>
        <select id="summary-scope-llg" ${scopeDistrict ? '' : 'disabled'}>
          <option value="">All LLGs${scopeDistrict ? ' in ' + esc(scopeDistrict) : ''}</option>
          ${scopeLLGList.map(l => `<option value="${esc(l)}" ${l === scopeLLG ? 'selected' : ''}>${esc(l)}</option>`).join('')}
        </select>
      </div>
    </div>
    ${scopeLLG ? `<div class="field"><label>Ward</label>
      <select id="summary-scope-ward">
        <option value="">All Wards in ${esc(scopeLLG)}</option>
        ${scopeWardList.map(w => `<option value="${esc(w)}" ${w === scopeWard ? 'selected' : ''}>${esc(w)}</option>`).join('')}
      </select>
    </div>` : ''}
  </div>`;

  let html = printHeader + scopeSelectorHTML + `<div class="warn-box">Summary for ${esc(scopeLabel)} — ${fmtNum(total)} record(s), computed live from the server, updates automatically.</div>`;
  if (failedSections.length > 0) {
    html += `<div class="warn-box" style="background:var(--accent-light); color:#8A4A05;">${svgIcon('triangle-alert')} Couldn't load: ${esc(failedSections.join(', '))}. The rest of the summary below is showing correctly — try refreshing to load the missing part(s).</div>`;
  }

  html += `<div class="stat-grid" id="summary-status-anchor">
    <div class="stat-card"><div class="num" data-countup="${total}">0</div><div class="lbl">Total surveyed</div></div>
    <div class="stat-card accent clickable" data-dir="formal" tabindex="0" role="button" title="Open the list of formal businesses"><div class="num" data-countup="${byStatus.formal}">0</div><div class="lbl">Formal business</div><div class="dir-hint no-print">View list ›</div></div>
    <div class="stat-card clickable" data-dir="informal" tabindex="0" role="button" title="Open the list of informal businesses"><div class="num" data-countup="${byStatus.informal}">0</div><div class="lbl">Informal sector</div><div class="dir-hint no-print">View list ›</div></div>
    <div class="stat-card"><div class="num" data-countup="${byStatus.none}">0</div><div class="lbl">No business</div></div>
    ${byStatus.unknown ? `<div class="stat-card"><div class="num" data-countup="${byStatus.unknown}">0</div><div class="lbl">Status not recorded</div></div>` : ''}
  </div>`;
  html += householdCoverageHTML(s, total, scopeDistrict, scopeLLG, scopeWard);
  html += donutChartHTML('Business Status Split', [
    { label: 'Formal', value: byStatus.formal, color: 'var(--primary)' },
    { label: 'Informal', value: byStatus.informal, color: 'var(--accent)' },
    { label: 'No business', value: byStatus.none, color: 'var(--chart-neutral)' },
    ...(byStatus.unknown ? [{ label: 'Status not recorded', value: byStatus.unknown, color: 'var(--border)' }] : []),
  ]);
  html += trendChartHTML('Surveys Collected — Last 8 Weeks', s.weekly_trend || []);

  if (scopeWard) {
    // Already at the finest level - the stat cards above already show this
    // ward's own totals, so a composition chart here would just repeat them.
  } else if (scopeLLG) {
    const byWardRows = s.by_ward || [];
    if (byWardRows.length) {
      html += stackedBarBlockHTML('By Ward (composition)', byWardRows.map(row => ({
        label: row.label, formal: row.formal, informal: row.informal, none: row.none, unknown: row.unknown || 0
      })));
    }
  } else if (scopeDistrict) {
    const byLLGRows = s.by_llg || [];
    if (byLLGRows.length) {
      html += stackedBarBlockHTML('By LLG (composition)', byLLGRows.map(row => ({
        label: row.label, district: row.district, formal: row.formal, informal: row.informal, none: row.none, unknown: row.unknown || 0
      })), 'district');
    }
  } else {
    html += stackedBarBlockHTML('By District (composition)', DISTRICTS.map(d => ({ label: d, ...byDistrictStatus[d] })));
    const byLLGRows = s.by_llg || [];
    const coverage = s.llg_coverage || { total_llgs: 23, reporting: 0 };
    if (byLLGRows.length) {
      html += stackedBarBlockHTML('By LLG (composition)', byLLGRows.map(row => ({
        label: row.label, district: row.district, formal: row.formal, informal: row.informal, none: row.none, unknown: row.unknown || 0
      })), 'district', 'district', `${coverage.reporting} of ${coverage.total_llgs} LLGs reporting`);
    }
  }
  html += barBlockHTML('B. Employment', [
    ['Total formally employed (reported)', employment.total_formally_employed],
    ['Employed members listed (Table 1)', employment.employed_listed],
    ['Unemployed qualified members listed (Table 2)', employment.unemployed_listed]
  ]);
  if (topActivities.length) html += barBlockHTML('C. Top Business Activities', topActivities);
  const otherActivities = (s.other_activities_specified || []).map(a => [a.label, a.count]);
  if (otherActivities.length) {
    html += `<div class="review-block card">
      <h4>C. "Others" Specified</h4>
      <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">Free-text entries from the "Others (specify)" field, grouped where the same activity was described in slightly different words.</p>
      ${otherActivities.map(([label, count]) => `<div class="review-line"><span class="k">${esc(label)}</span><span class="v">${count}</span></div>`).join('')}
    </div>`;
  }
  html += barBlockHTML('C. IPA Registration & Loans', [
    ['IPA registered — Yes', ipaLoans.ipa_yes], ['IPA registered — No', ipaLoans.ipa_no],
    ['Loan access — Yes', ipaLoans.loan_yes], ['Loan access — No', ipaLoans.loan_no]
  ]);
  html += barBlockHTML('D. Training & Development', [
    ['Training attended — Yes', training.attended_yes], ['Training attended — No', training.attended_no]
  ]);
  if (trainingReqList.length) html += barBlockHTML('Training Required (demand)', trainingReqList, { accent: true });
  if (assistanceList.length) html += barBlockHTML('Assistance Required (demand)', assistanceList, { accent: true });
  html += barBlockHTML('E. Monthly Turnover Bracket', TURNOVER_BRACKETS.map(([c, label]) => [label, turnoverBracket[c] || 0]));
  html += barBlockHTML('E. Monthly Expenses Bracket', EXPENSE_BRACKETS.map(([c, label]) => [label, expensesBracket[c] || 0]));
  const econ = s.economic_amounts || {};
  html += `<div class="review-block card">
    <h4>E. Actual Amounts Reported (K)</h4>
    <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">From the specific amount entered alongside each bracket selection — not every record includes one.</p>
    <div class="stat-grid" style="grid-template-columns:repeat(2,1fr);">
      <div class="stat-card"><div class="num">K${(econ.total_turnover || 0).toLocaleString()}</div><div class="lbl">Total turnover<br><span style="font-weight:400; font-size:10.5px;">${econ.turnover_count || 0} record(s) with an amount</span></div></div>
      <div class="stat-card"><div class="num">${econ.avg_turnover != null ? 'K' + econ.avg_turnover.toLocaleString() : '—'}</div><div class="lbl">Average turnover</div></div>
      <div class="stat-card"><div class="num">K${(econ.total_expenses || 0).toLocaleString()}</div><div class="lbl">Total expenses<br><span style="font-weight:400; font-size:10.5px;">${econ.expenses_count || 0} record(s) with an amount</span></div></div>
      <div class="stat-card"><div class="num">${econ.avg_expenses != null ? 'K' + econ.avg_expenses.toLocaleString() : '—'}</div><div class="lbl">Average expenses</div></div>
    </div>
  </div>`;
  html += annualTurnoverHTML(turnoverOk ? turnoverResult.value.data : null, scopeWard ? null : scopeLLG ? 'ward' : scopeDistrict ? 'LLG' : 'district');
  html += barBlockHTML('F. Cash Crop Totals (blocks)', FIXED_CROPS.map(c => [`${c} (${(cashCrops[c] && cashCrops[c].trees) || 0} trees)`, (cashCrops[c] && cashCrops[c].blocks) || 0]));
  const informalActivities = (s.informal_activities || []).map(a => [a.label, a.count]);
  if (informalActivities.length) html += barBlockHTML('G. Informal Sector — Activity Types', informalActivities);
  html += reviewBlockHTML('G. Informal Sector', [['Total informal activities recorded', informalCount]]);
  html += `<button class="btn btn-outline btn-full" id="btn-print-summary">Print / Save as PDF</button>`;

  container.innerHTML = html;
  activateCountUps(container);
  const printBtn = $('#btn-print-summary');
  if (printBtn) printBtn.addEventListener('click', () => window.print());
  container.querySelectorAll('[data-dir]').forEach((card) => {
    const open = () => openBusinessDirectory(card.dataset.dir, { district: scopeDistrict, llg: scopeLLG, ward: scopeWard });
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });

  const scopeDistrictSelect = $('#summary-scope-district');
  if (scopeDistrictSelect) scopeDistrictSelect.addEventListener('change', (e) => {
    renderRecordsSummary._district = e.target.value || null;
    renderRecordsSummary._llg = null; // narrowing the district invalidates any deeper selection
    renderRecordsSummary._ward = null;
    renderRecordsSummary();
  });
  const scopeLLGSelect = $('#summary-scope-llg');
  if (scopeLLGSelect) scopeLLGSelect.addEventListener('change', (e) => {
    renderRecordsSummary._llg = e.target.value || null;
    renderRecordsSummary._ward = null; // narrowing the LLG invalidates any deeper ward selection
    renderRecordsSummary();
  });
  const scopeWardSelect = $('#summary-scope-ward');
  if (scopeWardSelect) scopeWardSelect.addEventListener('change', (e) => {
    renderRecordsSummary._ward = e.target.value || null;
    renderRecordsSummary();
  });
}

/* ------------------------------ market prices tab ------------------------------ */
// Market prices live on their own tab so they load independently of the main
// summary: the summary no longer waits on price data, and the prices no longer
// wait on the heavier summary sections.
async function renderMarketPricesTab() {
  const container = $('#records-prices-mode');
  container.innerHTML = skeletonChart() + skeletonRows(3);

  // Shares the Summary tab's District/LLG/Ward selection, so switching
  // between the two tabs keeps the same area in view.
  const scopeDistrict = renderRecordsSummary._district || null;
  const scopeLLG = renderRecordsSummary._llg || null;
  const scopeWard = renderRecordsSummary._ward || null;

  const [marketResult, comparisonResult, cropsResult] = await Promise.allSettled([
    rpcWithRetry('get_market_price_summary', {}),
    rpcWithRetry('get_price_comparison', {}),
    // Crop totals only feed the "Estimated Value" table inside the comparison
    // card - if this call fails, the prices still show, just without that table.
    rpcWithRetry('get_summary_crops_trend', { weeks_back: 8, p_district: scopeDistrict, p_llg: scopeLLG, p_ward: scopeWard }),
  ]);

  const marketOk = marketResult.status === 'fulfilled' && !marketResult.value.error;
  const comparisonOk = comparisonResult.status === 'fulfilled' && !comparisonResult.value.error;
  const cropsOk = cropsResult.status === 'fulfilled' && !cropsResult.value.error;
  if (!marketOk) console.error('Failed to load market prices:', marketResult.status === 'rejected' ? marketResult.reason : marketResult.value.error);
  if (!comparisonOk) console.error('Failed to load price comparison:', comparisonResult.status === 'rejected' ? comparisonResult.reason : comparisonResult.value.error);
  if (!cropsOk) console.error('Failed to load crop totals for estimated values (non-fatal):', cropsResult.status === 'rejected' ? cropsResult.reason : cropsResult.value.error);

  if (!marketOk && !comparisonOk) {
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load market prices after a few attempts — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-prices">Retry</button></div>`;
    const retryBtn = $('#btn-retry-prices');
    if (retryBtn) retryBtn.addEventListener('click', renderMarketPricesTab);
    return;
  }

  const marketPrices = marketOk ? (marketResult.value.data || {}) : {};
  const priceComparison = comparisonOk ? (comparisonResult.value.data || []) : [];
  const cashCrops = cropsOk ? ((cropsResult.value.data || {}).cash_crops || {}) : {};

  const scopeLabel = scopeWard ? `${scopeLLG} — ${scopeWard}` : scopeLLG ? scopeLLG : scopeDistrict ? scopeDistrict : 'the whole province';
  const scopeLLGList = scopeDistrict ? (LLG_BY_DISTRICT[scopeDistrict] || []) : [];
  const scopeWardList = scopeLLG ? (WARDS_BY_LLG[scopeLLG] || []) : [];
  let html = `<div class="review-block card">
    <h4>View Estimated Values For</h4>
    <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">Prices are market observations, so they're the same for every area. The estimated values in the comparison below use the tree counts for the area you pick here.</p>
    <div class="field-row">
      <div class="field"><label>District</label>
        <select id="prices-scope-district">
          <option value="">All Districts (province-wide)</option>
          ${DISTRICTS.map(d => `<option value="${esc(d)}" ${d === scopeDistrict ? 'selected' : ''}>${esc(d)}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>LLG</label>
        <select id="prices-scope-llg" ${scopeDistrict ? '' : 'disabled'}>
          <option value="">All LLGs${scopeDistrict ? ' in ' + esc(scopeDistrict) : ''}</option>
          ${scopeLLGList.map(l => `<option value="${esc(l)}" ${l === scopeLLG ? 'selected' : ''}>${esc(l)}</option>`).join('')}
        </select>
      </div>
    </div>
    ${scopeLLG ? `<div class="field"><label>Ward</label>
      <select id="prices-scope-ward">
        <option value="">All Wards in ${esc(scopeLLG)}</option>
        ${scopeWardList.map(w => `<option value="${esc(w)}" ${w === scopeWard ? 'selected' : ''}>${esc(w)}</option>`).join('')}
      </select>
    </div>` : ''}
  </div>`;
  html += `<div class="warn-box">Estimated values for ${esc(scopeLabel)}. Prices are province-wide market observations.</div>`;
  if (!marketOk || !comparisonOk) {
    const missing = [!marketOk && 'Local Market Prices', !comparisonOk && 'Local vs. International Prices'].filter(Boolean).join(', ');
    html += `<div class="warn-box" style="background:var(--accent-light); color:#8A4A05;">${svgIcon('triangle-alert')} Couldn't load: ${esc(missing)}. The rest below is showing correctly — try refreshing to load the missing part.</div>`;
  }
  html += marketPricesCardHTML(marketPrices);
  html += priceComparisonCardHTML(priceComparison, marketPrices, cashCrops);

  container.innerHTML = html;
  bindMarketPriceForms();

  const pricesDistrictSelect = $('#prices-scope-district');
  if (pricesDistrictSelect) pricesDistrictSelect.addEventListener('change', (e) => {
    renderRecordsSummary._district = e.target.value || null;
    renderRecordsSummary._llg = null;
    renderRecordsSummary._ward = null;
    renderMarketPricesTab();
  });
  // Changing the area here updates the same shared selection the Summary tab
  // uses, then reloads just this tab.
  const pricesLLGSelect = $('#prices-scope-llg');
  if (pricesLLGSelect) pricesLLGSelect.addEventListener('change', (e) => {
    renderRecordsSummary._llg = e.target.value || null;
    renderRecordsSummary._ward = null;
    renderMarketPricesTab();
  });
  const pricesWardSelect = $('#prices-scope-ward');
  if (pricesWardSelect) pricesWardSelect.addEventListener('change', (e) => {
    renderRecordsSummary._ward = e.target.value || null;
    renderMarketPricesTab();
  });
}

function bindMarketPriceForms() {
  const toggleBtn = $('#btn-toggle-price-form');
  const formEl = $('#price-observation-form');
  if (toggleBtn && formEl) {
    toggleBtn.addEventListener('click', () => {
      formEl.hidden = !formEl.hidden;
      toggleBtn.textContent = formEl.hidden ? '+ Log a Price Observation' : 'Cancel';
    });
  }
  const priceCommoditySelect = $('#price-commodity-select');
  const priceValueLabel = $('#price-value-label');
  if (priceCommoditySelect && priceValueLabel) {
    priceCommoditySelect.addEventListener('change', () => {
      priceValueLabel.textContent = priceCommoditySelect.value === 'Balsa' ? 'Price per m\u00b3 (K)' : 'Price per kg (K)';
    });
  }
  const savePriceBtn = $('#btn-save-price-observation');
  if (savePriceBtn) savePriceBtn.addEventListener('click', async () => {
    const commodity = $('#price-commodity-select').value;
    const unit = commodity === 'Balsa' ? 'm3' : 'kg';
    const price = parseFloat($('#price-value-input').value);
    const date = $('#price-date-input').value;
    const location = $('#price-location-input').value.trim();
    const notes = $('#price-notes-input').value.trim();
    const errEl = $('#price-form-error');
    errEl.textContent = '';
    if (!price || price <= 0) { errEl.textContent = `Enter a valid price per ${unit === 'm3' ? 'cubic meter' : 'kg'}.`; return; }
    if (!location) { errEl.textContent = 'Enter the market or location.'; return; }
    if (!date) { errEl.textContent = 'Select a date.'; return; }
    savePriceBtn.disabled = true;
    savePriceBtn.textContent = 'Saving…';
    try {
      const { data: { user } } = await sb.auth.getUser();
      const { error } = await sb.from('market_prices').insert({
        commodity, price_per_unit: price, unit, recorded_date: date, market_location: location,
        notes: notes || null, recorded_by: user ? user.id : null
      });
      if (error) throw error;
      toast('Price observation saved');
      renderMarketPricesTab();
    } catch (e) {
      console.error('Failed to save price observation:', e);
      errEl.textContent = 'Could not save — check your connection and try again.';
      savePriceBtn.disabled = false;
      savePriceBtn.textContent = 'Save Observation';
    }
  });

  const toggleIntlBtn = $('#btn-toggle-intl-form');
  const intlFormEl = $('#intl-price-form');
  if (toggleIntlBtn && intlFormEl) {
    toggleIntlBtn.addEventListener('click', () => {
      intlFormEl.hidden = !intlFormEl.hidden;
      toggleIntlBtn.textContent = intlFormEl.hidden ? '+ Log International Price' : 'Cancel';
    });
  }
  const intlCommoditySelect = $('#intl-commodity-select');
  const intlValueLabel = $('#intl-value-label');
  if (intlCommoditySelect && intlValueLabel) {
    intlCommoditySelect.addEventListener('change', () => {
      intlValueLabel.textContent = intlCommoditySelect.value === 'Balsa' ? 'Price (USD per m\u00b3)' : 'Price (USD per tonne)';
    });
  }
  const saveIntlBtn = $('#btn-save-intl-price');
  if (saveIntlBtn) saveIntlBtn.addEventListener('click', async () => {
    const commodity = $('#intl-commodity-select').value;
    const unit = commodity === 'Balsa' ? 'm3' : 'tonne';
    const price = parseFloat($('#intl-value-input').value);
    const date = $('#intl-date-input').value;
    const source = $('#intl-source-input').value.trim();
    const errEl = $('#intl-form-error');
    errEl.textContent = '';
    if (!price || price <= 0) { errEl.textContent = `Enter a valid price per ${unit === 'm3' ? 'cubic meter' : 'tonne'}.`; return; }
    if (!date) { errEl.textContent = 'Select a date.'; return; }
    saveIntlBtn.disabled = true;
    saveIntlBtn.textContent = 'Saving…';
    try {
      const { data: { user } } = await sb.auth.getUser();
      const { error } = await sb.from('international_market_prices').insert({
        commodity, price_usd_per_unit: price, unit, recorded_date: date,
        source: source || null, price_type: 'manual', entered_by: user ? user.id : null
      });
      if (error) throw error;
      toast('International price saved');
      renderMarketPricesTab();
    } catch (e) {
      console.error('Failed to save international price:', e);
      errEl.textContent = 'Could not save — check your connection and try again.';
      saveIntlBtn.disabled = false;
      saveIntlBtn.textContent = 'Save International Price';
    }
  });

  const toggleRateBtn = $('#btn-toggle-rate-form');
  const rateFormEl = $('#rate-form');
  if (toggleRateBtn && rateFormEl) {
    toggleRateBtn.addEventListener('click', () => {
      rateFormEl.hidden = !rateFormEl.hidden;
      toggleRateBtn.textContent = rateFormEl.hidden ? 'Update Exchange Rate' : 'Cancel';
    });
  }
  const saveRateBtn = $('#btn-save-rate');
  if (saveRateBtn) saveRateBtn.addEventListener('click', async () => {
    const rate = parseFloat($('#rate-value-input').value);
    const date = $('#rate-date-input').value;
    const errEl = $('#rate-form-error');
    errEl.textContent = '';
    if (!rate || rate <= 0) { errEl.textContent = 'Enter a valid exchange rate.'; return; }
    if (!date) { errEl.textContent = 'Select a date.'; return; }
    saveRateBtn.disabled = true;
    saveRateBtn.textContent = 'Saving…';
    try {
      const { data: { user } } = await sb.auth.getUser();
      const { error } = await sb.from('exchange_rates').insert({
        usd_to_pgk: rate, recorded_date: date, entered_by: user ? user.id : null
      });
      if (error) throw error;
      toast('Exchange rate saved');
      renderMarketPricesTab();
    } catch (e) {
      console.error('Failed to save exchange rate:', e);
      errEl.textContent = 'Could not save — check your connection and try again.';
      saveRateBtn.disabled = false;
      saveRateBtn.textContent = 'Save Exchange Rate';
    }
  });
}

/* -------------------------------- detail view ------------------------------- */
// Human-readable label for the back button, matching wherever detailReturnView
// actually points - so someone opened from Data Quality sees "Back to Data
// Quality", not a generic "Back to records" that doesn't match what happens.
function detailReturnViewLabel(view) {
  const labels = { records: 'records', dataquality: 'Data Quality', dashboard: 'dashboard', map: 'map' };
  return labels[view] || 'records';
}

async function openDetail(id) {
  // Remember where "back" should return to - wherever the person actually
  // came from (records list, data quality, flagged records, etc.), not a
  // fixed destination. If we're already in detail (opening a different
  // record from within one), keep the original return view rather than
  // overwriting it with 'detail' itself.
  if (currentView !== 'detail') detailReturnView = currentView;
  currentDetailId = id;
  let r = recordsCache.find(x => x.id === id);
  if (!r) {
    try { r = await fetchRecordById(id); }
    catch (e) { console.error('Failed to load record:', e); toast('Could not load record — check your connection'); return; }
  }
  switchView('detail');
  const status = r.businessStatus || 'none';
  const statusLabel = status === 'formal' ? 'Formal business' : status === 'informal' ? 'Informal sector' : 'No business';

  let sections = '';
  sections += reviewBlockHTML('A. Location', [
    ['District', r.location.district ? districtDotHTML(r.location.district) + esc(r.location.district) : '—', { raw: true }],
    ['LLG', r.location.llg], ['Village', r.location.village], ['Ward', r.location.ward],
    ['Household No.', r.location.householdNo], ['Date collected', fmtDate(r.location.dateCollected)],
    ['Uploaded to PHQ', r._uploadedAt ? fmtDateTime(r._uploadedAt) : '—'],
    ['Contact person', r.location.contactPerson], ['Mobile', r.location.mobile], ['Postal address', r.location.postalAddress]
  ]);
  sections += reviewBlockHTML('B. Employment', [
    ['Formally employed members', r.employment.numFormallyEmployed],
    ['Business status', statusLabel]
  ], reviewSubList('Employed members', r.employment.employedMembers, fmtEmployed) + reviewSubList('Unemployed (qualified) members', r.employment.unemployedMembers, fmtUnemployed));
  if (status === 'formal') {
    sections += reviewBlockHTML('C. Business Background', [
      ['Business name', r.business.name], ['Date commenced', fmtDate(r.business.dateCommenced)],
      ['Owner', r.business.owner], ['IPA registered', r.business.ipaRegistered], ['Loan access', r.business.loanAccess]
    ], reviewSubList('Registration forms', r.business.regForms, fmtRegForm) + reviewSubList('Licenses', r.business.licenses, fmtLicense) + reviewSubList('Loans', r.business.loans, fmtLoan));
    sections += reviewBlockHTML('D. Development Assistance', [
      ['Training attended', r.development.trainingAttended],
      ['Assistance required', (r.development.assistanceRequired || []).join(', ') || '—']
    ], reviewSubList('Training history', Object.entries(r.development.trainingHistory || {}), ([t, f]) => `${t}${f ? ' — Facilitator: ' + f : ''}`));
    sections += reviewBlockHTML('E. Economic Output', [
      ['Casuals', r.economic.casualsCount], ['Permanent', r.economic.permanentCount],
      ['Turnover bracket', r.economic.turnoverBracket], ['Turnover amount (K)', r.economic.turnoverAmount],
      ['Expenses bracket', r.economic.expensesBracket], ['Expenses amount (K)', r.economic.expensesAmount],
      ['Initial capital (K)', r.economic.initialCapital], ['Assets value (K)', r.economic.assetsValue],
      ['Other investments (K)', r.economic.otherInvestments]
    ]);
  } else if (status === 'informal') {
    sections += reviewBlockHTML('C.8 Loan', [['Loan access', r.business.loanAccess]], reviewSubList('Loans', r.business.loans, fmtLoan));
  }
  // A record whose status ISN'T formal should never carry economic-section
  // data at all - if it does, it's leftover from before a status switch
  // (the bug this record surfaced). Surface it explicitly rather than
  // leaving it invisible and unfixable, since neither this view nor the
  // edit wizard normally render Section E outside the formal path.
  let hasLeftoverEconomic = false;
  if (status !== 'formal') {
    const e = r.economic || {};
    hasLeftoverEconomic = Object.values(e).some(v => v !== '' && v != null);
    if (hasLeftoverEconomic) {
      sections += `<div class="review-block" style="border:1.5px solid var(--danger); border-radius:8px; padding:12px; margin-bottom:16px; background:var(--danger-light);">
        <h4 style="color:var(--danger); border-bottom-color:var(--danger);">${svgIcon('triangle-alert')} Leftover Economic Data</h4>
        <p style="font-size:12.5px; margin-bottom:8px;">This record's status is "${esc(statusLabel)}", but it still carries Economic Output data from before — almost certainly left over from switching status after this section was filled in. It has no legitimate place on a ${esc(statusLabel.toLowerCase())} record.</p>
        ${[
          ['Turnover bracket', e.turnoverBracket], ['Turnover amount (K)', e.turnoverAmount],
          ['Expenses bracket', e.expensesBracket], ['Expenses amount (K)', e.expensesAmount],
          ['Initial capital (K)', e.initialCapital]
        ].map(([k, v]) => `<div class="review-line"><span class="k">${esc(k)}</span><span class="v">${esc(v === '' || v == null ? '—' : v)}</span></div>`).join('')}
        <button class="btn btn-danger btn-full" id="btn-clear-leftover-economic" style="margin-top:10px;">Clear This Leftover Data</button>
      </div>`;
    }
  }
  {
    const cropSummary = FIXED_CROPS.filter(c => r.cashCrops.fixed[c] && (r.cashCrops.fixed[c].blocks || r.cashCrops.fixed[c].trees))
      .map(c => `${c}: ${r.cashCrops.fixed[c].blocks || 0} blocks / ${r.cashCrops.fixed[c].trees || 0} trees`);
    sections += reviewBlockHTML('F. Cash Crops', [['Comments', r.cashCrops.comments || '—']],
      reviewSubList('Fixed crops recorded', cropSummary, x => x) + reviewSubList('Other crops', r.cashCrops.others, fmtOtherCrop));
  }
  if (status === 'informal') {
    sections += reviewBlockHTML('G. Informal Sector', [], reviewSubList('Entries', r.informal.entries, fmtInformal));
  }

  $('#detail-body').innerHTML = `
    <div class="card" style="display:flex; align-items:center; gap:12px;">
      <div class="badge ${status}" style="width:46px;height:46px;font-size:16px;">${esc((r.location.village || 'HH').slice(0,2).toUpperCase())}</div>
      <div style="flex:1;">
        <h3 style="margin-bottom:2px;">${esc(recordDisplayName(r))}</h3>
        <span style="font-size:12.5px; color:var(--text-muted);">${esc([r.location.village, r.business.name].filter(Boolean).join(' · '))} · Collected ${fmtDate(r.location.dateCollected)}</span>
      </div>
    </div>
    ${r.source === 'hq_manual' ? `<div class="warn-box" style="font-size:12px;">${svgIcon('pencil')} Entered manually via PHQ — not from a field paper form.</div>` : ''}
    <div class="card">
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary" id="btn-detail-edit" style="flex:1;">Edit</button>
        <button class="btn btn-outline" id="btn-detail-print">Print</button>
        <button class="btn btn-outline" id="btn-detail-export">Export</button>
        <button class="btn btn-outline" id="btn-detail-merge" title="This household was entered more than once - pick the other copy and merge them">Merge duplicate…</button>
        <button class="btn btn-danger" id="btn-detail-delete">Delete</button>
      </div>
    </div>
    ${sections}
    <button class="btn btn-outline btn-full" id="btn-detail-back">\u2190 Back to ${esc(detailReturnViewLabel(detailReturnView))}</button>
  `;
  $('#btn-detail-edit').onclick = () => editRecord(r.id);
  $('#btn-detail-back').onclick = () => switchView(detailReturnView);
  $('#btn-detail-delete').onclick = () => {
    if (confirm('Remove this record from view for everyone using HQ? It can be restored later from Transfer → Deleted Records.')) {
      recordsCache = recordsCache.filter(x => x.id !== r.id);
      deleteRecordRemote(r.id).catch(err => { console.error(err); toast('Could not delete — check your connection'); });
      toast('Record deleted — recoverable from Deleted Records');
      switchView('records');
    }
  };
  $('#btn-detail-merge').onclick = () => openMergePicker(r);
  $('#btn-detail-export').onclick = () => downloadFile(`msme-${recordDisplayName(r).replace(/[,\s]+/g,'-')}.json`, JSON.stringify(r, null, 2), 'application/json');
  $('#btn-detail-print').onclick = () => { window.print(); };
  const clearLeftoverBtn = $('#btn-clear-leftover-economic');
  if (clearLeftoverBtn) clearLeftoverBtn.onclick = async () => {
    if (!confirm('Clear this leftover Economic Output data? It has no legitimate place on a non-formal record and cannot be recovered once cleared.')) return;
    clearLeftoverBtn.disabled = true;
    clearLeftoverBtn.textContent = 'Clearing…';
    const updated = { ...r, economic: {
      casualsCount: '', casualsYears: '', permanentCount: '', permanentYears: '',
      casualWageK: '', permanentWageK: '',
      turnoverBracket: '', turnoverAmount: '', expensesBracket: '', expensesAmount: '',
      initialCapital: '', assetsValue: '', otherInvestments: '', otherInvestmentsSpecify: ''
    }, updatedAt: new Date().toISOString() };
    try {
      await upsertRecordRemote(updated);
      const idx = recordsCache.findIndex(x => x.id === r.id);
      if (idx >= 0) recordsCache[idx] = updated;
      toast('Leftover data cleared');
      openDetail(r.id);
    } catch (err) {
      console.error('Failed to clear leftover economic data:', err);
      toast('Could not save — check your connection and try again');
      clearLeftoverBtn.disabled = false;
      clearLeftoverBtn.textContent = 'Clear This Leftover Data';
    }
  };
}
function reviewBlockHTML(title, pairs, extraHtml) {
  return `<div class="review-block card"><h4>${esc(title)}</h4>${
    pairs.map(([k, v, opts]) => {
      const raw = opts && opts.raw;
      const displayV = (v === '' || v == null) ? '—' : v;
      return `<div class="review-line"><span class="k">${esc(k)}</span><span class="v">${raw ? displayV : esc(displayV)}</span></div>`;
    }).join('')
  }${extraHtml || ''}</div>`;
}
// Renders a labeled list of full entries (names + detail) under a review block —
// used so the on-screen views show the same real detail as the CSV/JSON export.
function reviewSubList(label, arr, fmt) {
  if (!arr || arr.length === 0) return '';
  return `<div style="margin-top:10px;">
    <div style="font-size:11px; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:.04em; margin-bottom:5px;">${esc(label)}</div>
    ${arr.map(item => `<div style="font-size:13px; padding:6px 0; border-bottom:1px dashed var(--border);">${esc(fmt(item))}</div>`).join('')}
  </div>`;
}
const fmtEmployed = m => `${m.name || 'Unnamed'} — ${[m.qualification, m.institution, m.yearGraduated && 'Grad. ' + m.yearGraduated, m.employer, m.grossPay && 'K' + m.grossPay + '/mo'].filter(Boolean).join(', ') || 'no further detail'}`;
const fmtUnemployed = m => `${m.name || 'Unnamed'} — ${[m.qualification, m.institution, m.yearGraduated && 'Grad. ' + m.yearGraduated, m.comments].filter(Boolean).join(', ') || 'no further detail'}`;
const fmtRegForm = f => `${f.form || 'Form'} — Reg#: ${f.regNo || '—'}, Date: ${f.dateReg || '—'}, Expiry: ${f.expiry || '—'}`;
const fmtLicense = l => `${l.type || 'License'} — Receipt: ${l.receiptNo || '—'}, Expiry: ${l.expiry || '—'}`;
const fmtLoan = l => `${l.institution || 'Lender'} — K${l.amount || '—'}, Date: ${l.date || '—'}, On schedule: ${l.onSchedule || '—'}`;
const fmtOtherCrop = c => `${c.name || 'Crop'} — ${c.blocks || 0} blocks, ${c.trees || 0} trees`;
const fmtInformal = e => `${e.ownerName || 'Owner'} — ${e.activityType || 'activity'} (Est. ${e.yearEstablished || '—'}, K${e.monthlyTurnover || '—'}/mo)`;

/* --------------------------------- wizard ---------------------------------- */
function renderWizard() {
  const steps = stepsForStatus(draft.businessStatus);
  if (stepIndex >= steps.length) stepIndex = steps.length - 1;
  const stepId = steps[stepIndex];

  $('#stepper').innerHTML = steps.map((id, i) => {
    const cls = i === stepIndex ? 'active' : (i < stepIndex ? 'done' : '');
    return `<div class="step-badge ${cls}" data-i="${i}">${STEP_DEFS[id].letter}</div>`;
  }).join('');
  $all('.step-badge', $('#stepper')).forEach(b => b.addEventListener('click', () => {
    stepIndex = parseInt(b.dataset.i, 10);
    renderWizard();
  }));

  const body = $('#wizard-body');
  body.innerHTML = `<div class="card"><h3>${STEP_DEFS[stepId].letter}. ${STEP_DEFS[stepId].title}</h3><div id="step-content" style="margin-top:12px;"></div>
    <div class="wizard-nav">
      ${stepIndex > 0 ? '<button class="btn btn-outline" id="btn-wiz-back">Back</button>' : '<button class="btn btn-outline" id="btn-wiz-cancel">Cancel</button>'}
      <button class="btn btn-primary" id="btn-wiz-next">${stepId === 'REVIEW' ? 'Save record' : 'Continue'}</button>
    </div>
  </div>`;

  const content = $('#step-content');
  const renderers = { A: renderStepA, B: renderStepB, C: renderStepC, D: renderStepD, E: renderStepE, F: renderStepF, G8: renderStepG8, G: renderStepG, REVIEW: renderStepReview };
  renderers[stepId](content);

  const backBtn = $('#btn-wiz-back');
  if (backBtn) backBtn.addEventListener('click', () => { stepIndex--; renderWizard(); });
  const cancelBtn = $('#btn-wiz-cancel');
  if (cancelBtn) cancelBtn.addEventListener('click', () => {
    history.back(); // triggers the same discard-confirmation restoreNavState already handles
  });
  $('#btn-wiz-next').addEventListener('click', () => {
    if (stepId === 'REVIEW') { saveDraftRecord(); return; }
    saveDraft(draft);
    const newSteps = stepsForStatus(draft.businessStatus);
    if (stepIndex < newSteps.length - 1) stepIndex++;
    renderWizard();
  });
}

function bindInputs(root) {
  $all('[data-bind]', root).forEach(el => {
    const path = el.dataset.bind;
    const val = getPath(draft, path);
    if (el.type === 'checkbox') el.checked = !!val;
    else el.value = val == null ? '' : val;
    const evt = (el.tagName === 'SELECT' || el.type === 'date') ? 'change' : 'input';
    el.addEventListener(evt, () => {
      setPath(draft, path, el.type === 'checkbox' ? el.checked : el.value);
    });
  });
}

function ynToggle(path, label, hint) {
  const val = getPath(draft, path);
  return `<div class="field">
    <label>${esc(label)}</label>
    <div class="yn-toggle" data-yn="${path}">
      <button type="button" class="sel-yes ${val === 'Yes' ? 'on' : ''}" data-v="Yes">Yes</button>
      <button type="button" class="sel-no ${val === 'No' ? 'on' : ''}" data-v="No">No</button>
    </div>
    ${hint ? `<div class="hint">${esc(hint)}</div>` : ''}
  </div>`;
}
function bindYN(root) {
  $all('[data-yn]', root).forEach(group => {
    const path = group.dataset.yn;
    $all('button', group).forEach(btn => btn.addEventListener('click', () => {
      setPath(draft, path, btn.dataset.v);
      $all('button', group).forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      if (group.dataset.rerender) renderWizard();
    }));
  });
}

/* ---- Step A: Location ---- */
function renderStepA(el) {
  el.innerHTML = `
    <div class="field">
      <label>District</label>
      <select data-bind="location.district" id="loc-district-select">
        <option value="">Select district…</option>
        ${DISTRICTS.map(d => `<option value="${d}">${d}</option>`).join('')}
      </select>
    </div>
    <div class="field-row">
      <div class="field"><label>LLG</label>
        <select data-bind="location.llg" id="loc-llg-select">
          ${llgOptionsHTML(draft.location.district, draft.location.llg)}
        </select>
      </div>
      <div class="field"><label>Ward</label>
        <select data-bind="location.ward" id="loc-ward-select">
          ${wardOptionsHTML(draft.location.llg, draft.location.ward)}
        </select>
      </div>
    </div>
    <div class="field"><label>Village</label><input type="text" data-bind="location.village"></div>
    <div class="field-row">
      <div class="field"><label>Household No.</label><input type="text" data-bind="location.householdNo"></div>
      <div class="field"><label>Date data collected</label><input type="date" data-bind="location.dateCollected"></div>
    </div>
    <div class="field"><label>Contact person & mobile number</label>
      <div class="field-row">
        <input type="text" placeholder="Name" data-bind="location.contactPerson">
        <input type="tel" placeholder="Mobile number" data-bind="location.mobile">
      </div>
    </div>
    <div class="field"><label>Postal address</label><textarea data-bind="location.postalAddress"></textarea></div>
  `;
  bindInputs(el);
  $('#loc-district-select').addEventListener('change', () => {
    draft.location.llg = ''; // old LLG almost certainly doesn't belong to the newly picked district
    draft.location.ward = '';
    $('#loc-llg-select').innerHTML = llgOptionsHTML(draft.location.district, draft.location.llg);
    $('#loc-ward-select').innerHTML = wardOptionsHTML(draft.location.llg, draft.location.ward);
  });
  $('#loc-llg-select').addEventListener('change', () => {
    draft.location.ward = ''; // old ward almost certainly doesn't belong to the newly picked LLG
    $('#loc-ward-select').innerHTML = wardOptionsHTML(draft.location.llg, draft.location.ward);
  });
}

/* ---- Step B: Employment & Education + business status ---- */
function renderStepB(el) {
  el.innerHTML = `
    <div class="field"><label>i. How many family members are formally employed currently?</label>
      <input type="number" min="0" data-bind="employment.numFormallyEmployed"></div>

    <div class="field"><label>ii. Employed family members <span class="opt">(Table 1)</span></label></div>
    <div id="employed-table"></div>

    <div class="field"><label>iii. Unemployed family members (18+, holding trade/tertiary qualification, not students) <span class="opt">(Table 2)</span></label></div>
    <div id="unemployed-table"></div>

    <div class="field"><label>Comments</label><textarea data-bind="employment.comments"></textarea></div>

    <div class="field">
      <label>iv. Does the household or family own or run a formal business?</label>
      <div class="status-choice">
        <button type="button" class="status-opt ${draft.businessStatus === 'formal' ? 'on' : ''}" data-status="formal">
          <div class="radio"></div><div><strong>Yes — formal business</strong><span>Continue to Sections C, D & E</span></div>
        </button>
        <button type="button" class="status-opt ${draft.businessStatus === 'informal' ? 'on' : ''}" data-status="informal">
          <div class="radio"></div><div><strong>Informal sector</strong><span>Continue to business loan question & Section G</span></div>
        </button>
        <button type="button" class="status-opt ${draft.businessStatus === 'none' ? 'on' : ''}" data-status="none">
          <div class="radio"></div><div><strong>No business</strong><span>Continue to Section F (Cash crops)</span></div>
        </button>
      </div>
    </div>
  `;
  bindInputs(el);
  renderRepeatTable($('#employed-table'), draft.employment.employedMembers,
    ['name', 'qualification', 'institution', 'yearGraduated', 'employer', 'grossPay'],
    ['Name', 'Highest qualification', 'Institution', 'Year graduated', 'Employer & location', 'Gross monthly pay (K)'],
    () => renderStepB(el));
  renderRepeatTable($('#unemployed-table'), draft.employment.unemployedMembers,
    ['name', 'qualification', 'institution', 'yearGraduated', 'comments'],
    ['Name', 'Highest qualification', 'Institution', 'Year graduated', 'Comments'],
    () => renderStepB(el));

  // Prevents exactly the bug that created an orphaned expenses figure on an
  // informal record: someone starts as formal, fills in Section E, then
  // switches to informal before saving. Section E stops being shown from
  // that point on, but the values were still sitting in the draft and got
  // saved anyway - invisible and uneditable afterward, since informal's own
  // wizard path and detail view never render that section at all.
  //
  // Only clears a section when it WAS visible under the old status and
  // ISN'T under the new one - a step that stays visible, or was never
  // reached, is never touched.
  function clearFieldsForStepsNoLongerShown(oldStatus, newStatus) {
    const oldSteps = new Set(stepsForStatus(oldStatus));
    const newSteps = new Set(stepsForStatus(newStatus));
    const removed = [...oldSteps].filter(s => !newSteps.has(s));

    if (removed.includes('E')) {
      draft.economic = {
        casualsCount: '', casualsYears: '', permanentCount: '', permanentYears: '',
        casualWageK: '', permanentWageK: '',
        turnoverBracket: '', turnoverAmount: '', expensesBracket: '', expensesAmount: '',
        initialCapital: '', assetsValue: '', otherInvestments: '', otherInvestmentsSpecify: ''
      };
    }
    if (removed.includes('D')) {
      draft.development = {
        trainingAttended: '', trainingHistory: {}, specificTrainingRequired: '',
        trainingTypesRequired: [], assistanceRequired: [], assistanceOtherSpecify: '', comment: ''
      };
    }
    if (removed.includes('C')) {
      // The formal-only fields go regardless. loanAccess/loans/loanReasons
      // only get cleared too if G8 (informal's own loan step) also isn't in
      // the new path - if it IS, those fields are still relevant there.
      draft.business.name = ''; draft.business.dateCommenced = ''; draft.business.owner = '';
      draft.business.otherLocation = ''; draft.business.ipaRegistered = '';
      draft.business.regForms = []; draft.business.licenses = []; draft.business.comment = '';
      if (!newSteps.has('G8')) {
        draft.business.loanAccess = ''; draft.business.loans = []; draft.business.loanReasons = '';
      }
    }
    if (removed.includes('G')) {
      draft.informal = { entries: [], comments: '' };
    }
  }

  $all('.status-opt', el).forEach(btn => btn.addEventListener('click', () => {
    const oldStatus = draft.businessStatus;
    const newStatus = btn.dataset.status;
    if (oldStatus && oldStatus !== newStatus) clearFieldsForStepsNoLongerShown(oldStatus, newStatus);
    draft.businessStatus = newStatus;
    renderStepB(el);
  }));
}

/* generic repeatable-row table builder */
function renderRepeatTable(container, arr, fields, labels, onChange) {
  container.innerHTML = arr.map((row, idx) => `
    <div class="repeat-row" data-idx="${idx}">
      <button type="button" class="rm-row" data-rm="${idx}" aria-label="Remove this row">${svgIcon('x')}</button>
      <div class="field-row">
        ${fields.map((f, i) => `<div class="field" style="margin-bottom:8px;"><label>${esc(labels[i])}</label><input type="text" data-f="${f}" value="${esc(row[f] || '')}"></div>`).join('')}
      </div>
    </div>
  `).join('') + `<button type="button" class="add-row-btn">+ Add entry</button>`;

  $all('.repeat-row', container).forEach(rowEl => {
    const idx = parseInt(rowEl.dataset.idx, 10);
    $all('input', rowEl).forEach(inp => inp.addEventListener('input', () => { arr[idx][inp.dataset.f] = inp.value; }));
  });
  $all('.rm-row', container).forEach(btn => btn.addEventListener('click', () => {
    arr.splice(parseInt(btn.dataset.rm, 10), 1);
    onChange();
  }));
  $('.add-row-btn', container).addEventListener('click', () => {
    const blank = {}; fields.forEach(f => blank[f] = '');
    arr.push(blank);
    onChange();
  });
}

/* ---- Step C: Business Background ---- */
function renderStepC(el) {
  el.innerHTML = `
    <div class="field"><label>1. Business activities undertaken</label></div>
    ${Object.entries(BUSINESS_ACTIVITIES).map(([key, group]) => `
      <div class="subgroup">
        <div class="sg-title">${esc(group.label)}</div>
        <div class="check-list">
          ${group.items.map(item => `
            <div class="check-item">
              <input type="checkbox" id="act-${key}-${item.replace(/\W+/g,'')}" data-act="${key}" data-item="${esc(item)}" ${draft.business.activities[key].includes(item) ? 'checked' : ''}>
              <label for="act-${key}-${item.replace(/\W+/g,'')}">${esc(item)}</label>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}
    <div class="field"><label>Communication Towers — specify owner <span class="opt">(if applicable)</span></label>
      <input type="text" data-bind="business.activities.commTowerOwner"></div>
    <div class="field"><label>Other activities — specify</label>
      <input type="text" data-bind="business.activities.othersSpecify"></div>

    <div class="field"><label>2. Name of business</label><input type="text" data-bind="business.name"></div>
    <div class="field-row">
      <div class="field"><label>3. Date business commenced</label><input type="date" data-bind="business.dateCommenced"></div>
      <div class="field"><label>4. Business owner</label>
        <select data-bind="business.owner"><option value="">Select…</option><option value="Citizen">Citizen</option><option value="Foreign">Foreign (refer IPA form)</option><option value="Joint venture">Joint venture</option></select>
      </div>
    </div>
    <div class="field"><label>5. Any other business location? If yes, where?</label><input type="text" data-bind="business.otherLocation"></div>

    ${ynToggle('business.ipaRegistered', '6. IPA Registration?', 'If yes, complete the registration table below')}
    <div id="regforms-table"></div>

    <div class="field"><label>7. Types of licenses held</label></div>
    <div id="licenses-table"></div>
    <div class="field"><label>Comment</label><textarea data-bind="business.comment"></textarea></div>

    ${ynToggle('business.loanAccess', '8. Are you able to access a business loan?')}
    <div id="loans-table"></div>
    <div class="field" id="loan-reasons-field" style="display:${draft.business.loanAccess === 'No' ? 'block' : 'none'}">
      <label>If no, state reasons why you are not able to access business loans</label>
      <textarea data-bind="business.loanReasons"></textarea>
    </div>
  `;
  bindInputs(el);
  bindYN(el);

  $all('[data-act]', el).forEach(cb => cb.addEventListener('change', () => {
    const key = cb.dataset.act, item = cb.dataset.item;
    const arr = draft.business.activities[key];
    const i = arr.indexOf(item);
    if (cb.checked && i === -1) arr.push(item);
    if (!cb.checked && i !== -1) arr.splice(i, 1);
  }));

  renderRepeatTable($('#regforms-table'), draft.business.regForms,
    ['form', 'dateReg', 'regNo', 'expiry'], ['Form (Company/Business Name/etc.)', 'Date registered', 'Registration No.', 'Expiry date'],
    () => renderStepC(el));
  renderRepeatTable($('#licenses-table'), draft.business.licenses,
    ['type', 'receiptNo', 'expiry'], ['License type', 'Receipt No.', 'Expiry date'],
    () => renderStepC(el));
  renderRepeatTable($('#loans-table'), draft.business.loans,
    ['institution', 'amount', 'date', 'onSchedule'], ['Bank / financial institution', 'Loan amount (K)', 'Date of loan', 'Repayment on schedule? (Yes/No)'],
    () => renderStepC(el));

  $all('[data-yn="business.loanAccess"] button', el).forEach(b => b.addEventListener('click', () => {
    $('#loan-reasons-field').style.display = draft.business.loanAccess === 'No' ? 'block' : 'none';
  }));
}

/* ---- Step D: Development Assistance ---- */
function renderStepD(el) {
  el.innerHTML = `
    ${ynToggle('development.trainingAttended', '1. Business training workshop attended?')}
    <div class="field"><label>Type of training attended (tick where appropriate, add facilitator)</label></div>
    <div class="check-list">
      ${TRAINING_HISTORY_TYPES.map(t => `
        <div class="check-item">
          <input type="checkbox" data-th="${esc(t)}" ${draft.development.trainingHistory[t] !== undefined ? 'checked' : ''}>
          <label>${esc(t)}</label>
          <input type="text" style="width:38%; padding:6px 8px; border:1px solid var(--border); border-radius:6px;" placeholder="Facilitator"
            value="${esc(draft.development.trainingHistory[t] || '')}" data-thf="${esc(t)}" ${draft.development.trainingHistory[t] === undefined ? 'disabled' : ''}>
        </div>
      `).join('')}
    </div>

    <div class="field"><label>2. Specify other specific trainings required</label><textarea data-bind="development.specificTrainingRequired"></textarea></div>
    <div class="field"><label>Type of training required (tick where appropriate)</label></div>
    <div class="check-list">
      ${TRAINING_REQUIRED_TYPES.map(t => `
        <div class="check-item"><input type="checkbox" data-tr="${esc(t)}" ${draft.development.trainingTypesRequired.includes(t) ? 'checked' : ''}><label>${esc(t)}</label></div>
      `).join('')}
    </div>

    <div class="field"><label>Type of assistance required (tick where appropriate)</label></div>
    <div class="check-list">
      ${ASSISTANCE_TYPES.map(t => `
        <div class="check-item"><input type="checkbox" data-as="${esc(t)}" ${draft.development.assistanceRequired.includes(t) ? 'checked' : ''}><label>${esc(t)}</label></div>
      `).join('')}
    </div>
    <div class="field"><label>Other assistance — specify</label><input type="text" data-bind="development.assistanceOtherSpecify"></div>
    <div class="field"><label>Comment</label><textarea data-bind="development.comment"></textarea></div>
  `;
  bindInputs(el);
  bindYN(el);
  $all('[data-th]', el).forEach(cb => cb.addEventListener('change', () => {
    const t = cb.dataset.th;
    const fInput = $(`[data-thf="${CSS.escape(t)}"]`, el);
    if (cb.checked) { draft.development.trainingHistory[t] = fInput.value || ''; fInput.disabled = false; }
    else { delete draft.development.trainingHistory[t]; fInput.disabled = true; }
  }));
  $all('[data-thf]', el).forEach(inp => inp.addEventListener('input', () => {
    draft.development.trainingHistory[inp.dataset.thf] = inp.value;
  }));
  $all('[data-tr]', el).forEach(cb => cb.addEventListener('change', () => toggleArrItem(draft.development.trainingTypesRequired, cb.dataset.tr, cb.checked)));
  $all('[data-as]', el).forEach(cb => cb.addEventListener('change', () => toggleArrItem(draft.development.assistanceRequired, cb.dataset.as, cb.checked)));
}
function toggleArrItem(arr, item, on) {
  const i = arr.indexOf(item);
  if (on && i === -1) arr.push(item);
  if (!on && i !== -1) arr.splice(i, 1);
}

/* ---- Step E: Economic Output ---- */
function renderStepE(el) {
  el.innerHTML = `
    <div class="field"><label>1(a). No. of casuals / years employed</label>
      <div class="field-row"><input type="number" placeholder="No. of casuals" data-bind="economic.casualsCount"><input type="text" placeholder="Years employed" data-bind="economic.casualsYears"></div>
    </div>
    <div class="field"><label>1(b). No. of permanent / years employed</label>
      <div class="field-row"><input type="number" placeholder="No. of permanent" data-bind="economic.permanentCount"><input type="text" placeholder="Years employed" data-bind="economic.permanentYears"></div>
    </div>
    <div class="field"><label>1(c). Employees' fortnightly wages (Kina)</label>
      <div class="field-row"><input type="number" placeholder="Casual K" data-bind="economic.casualWageK"><input type="number" placeholder="Permanent K" data-bind="economic.permanentWageK"></div>
    </div>

    <div class="field"><label>2.1 Monthly turnover</label>
      <div class="turnover-grid">
        ${TURNOVER_BRACKETS.map(([code, label]) => `
          <div class="turnover-opt ${draft.economic.turnoverBracket === code ? 'on' : ''}">
            <input type="radio" name="turnover" value="${code}" ${draft.economic.turnoverBracket === code ? 'checked' : ''} data-turnover-radio>
            <div class="to-label">${esc(label)}</div>
            <input type="number" placeholder="Amount K" data-bind="economic.turnoverAmount" ${draft.economic.turnoverBracket === code ? '' : 'style="visibility:hidden"'}>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="field"><label>2.2 Estimated monthly expenses</label>
      <div class="turnover-grid">
        ${EXPENSE_BRACKETS.map(([code, label]) => `
          <div class="turnover-opt ${draft.economic.expensesBracket === code ? 'on' : ''}">
            <input type="radio" name="expenses" value="${code}" ${draft.economic.expensesBracket === code ? 'checked' : ''} data-expenses-radio>
            <div class="to-label">${esc(label)}</div>
            <input type="number" placeholder="Amount K" data-bind="economic.expensesAmount" ${draft.economic.expensesBracket === code ? '' : 'style="visibility:hidden"'}>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="field-row">
      <div class="field"><label>2.3 Initial capital (K)</label><input type="number" data-bind="economic.initialCapital"></div>
      <div class="field"><label>2.4 Value of assets to date (K)</label><input type="number" data-bind="economic.assetsValue"></div>
    </div>
    <div class="field"><label>2.5 Other investments (K)</label><input type="number" data-bind="economic.otherInvestments"></div>
    <div class="field"><label>Specify</label><input type="text" data-bind="economic.otherInvestmentsSpecify"></div>
  `;
  bindInputs(el);
  $all('[data-turnover-radio]', el).forEach(r => r.addEventListener('change', () => { draft.economic.turnoverBracket = r.value; renderStepE(el); }));
  $all('[data-expenses-radio]', el).forEach(r => r.addEventListener('change', () => { draft.economic.expensesBracket = r.value; renderStepE(el); }));
}

/* ---- Step F: Cash Crops ---- */
function renderStepF(el) {
  el.innerHTML = `
    <div class="field"><label>Indicate cash crops held by the household</label></div>
    <div class="card" style="background:var(--surface-2); border:1px solid var(--border);">
      <div class="crop-row" style="font-weight:700; font-size:12px; color:var(--text-muted); text-transform:uppercase;">
        <div>Crop</div><div>No. of blocks</div><div>No. of trees</div>
      </div>
      ${FIXED_CROPS.map(c => `
        <div class="crop-row">
          <div class="crop-name">${esc(c)}</div>
          <input type="number" min="0" data-crop="${esc(c)}" data-f="blocks" value="${esc((draft.cashCrops.fixed[c]||{}).blocks || '')}">
          <input type="number" min="0" data-crop="${esc(c)}" data-f="trees" value="${esc((draft.cashCrops.fixed[c]||{}).trees || '')}">
        </div>
      `).join('')}
    </div>
    <div class="field" style="margin-top:12px;"><label>Other crops</label></div>
    <div id="other-crops-table"></div>
    <div class="field"><label>Comments</label><textarea data-bind="cashCrops.comments"></textarea></div>
  `;
  bindInputs(el);
  $all('[data-crop]', el).forEach(inp => inp.addEventListener('input', () => {
    const c = inp.dataset.crop, f = inp.dataset.f;
    if (!draft.cashCrops.fixed[c]) draft.cashCrops.fixed[c] = {};
    draft.cashCrops.fixed[c][f] = inp.value;
  }));
  renderRepeatTable($('#other-crops-table'), draft.cashCrops.others, ['name', 'blocks', 'trees'], ['Crop name', 'No. of blocks', 'No. of trees'], () => renderStepF(el));
}

/* ---- Step G8: business loan for informal ---- */
function renderStepG8(el) {
  el.innerHTML = `
    ${ynToggle('business.loanAccess', '8. Are you able to access a business loan?')}
    <div id="loans-table-g8"></div>
    <div class="field" id="loan-reasons-field-g8" style="display:${draft.business.loanAccess === 'No' ? 'block' : 'none'}">
      <label>If no, state reasons why</label>
      <textarea data-bind="business.loanReasons"></textarea>
    </div>
  `;
  bindInputs(el);
  bindYN(el);
  renderRepeatTable($('#loans-table-g8'), draft.business.loans, ['institution', 'amount', 'date', 'onSchedule'],
    ['Bank / financial institution', 'Loan amount (K)', 'Date of loan', 'Repayment on schedule? (Yes/No)'], () => renderStepG8(el));
  $all('[data-yn="business.loanAccess"] button', el).forEach(b => b.addEventListener('click', () => {
    $('#loan-reasons-field-g8').style.display = draft.business.loanAccess === 'No' ? 'block' : 'none';
  }));
}

/* ---- Step G: Informal sector ---- */
function renderStepG(el) {
  el.innerHTML = `
    <div class="field"><label>Informal business activity(ies) — Table 11</label></div>
    <div id="informal-table"></div>
    <div class="field"><label>Comments</label><textarea data-bind="informal.comments"></textarea></div>
  `;
  bindInputs(el);
  renderRepeatTable($('#informal-table'), draft.informal.entries, ['ownerName', 'activityType', 'yearEstablished', 'monthlyTurnover'],
    ['Name of owner', 'Type of business activity', 'Year established', 'Monthly turnover (K)'], () => renderStepG(el));
}

/* ---- Review ---- */
function renderStepReview(el) {
  const status = draft.businessStatus;
  let html = `<div class="warn-box">Review the details below, then tap <strong>Save record</strong>. It will be stored on this device and can be exported later from the Transfer tab.</div>`;
  html += reviewBlockHTML('A. Location', [
    ['District', draft.location.district], ['Village', draft.location.village], ['Ward', draft.location.ward],
    ['Household No.', draft.location.householdNo], ['Date collected', fmtDate(draft.location.dateCollected)],
    ['Contact', draft.location.contactPerson + (draft.location.mobile ? ' · ' + draft.location.mobile : '')]
  ]);
  html += reviewBlockHTML('B. Employment', [
    ['Formally employed', draft.employment.numFormallyEmployed],
    ['Business status', status === 'formal' ? 'Formal business' : status === 'informal' ? 'Informal sector' : 'No business']
  ], reviewSubList('Employed members', draft.employment.employedMembers, fmtEmployed) + reviewSubList('Unemployed (qualified) members', draft.employment.unemployedMembers, fmtUnemployed));
  if (status === 'formal') {
    html += reviewBlockHTML('C. Business Background', [
      ['Business name', draft.business.name], ['Owner', draft.business.owner],
      ['IPA registered', draft.business.ipaRegistered],
      ['Loan access', draft.business.loanAccess]
    ], reviewSubList('Registration forms', draft.business.regForms, fmtRegForm) + reviewSubList('Licenses', draft.business.licenses, fmtLicense) + reviewSubList('Loans', draft.business.loans, fmtLoan));
    html += reviewBlockHTML('D. Development', [
      ['Training attended', draft.development.trainingAttended],
      ['Assistance required', draft.development.assistanceRequired.join(', ') || '—']
    ], reviewSubList('Training history', Object.entries(draft.development.trainingHistory || {}), ([t, f]) => `${t}${f ? ' — Facilitator: ' + f : ''}`));
    html += reviewBlockHTML('E. Economic Output', [
      ['Turnover bracket', draft.economic.turnoverBracket || '—'], ['Expenses bracket', draft.economic.expensesBracket || '—'],
      ['Initial capital (K)', draft.economic.initialCapital || '—']
    ]);
  } else if (status === 'informal') {
    html += reviewBlockHTML('C.8 Loan', [['Loan access', draft.business.loanAccess || '—']], reviewSubList('Loans', draft.business.loans, fmtLoan));
  }
  {
    const cropSummary = FIXED_CROPS.filter(c => draft.cashCrops.fixed[c] && (draft.cashCrops.fixed[c].blocks || draft.cashCrops.fixed[c].trees))
      .map(c => `${c}: ${draft.cashCrops.fixed[c].blocks || 0} blocks / ${draft.cashCrops.fixed[c].trees || 0} trees`);
    html += reviewBlockHTML('F. Cash Crops', [['Comments', draft.cashCrops.comments || '—']],
      reviewSubList('Fixed crops recorded', cropSummary, x => x) + reviewSubList('Other crops', draft.cashCrops.others, fmtOtherCrop));
  }
  if (status === 'informal') {
    html += reviewBlockHTML('G. Informal Sector', [], reviewSubList('Entries', draft.informal.entries, fmtInformal));
  }
  el.innerHTML = html;
}

async function saveDraftRecord() {
  const missing = [];
  if (!draft.location.district) missing.push('District');
  if (!draft.location.llg) missing.push('LLG');
  if (!draft.location.village) missing.push('Village');
  if (!draft.location.householdNo) missing.push('Household No.');
  if (missing.length) {
    toast(`Missing required field(s) in Section A: ${missing.join(', ')}`);
    stepIndex = 0;
    renderWizard();
    return;
  }
  const dup = await checkDuplicateRemote(draft);
  if (dup) {
    const proceed = confirm(`A record for Household No. ${draft.location.householdNo} in ${draft.location.llg} (Ward ${draft.location.ward || '—'}) already exists — collected ${fmtDate(dup.date_collected)}. Save this as a separate entry anyway?`);
    if (!proceed) return;
  }
  draft.updatedAt = new Date().toISOString();
  try {
    await upsertRecordRemote(draft);
  } catch (err) {
    console.error('Save failed:', err);
    toast('Could not save — check your connection and try again');
    return;
  }
  clearDraft();
  stopAutosaveInterval();
  toast(editingExisting ? 'Record updated' : 'Record saved');
  // Editing an existing record should return to wherever it was opened
  // from (Data Quality, records list, etc.) - only a brand-new record
  // falls back to the dashboard, since there's no "came from" to return to.
  switchView(editingExisting ? detailReturnView : 'dashboard');
}

/* -------------------------------- transfer -------------------------------- */
async function renderTransfer() {
  $('#transfer-record-count').textContent = '…';
  $('#deleted-record-count').textContent = '…';
  try {
    const { count, error } = await sb.from('msme_records').select('id', { count: 'exact', head: true }).is('deleted_at', null);
    if (error) throw error;
    $('#transfer-record-count').textContent = count;
  } catch (e) {
    console.error('Failed to load record count:', e);
    $('#transfer-record-count').textContent = '—';
  }
  try {
    const { count, error } = await sb.from('msme_records').select('id', { count: 'exact', head: true }).not('deleted_at', 'is', null);
    if (error) throw error;
    $('#deleted-record-count').textContent = count;
  } catch (e) {
    console.error('Failed to load deleted record count:', e);
    $('#deleted-record-count').textContent = '—';
  }
  const { data: { user } } = await sb.auth.getUser();
  const emailEl = $('#account-email');
  if (emailEl) emailEl.textContent = user ? user.email : '—';
  renderDistrictAccountsList();
  renderLlgLoginsList();
  renderLlgDownloadRequests();
}

async function renderDistrictAccountsList() {
  const listEl = $('#district-accounts-list');
  if (!listEl) return;
  listEl.innerHTML = skeletonRows(2);
  try {
    const { data, error } = await sb.rpc('list_district_accounts');
    if (error) throw error;
    const accounts = data || [];
    if (accounts.length === 0) {
      listEl.innerHTML = `<p style="font-size:13px; color:var(--text-muted);">No District accounts linked yet.</p>`;
      return;
    }
    listEl.innerHTML = accounts.map(a => `
      <div class="review-line">
        <span class="k">${esc(a.email)}<br><span style="font-size:11px; color:var(--text-muted);">${esc(a.district)}</span></span>
        <span class="v"><button class="btn btn-outline btn-sm" data-unlink-id="${esc(a.user_id)}" data-unlink-email="${esc(a.email)}">Unlink</button></span>
      </div>
    `).join('');
    $all('[data-unlink-id]', listEl).forEach(btn => btn.addEventListener('click', async () => {
      if (!confirm(`Remove District access for ${btn.dataset.unlinkEmail}? Their login stays active, but they'll no longer be able to sign into the District app.`)) return;
      btn.disabled = true;
      try {
        const { error: unlinkError } = await sb.rpc('unlink_district_account', { p_user_id: btn.dataset.unlinkId });
        if (unlinkError) throw unlinkError;
        toast('Access removed');
        renderDistrictAccountsList();
      } catch (e) {
        console.error('Failed to unlink account:', e);
        toast('Could not remove access — check your connection');
        btn.disabled = false;
      }
    }));
  } catch (e) {
    console.error('Failed to load district accounts:', e);
    listEl.innerHTML = `<p style="font-size:13px; color:var(--danger);">Could not load — check your connection.</p>`;
  }
}
$('#btn-link-account').addEventListener('click', async () => {
  const email = $('#link-account-email').value.trim();
  const district = $('#link-account-district').value;
  const errEl = $('#link-account-error');
  errEl.textContent = '';
  if (!email) { errEl.textContent = 'Enter the account\u2019s email.'; return; }
  if (!district) { errEl.textContent = 'Select a district.'; return; }
  const btn = $('#btn-link-account');
  btn.disabled = true;
  btn.textContent = 'Linking…';
  try {
    const { error } = await sb.rpc('link_district_account', { p_email: email, p_district: district });
    if (error) throw error;
    toast(`${email} linked to ${district}`);
    $('#link-account-email').value = '';
    $('#link-account-district').value = '';
    renderDistrictAccountsList();
  } catch (e) {
    console.error('Failed to link account:', e);
    errEl.textContent = (e && e.message) ? e.message : 'Could not link — check your connection and try again.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Link Account';
  }
});

/* ------------------------------ LLG logins ------------------------------
   One sign-in per LLG. Created, reset and disabled through the
   manage-llg-login server function, which only HQ staff can use. Codes
   are returned once and never stored here. */
function llgLoginWhen(ts) {
  if (!ts) return 'never';
  try { return new Date(ts).toLocaleString('en-AU', { timeZone: 'Pacific/Port_Moresby', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ts; }
}
function showLlgCode(llg, code) {
  const dlg = $('#llg-code-dlg');
  $('#llg-code-llg').textContent = llg;
  $('#llg-code-value').textContent = code;
  dlg.hidden = false;
  const close = () => { $('#llg-code-value').textContent = ''; dlg.hidden = true; };
  $('#llg-code-close').onclick = close;
  $('#llg-code-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(code); toast('Code copied'); } catch (e) { toast('Copy not available — write it down'); }
  };
}
async function manageLlgLogin(action, llg) {
  const { data, error } = await sb.functions.invoke('manage-llg-login', { body: { action, llg } });
  if (error) {
    let msg = error.message || 'Request failed';
    try { const body = await error.context.json(); if (body && body.error) msg = body.error; } catch (e) {}
    throw new Error(msg);
  }
  return data;
}
async function renderLlgLoginsList() {
  const listEl = $('#llg-logins-list');
  if (!listEl) return;
  listEl.innerHTML = skeletonRows(3);
  let rows;
  try {
    const { data, error } = await sb.rpc('list_llg_logins');
    if (error) throw error;
    rows = data || [];
  } catch (e) {
    console.error('Failed to load LLG logins:', e);
    listEl.innerHTML = `<p style="font-size:13px; color:var(--danger);">Could not load — check your connection.</p>`;
    return;
  }
  const byLlg = {};
  rows.forEach(r => { byLlg[r.llg] = r; });
  const made = rows.length;
  let html = `<p class="hint" style="margin-bottom:8px;">${made} of 23 LLGs have a login.</p>`;
  Object.keys(LLG_BY_DISTRICT).forEach(d => {
    html += `<div style="font-weight:700; font-size:12px; text-transform:uppercase; letter-spacing:.05em; color:var(--text-muted); margin:12px 0 4px;">${esc(d)}</div>`;
    LLG_BY_DISTRICT[d].forEach(llg => {
      const r = byLlg[llg];
      let status, buttons;
      if (!r) {
        status = '<span class="llg-status">No login yet</span>';
        buttons = `<button class="btn btn-primary btn-sm" data-llg-act="create" data-llg="${esc(llg)}">Create</button>`;
      } else if (r.disabled) {
        status = '<span class="llg-status off">Disabled</span>';
        buttons = `<button class="btn btn-outline btn-sm" data-llg-act="enable" data-llg="${esc(llg)}">Enable</button>`;
      } else {
        status = `<span class="llg-status">Last signed in: ${esc(llgLoginWhen(r.last_sign_in))}</span>`;
        buttons = `<button class="btn btn-outline btn-sm" data-llg-act="reset" data-llg="${esc(llg)}">Reset code</button>` +
                  `<button class="btn btn-outline btn-sm" data-llg-act="disable" data-llg="${esc(llg)}">Disable</button>`;
      }
      html += `<div class="review-line llg-login-row"><span class="k">${esc(llg)}<br>${status}</span><span class="v">${buttons}</span></div>`;
    });
  });
  listEl.innerHTML = html;
  $all('[data-llg-act]', listEl).forEach(btn => btn.addEventListener('click', async () => {
    const act = btn.dataset.llgAct, llg = btn.dataset.llg;
    const ask = {
      create: `Create a sign-in for ${llg}? You'll see its code once.`,
      reset: `Issue a new code for ${llg}? The old code stops working and every device for this LLG will need to sign in again with the new one.`,
      disable: `Disable ${llg}'s sign-in? Its devices are signed out and can't upload until it is enabled again. Records already on the devices are kept.`,
      enable: `Enable ${llg}'s sign-in again? Reset the code afterwards if the old one may have been shared.`
    }[act];
    if (!confirm(ask)) return;
    btn.disabled = true;
    try {
      const res = await manageLlgLogin(act, llg);
      if (res && res.code) showLlgCode(llg, res.code);
      else toast(act === 'disable' ? `${llg} disabled` : `${llg} enabled`);
      renderLlgLoginsList();
    } catch (e) {
      console.error('LLG login action failed:', e);
      toast(e.message || 'Could not complete — check your connection');
      btn.disabled = false;
    }
  }));
}

/* ------------------------ LLG download requests ------------------------
   An LLG login can ask to pull its own LLG's records back down from HQ
   (a replacement laptop, say). The database refuses the download until
   someone on the HQ staff list approves it here; the approval lasts 24
   hours and only ever covers that one LLG. */
async function renderLlgDownloadRequests() {
  const el = $('#llg-download-requests');
  if (!el) return;
  el.innerHTML = skeletonRows(2);
  let rows;
  try {
    const { data, error } = await sb.rpc('list_llg_download_requests');
    if (error) throw error;
    rows = data || [];
  } catch (e) {
    console.error('Failed to load download requests:', e);
    el.innerHTML = `<p style="font-size:13px; color:var(--danger);">Could not load — check your connection.</p>`;
    return;
  }
  if (!rows.length) { el.innerHTML = '<p class="hint">No requests in the last 14 days.</p>'; return; }
  const label = { pending: 'Waiting for approval', approved: 'Approved', denied: 'Refused', used: 'Downloaded', expired: 'Approval expired' };
  el.innerHTML = rows.map(r => {
    const when = llgLoginWhen(r.requested_at);
    let right;
    if (r.status === 'pending') {
      right = `<button class="btn btn-primary btn-sm" data-dl-act="approve" data-dl-id="${esc(r.id)}" data-dl-llg="${esc(r.llg)}" data-dl-n="${r.llg_records}">Approve</button>` +
              `<button class="btn btn-outline btn-sm" data-dl-act="deny" data-dl-id="${esc(r.id)}" data-dl-llg="${esc(r.llg)}">Refuse</button>`;
    } else {
      let extra = '';
      if (r.status === 'approved' && r.expires_at) extra = ` until ${esc(llgLoginWhen(r.expires_at))}`;
      if (r.status === 'used' && r.records_sent != null) extra = ` · ${Number(r.records_sent).toLocaleString()} records`;
      right = `<span class="llg-status${r.status === 'denied' ? ' off' : ''}">${label[r.status] || esc(r.status)}${extra}</span>`;
    }
    const note = r.note ? `<br><span class="llg-status">“${esc(r.note)}”</span>` : '';
    return `<div class="review-line llg-login-row"><span class="k">${esc(r.llg)}<br><span class="llg-status">Asked ${esc(when)} · ${Number(r.llg_records).toLocaleString()} records at HQ</span>${note}</span><span class="v">${right}</span></div>`;
  }).join('');
  $all('[data-dl-act]', el).forEach(btn => btn.addEventListener('click', async () => {
    const approve = btn.dataset.dlAct === 'approve';
    const llg = btn.dataset.dlLlg;
    const msg = approve
      ? `Approve ${llg} to download its ${Number(btn.dataset.dlN).toLocaleString()} records from HQ? The approval lasts 24 hours and covers ${llg} only. Only approve if you know why they need it.`
      : `Refuse ${llg}'s download request?`;
    if (!confirm(msg)) return;
    btn.disabled = true;
    try {
      const { error } = await sb.rpc('decide_llg_download', { p_id: btn.dataset.dlId, p_approve: approve });
      if (error) throw error;
      toast(approve ? `${llg} approved for 24 hours` : `${llg} refused`);
    } catch (e) {
      console.error('Decision failed:', e);
      toast(e.message || 'Could not save — check your connection');
    }
    renderLlgDownloadRequests();
  }));
}
async function loadDeletedRecords() {
  if (loadDeletedRecords._resetPage !== false) loadDeletedRecords._page = 1;
  loadDeletedRecords._resetPage = true;
  const page = loadDeletedRecords._page || 1;

  const container = $('#deleted-records-list');
  container.innerHTML = skeletonRows(5);
  try {
    const { data, error, count } = await sb.from('msme_records').select('data, deleted_at', { count: 'exact' }).not('deleted_at', 'is', null).order('deleted_at', { ascending: false }).range(0, page * RECORDS_PAGE_SIZE - 1);
    if (error) throw error;
    if (!data || data.length === 0) {
      container.innerHTML = `<p class="hint">Nothing deleted.</p>`;
      return;
    }
    let html = data.map(row => `
      <div class="record-item" data-id="${row.data.id}">
        <div class="info"><strong>${esc(recordDisplayName(row.data))}</strong><span>Deleted ${fmtDate(row.deleted_at)}</span></div>
        <button class="btn btn-outline btn-sm" data-restore-id="${row.data.id}">Restore</button>
      </div>
    `).join('');
    if (count > data.length) {
      html += `<button class="btn btn-outline btn-full" id="btn-load-more-deleted">Load more (${count - data.length} remaining)</button>`;
    }
    container.innerHTML = html;
    const loadMoreBtn = $('#btn-load-more-deleted');
    if (loadMoreBtn) loadMoreBtn.addEventListener('click', () => {
      loadDeletedRecords._page = page + 1;
      loadDeletedRecords._resetPage = false;
      loadDeletedRecords();
    });
    $all('[data-restore-id]', container).forEach(btn => btn.addEventListener('click', async () => {
      btn.disabled = true; btn.textContent = 'Restoring…';
      try {
        await restoreRecordRemote(btn.dataset.restoreId);
        toast('Record restored');
        renderTransfer();
        loadDeletedRecords();
      } catch (e) {
        console.error('Restore failed:', e);
        toast('Could not restore — check your connection');
        btn.disabled = false; btn.textContent = 'Restore';
      }
    }));
  } catch (e) {
    console.error('Failed to load deleted records:', e);
    container.innerHTML = `<p class="hint">Could not load — check your connection.</p>`;
  }
}
let dqDrillLevel = 'districts'; // 'districts' | 'llgs' | 'wards' | 'detail'
let dqDrillDistrict = null;
let dqDrillLLG = null;
let dqDrillWard = null;

function goToDQ(level, district, llg, ward) {
  dqDrillLevel = level;
  dqDrillDistrict = district || null;
  dqDrillLLG = llg || null;
  dqDrillWard = ward || null;
  renderDataQuality();
}

async function renderDataQuality() {
  if (dqDrillLevel === 'llgs') return renderDQLLGs();
  if (dqDrillLevel === 'wards') return renderDQWards();
  if (dqDrillLevel === 'detail') return renderDQWardDetail();
  return renderDQDistricts();
}

async function renderDQDistricts() {
  const container = $('#dataquality-content');
  container.innerHTML = skeletonRows(4);
  try {
    const { data, error } = await sb.rpc('get_dq_summary_by_district');
    if (error) throw error;
    const rows = data || [];
    const total = rows.reduce((sum, r) => sum + r.total, 0);
    let html = `<div class="warn-box" style="background:${total > 0 ? 'var(--accent-light)' : 'var(--success-light)'}; color:${total > 0 ? '#8A4A05' : 'var(--success)'};">
      ${total === 0 ? 'No data quality issues currently detected.' : `${total} item(s) across the province are worth a second look. Tap a district to drill down to the specific LLG and ward.`}
    </div>`;
    html += rows.map(r => `<div class="review-line clickable card" data-district="${esc(r.district)}"><span class="k">${esc(r.district)}</span><span class="v" style="font-family:var(--font-mono); font-weight:700; color:${r.total > 0 ? 'var(--accent-dark)' : 'var(--primary)'};">${r.total}</span></div>`).join('');
    container.innerHTML = html;
    $all('[data-district]', container).forEach(el => {
      el.addEventListener('click', () => goToDQ('llgs', el.dataset.district));
    });
  } catch (e) {
    console.error('Failed to load Data Quality district summary:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-dq">Retry</button></div>`;
    const retryBtn = $('#btn-retry-dq');
    if (retryBtn) retryBtn.addEventListener('click', renderDataQuality);
  }
}

// Small, labeled badges for whichever categories are non-zero - lets
// someone see which specific issue is driving a row's total without
// drilling all the way into a ward first.
function dqBadges(r) {
  const items = [
    ['missing_status', 'Status'], ['missing_household', 'HH#'], ['negative_crops', 'Neg. Crop'],
    ['turnover_mismatch', 'Turnover'], ['expenses_mismatch', 'Expenses'], ['missing_date', 'Date'], ['missing_village', 'Village'],
  ];
  const active = items.filter(([key]) => (r[key] || 0) > 0);
  if (active.length === 0) return '';
  return `<div style="margin-top:3px; display:flex; flex-wrap:wrap; gap:5px;">${active.map(([key, label]) =>
    `<span style="font-size:10px; font-weight:700; color:var(--accent-dark); background:var(--accent-light); padding:1px 6px; border-radius:8px;">${label}: ${r[key]}</span>`
  ).join('')}</div>`;
}

async function renderDQLLGs() {
  const container = $('#dataquality-content');
  container.innerHTML = skeletonRows(4);
  try {
    const { data, error } = await sb.rpc('get_dq_summary_by_llg', { p_district: dqDrillDistrict });
    if (error) throw error;
    const rows = data || [];
    let html = `<div class="review-line clickable" data-back="districts" style="font-size:13px; font-weight:700; color:var(--primary-dark); padding:6px 0;">‹ Back to Districts</div>`;
    html += `<h3 style="margin:8px 0 10px;">${esc(dqDrillDistrict)}</h3>`;
    if (rows.length === 0) {
      html += `<div class="empty-state"><div class="icon">${svgIcon('circle-check', 'ok')}</div><p>No data quality issues in this district.</p></div>`;
    } else {
      html += rows.map(r => `<div class="review-line clickable card" data-llg="${esc(r.llg)}" style="align-items:flex-start;"><span class="k">${esc(r.llg)}${dqBadges(r)}</span><span class="v" style="font-family:var(--font-mono); font-weight:700; color:${r.total > 0 ? 'var(--accent-dark)' : 'var(--primary)'};">${r.total}</span></div>`).join('');
    }
    container.innerHTML = html;
    $('[data-back]', container).addEventListener('click', () => goToDQ('districts'));
    $all('[data-llg]', container).forEach(el => {
      el.addEventListener('click', () => goToDQ('wards', dqDrillDistrict, el.dataset.llg));
    });
  } catch (e) {
    console.error('Failed to load Data Quality LLG summary:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-dq">Retry</button></div>`;
    const retryBtn = $('#btn-retry-dq');
    if (retryBtn) retryBtn.addEventListener('click', renderDataQuality);
  }
}

async function renderDQWards() {
  const container = $('#dataquality-content');
  container.innerHTML = skeletonRows(4);
  try {
    const { data, error } = await sb.rpc('get_dq_summary_by_ward', { p_district: dqDrillDistrict, p_llg: dqDrillLLG });
    if (error) throw error;
    const rows = data || [];
    // Ward-name mismatches are checked here, client-side, against the same
    // WARDS_BY_LLG list used everywhere else - a ward whose name itself
    // isn't official is flagged directly in this list, not hidden in a
    // separate category.
    const officialWards = WARDS_BY_LLG[dqDrillLLG] || [];
    let html = `<div class="review-line clickable" data-back="llgs" style="font-size:13px; font-weight:700; color:var(--primary-dark); padding:6px 0;">‹ Back to ${esc(dqDrillDistrict)}</div>`;
    html += `<h3 style="margin:8px 0 10px;">${esc(dqDrillLLG)}</h3>`;
    if (rows.length === 0) {
      html += `<div class="empty-state"><div class="icon">${svgIcon('circle-check', 'ok')}</div><p>No data quality issues in this LLG.</p></div>`;
    } else {
      html += rows.map(r => {
        const isUnofficial = officialWards.length > 0 && !officialWards.includes(r.ward);
        return `<div class="review-line clickable card" data-ward="${esc(r.ward)}" style="align-items:flex-start;"><span class="k">${esc(r.ward)}${isUnofficial ? ' <span style="color:var(--danger); font-size:11px; font-weight:700;">' + svgIcon('triangle-alert') + ' not on official list</span>' : ''}${dqBadges(r)}</span><span class="v" style="font-family:var(--font-mono); font-weight:700; color:${r.total > 0 ? 'var(--accent-dark)' : 'var(--primary)'};">${r.total}</span></div>`;
      }).join('');
    }
    container.innerHTML = html;
    $('[data-back]', container).addEventListener('click', () => goToDQ('llgs', dqDrillDistrict));
    $all('[data-ward]', container).forEach(el => {
      el.addEventListener('click', () => goToDQ('detail', dqDrillDistrict, dqDrillLLG, el.dataset.ward));
    });
  } catch (e) {
    console.error('Failed to load Data Quality ward summary:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-dq">Retry</button></div>`;
    const retryBtn = $('#btn-retry-dq');
    if (retryBtn) retryBtn.addEventListener('click', renderDataQuality);
  }
}

async function renderDQWardDetail() {
  const container = $('#dataquality-content');
  container.innerHTML = skeletonRows(4);
  try {
    const [detailResult, evidenceResult] = await Promise.allSettled([
      sb.rpc('get_dq_detail_for_ward', { p_district: dqDrillDistrict, p_llg: dqDrillLLG, p_ward: dqDrillWard }),
      sb.rpc('get_missing_status_records_with_evidence', { p_llg: dqDrillLLG, p_ward: dqDrillWard }),
    ]);
    if (detailResult.status !== 'fulfilled' || detailResult.value.error) throw (detailResult.status === 'fulfilled' ? detailResult.value.error : detailResult.reason);
    const d = detailResult.value.data || {};
    let statusRecords = [];
    if (evidenceResult.status === 'fulfilled' && !evidenceResult.value.error) {
      statusRecords = evidenceResult.value.data || [];
    } else {
      console.error('Failed to load missing-status evidence (non-fatal, count still shows):', evidenceResult.status === 'fulfilled' ? evidenceResult.value.error : evidenceResult.reason);
    }
    const suggested = statusRecords.filter(r => r.suggested_status);
    const unclear = statusRecords.filter(r => !r.suggested_status);

    const officialWards = WARDS_BY_LLG[dqDrillLLG] || [];
    const isUnofficial = officialWards.length > 0 && !officialWards.includes(dqDrillWard);
    const bracketLabel = (kind, b) => {
      const t = { a: '<K60,000', b: 'K60,001–250,000', c: 'K250,001–5,000,000', d: '>K5,000,000' };
      const e = { '1': '<K5,000', '2': 'K5,001–250,000', '3': 'K250,001–500,000', '4': '>K500,001' };
      return kind === 'turnover' ? t[b] : e[b];
    };

    let html = `<div class="review-line clickable" data-back="wards" style="font-size:13px; font-weight:700; color:var(--primary-dark); padding:6px 0;">‹ Back to ${esc(dqDrillLLG)}</div>`;
    html += `<h3 style="margin:8px 0 4px;">${esc(dqDrillWard)}</h3>`;
    html += `<p style="font-size:12px; color:var(--text-muted); margin:0 0 14px;">${esc(dqDrillDistrict)} \u2014 ${esc(dqDrillLLG)}</p>`;

    if (isUnofficial) {
      html += `<div class="card" style="border-left:3px solid var(--danger); margin-bottom:12px;">
        <h4 style="margin:0 0 8px;">Ward Name Not in Official List</h4>
        <p style="font-size:12.5px; margin-bottom:8px;">"${esc(dqDrillWard)}" doesn't match this LLG's official ward list.</p>
        <span class="clickable remind-link" data-remind-category="ward_mismatch" data-remind-llg="${esc(dqDrillLLG)}" data-remind-ward="${esc(dqDrillWard)}">Send Reminder</span>
      </div>`;
    }
    if (d.missing_status > 0) {
      html += `<div class="card" style="border-left:3px solid var(--accent-dark); margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><h4 style="margin:0;">Missing Business Status</h4><span style="font-family:var(--font-mono); font-weight:700; color:var(--accent-dark);">${d.missing_status}</span></div>
        ${suggested.length > 0 ? `
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">${suggested.length} of these have cash crop data but nothing from the formal or informal sections — matches exactly what "No business" looks like. Not a guess: this is what the record already shows.</p>
          <button class="btn btn-primary btn-full" id="btn-apply-suggested-dq" style="margin-bottom:8px;">Apply "No Business" to All ${suggested.length}</button>
        ` : ''}
        ${unclear.length > 0 ? `
          <p style="font-size:12px; color:var(--text-muted); margin:8px 0 6px;">${unclear.length} need individual review \u2014 nothing indicates the right status:</p>
          ${unclear.map(r => `<div class="review-line clickable" data-id="${esc(r.id)}"><span class="k">HH ${esc(r.household_no || '—')}</span><span class="v">${esc(r.village || '—')}</span></div>`).join('')}
        ` : ''}
        <span class="clickable remind-link" data-remind-category="missing_status" data-remind-llg="${esc(dqDrillLLG)}" data-remind-ward="${esc(dqDrillWard)}">Send Reminder</span>
      </div>`;
    }
    if ((d.negative_cash_crops || []).length > 0) {
      html += `<div class="card" style="border-left:3px solid var(--danger); margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><h4 style="margin:0;">Negative Cash Crop Values</h4><span style="font-family:var(--font-mono); font-weight:700; color:var(--danger);">${d.negative_cash_crops.length}</span></div>
        ${d.negative_cash_crops.map(x => `<div class="review-line clickable" data-id="${esc(x.id)}"><span class="k">HH ${esc(x.household_no || '—')} · ${esc(x.crop)}</span><span class="v" style="color:var(--danger);">${esc(x.field)}: ${esc(x.value)}</span></div>`).join('')}
      </div>`;
    }
    if ((d.turnover_mismatches || []).length > 0) {
      html += `<div class="card" style="border-left:3px solid var(--accent-dark); margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><h4 style="margin:0;">Turnover Doesn\u2019t Match Bracket</h4><span style="font-family:var(--font-mono); font-weight:700; color:var(--accent-dark);">${d.turnover_mismatches.length}</span></div>
        ${d.turnover_mismatches.map(x => `<div class="review-line clickable" data-id="${esc(x.id)}"><span class="k">HH ${esc(x.household_no || '—')}</span><span class="v">K${Number(x.amount).toLocaleString()} in "${esc(bracketLabel('turnover', x.bracket))}"</span></div>`).join('')}
      </div>`;
    }
    if ((d.expenses_mismatches || []).length > 0) {
      html += `<div class="card" style="border-left:3px solid var(--accent-dark); margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><h4 style="margin:0;">Expenses Doesn\u2019t Match Bracket</h4><span style="font-family:var(--font-mono); font-weight:700; color:var(--accent-dark);">${d.expenses_mismatches.length}</span></div>
        ${d.expenses_mismatches.map(x => `<div class="review-line clickable" data-id="${esc(x.id)}"><span class="k">HH ${esc(x.household_no || '—')}</span><span class="v">K${Number(x.amount).toLocaleString()} in "${esc(bracketLabel('expenses', x.bracket))}"</span></div>`).join('')}
      </div>`;
    }
    if (d.missing_date > 0 || d.missing_village > 0) {
      html += `<div class="card" style="border-left:3px solid var(--accent-dark); margin-bottom:12px;">
        <div class="review-line"><span class="k">Missing Date Collected</span><span class="v" style="font-family:var(--font-mono); font-weight:700;">${d.missing_date || 0}</span></div>
        <div class="review-line" style="border-bottom:none;"><span class="k">Missing Village</span><span class="v" style="font-family:var(--font-mono); font-weight:700;">${d.missing_village || 0}</span></div>
      </div>`;
    }
    if ((d.missing_household_numbers || []).length > 0) {
      html += `<div class="card" style="border-left:3px solid var(--accent-dark); margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><h4 style="margin:0;">Missing Household Numbers</h4><span style="font-family:var(--font-mono); font-weight:700; color:var(--accent-dark);">${d.missing_household_numbers.length}</span></div>
        <p style="font-size:13px; margin-bottom:8px;">${d.missing_household_numbers.join(', ')}</p>
        <span class="clickable remind-link" data-remind-category="missing_household" data-remind-llg="${esc(dqDrillLLG)}" data-remind-ward="${esc(dqDrillWard)}" data-remind-numbers="${esc(d.missing_household_numbers.join(','))}">Send Reminder</span>
      </div>`;
    }

    const totalHere = (d.missing_status || 0) + (d.negative_cash_crops || []).length + (d.turnover_mismatches || []).length + (d.expenses_mismatches || []).length + (d.missing_date || 0) + (d.missing_village || 0) + (d.missing_household_numbers || []).length;
    if (totalHere === 0 && !isUnofficial) {
      html += `<div class="empty-state"><div class="icon">${svgIcon('circle-check', 'ok')}</div><p>No data quality issues for this ward.</p></div>`;
    }

    container.innerHTML = html;
    $('[data-back]', container).addEventListener('click', () => goToDQ('wards', dqDrillDistrict, dqDrillLLG));
    $all('.review-line.clickable[data-id]', container).forEach(el => {
      el.addEventListener('click', () => openDetail(el.dataset.id));
    });
    $all('[data-remind-category]', container).forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        goToCompose({
          category: el.dataset.remindCategory,
          llg: el.dataset.remindLlg || null,
          ward: el.dataset.remindWard || null,
          numbers: el.dataset.remindNumbers ? el.dataset.remindNumbers.split(',').map(Number) : null,
        });
      });
    });
    const applyBtn = $('#btn-apply-suggested-dq');
    if (applyBtn) applyBtn.addEventListener('click', async () => {
      if (!confirm(`Set business status to "None" for all ${suggested.length} of these records? This can be undone afterward by editing any record individually, but not in bulk.`)) return;
      applyBtn.disabled = true;
      applyBtn.textContent = 'Applying…';
      try {
        const ids = suggested.map(r => r.id);
        const { data: updatedCount, error: applyError } = await sb.rpc('bulk_set_business_status', { record_ids: ids, new_status: 'none' });
        if (applyError) throw applyError;
        toast(`${updatedCount} record(s) updated`);
        renderDQWardDetail(); // re-fetches this same ward, correctly reflecting the now-fixed records
      } catch (e) {
        console.error('Bulk status update failed:', e);
        toast('Could not save — check your connection and try again');
        applyBtn.disabled = false;
        applyBtn.textContent = `Apply "No Business" to All ${suggested.length}`;
      }
    });
  } catch (e) {
    console.error('Failed to load Data Quality ward detail:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-dq">Retry</button></div>`;
    const retryBtn = $('#btn-retry-dq');
    if (retryBtn) retryBtn.addEventListener('click', renderDataQuality);
  }
}

$('#btn-open-dataquality').addEventListener('click', () => {
  dqDrillLevel = 'districts'; dqDrillDistrict = null; dqDrillLLG = null; dqDrillWard = null;
  switchView('dataquality');
});
$('#btn-dataquality-back').addEventListener('click', () => switchView('dashboard'));
$('#btn-compose-general').addEventListener('click', () => goToCompose());
$('#btn-open-map').addEventListener('click', () => switchView('map'));

// One template per Data Quality category, each a function so the specific
// ward/numbers/values can be filled in - never a generic, one-size phrase
// when the actual detail is already known and sitting right there.
const MESSAGE_TEMPLATES = {
  missing_household: (ctx) => `Hi, HQ noticed ${ctx.ward} is missing household number(s) ${(ctx.numbers || []).join(', ')}. Please check if this household was surveyed and add it, or let us know if it doesn't exist.`,
  missing_status: (ctx) => `Hi, some entries in ${ctx.ward || 'your LLG'} don't have a business status selected. Please go back and choose Formal, Informal, or None for these households.`,
  negative_crop: (ctx) => `Hi, a cash crop number in ${ctx.ward} was entered as negative (${ctx.detail || ''}). Please check and correct it.`,
  bracket_mismatch: (ctx) => `Hi, the amount entered in ${ctx.ward} doesn't match the bracket you selected (${ctx.detail || ''}). Please double-check and correct it.`,
  ward_mismatch: (ctx) => `Hi, we noticed a ward name in your entries that doesn't match our official list: "${ctx.ward}". Please confirm the correct spelling.`,
  missing_date_village: (ctx) => `Hi, some entries in ${ctx.ward || 'your LLG'} are missing the date collected or village name. Please fill these in when you get a chance.`,
  general: () => '',
};

// Opens Compose, optionally pre-filled with a specific category + context
// (ward, llg, district, and any category-specific detail like the missing
// numbers themselves). Called with no arguments for a free-form message.
function goToCompose(opts = {}) {
  renderComposeMessage._prefill = opts;
  switchView('compose');
}

function renderComposeMessage() {
  const opts = renderComposeMessage._prefill || {};
  const container = $('#compose-content');
  const template = MESSAGE_TEMPLATES[opts.category] ? MESSAGE_TEMPLATES[opts.category](opts) : '';
  const isPrefilled = !!opts.llg || !!opts.district;

  container.innerHTML = `
    <div class="card">
      ${isPrefilled ? `
        <div class="review-line"><span class="k">Sending to</span><span class="v">${esc(opts.llg ? opts.llg : (opts.district ? opts.district + ' District (all LLGs)' : 'Whole Province'))}</span></div>
      ` : `
        <div class="field"><label>Send to</label>
          <select id="compose-district-select">
            <option value="">Whole Province (all LLGs)</option>
            ${DISTRICTS.map(d => `<option value="${esc(d)}">${esc(d)} District (all LLGs)</option>`).join('')}
          </select>
        </div>
        <div class="field" id="compose-llg-field" hidden><label>Specific LLG (optional)</label>
          <select id="compose-llg-select"><option value="">Whole district</option></select>
        </div>
      `}
      <div class="field" style="margin-top:10px;"><label>Message</label>
        <textarea id="compose-message-text" rows="5" style="width:100%; padding:10px; border:1px solid var(--border); border-radius:8px; font-family:inherit; font-size:14px;">${esc(template)}</textarea>
      </div>
      <div class="lock-error" id="compose-error"></div>
      <button class="btn btn-primary btn-full" id="btn-send-message" style="margin-top:10px;">Send Message</button>
    </div>
    <div class="section-title" style="margin-top:20px;">Recently Sent</div>
    <div class="card" id="compose-sent-log"><p style="font-size:13px; color:var(--text-muted);">Loading…</p></div>
  `;

  if (!isPrefilled) {
    const districtSel = $('#compose-district-select');
    const llgField = $('#compose-llg-field');
    const llgSel = $('#compose-llg-select');
    districtSel.addEventListener('change', () => {
      const d = districtSel.value;
      llgField.hidden = !d;
      if (d) llgSel.innerHTML = `<option value="">Whole district</option>` + (LLG_BY_DISTRICT[d] || []).map(l => `<option value="${esc(l)}">${esc(l)}</option>`).join('');
    });
  }

  $('#btn-send-message').addEventListener('click', async () => {
    const text = $('#compose-message-text').value.trim();
    const errEl = $('#compose-error');
    errEl.textContent = '';
    if (!text) { errEl.textContent = 'Enter a message.'; return; }
    const targetLLG = isPrefilled ? (opts.llg || null) : ($('#compose-llg-select') ? $('#compose-llg-select').value || null : null);
    const targetDistrict = isPrefilled ? (opts.district || null) : ($('#compose-district-select').value || null);
    const btn = $('#btn-send-message');
    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      const { error } = await sb.rpc('send_hq_message', {
        p_target_llg: targetLLG, p_target_district: targetDistrict,
        p_category: opts.category || 'general', p_message_text: text
      });
      if (error) throw error;
      toast('Message sent');
      switchView('dataquality');
    } catch (e) {
      console.error('Failed to send message:', e);
      errEl.textContent = 'Could not send — check your connection and try again.';
      btn.disabled = false;
      btn.textContent = 'Send Message';
    }
  });

  // Recently sent - lets someone see what's already gone out before sending
  // another reminder for the same thing.
  sb.from('hq_messages').select('target_llg, target_district, category, message_text, sent_at').order('sent_at', { ascending: false }).limit(10)
    .then(({ data, error }) => {
      const logEl = $('#compose-sent-log');
      if (error || !data || data.length === 0) { logEl.innerHTML = `<p style="font-size:13px; color:var(--text-muted);">No messages sent yet.</p>`; return; }
      logEl.innerHTML = data.map(m => `<div class="review-line" style="align-items:flex-start;"><span class="k" style="max-width:35%;">${esc(m.target_llg || (m.target_district ? m.target_district + ' District' : 'Whole Province'))}<br><span style="font-size:10.5px; color:var(--text-muted);">${fmtDateTime(m.sent_at)}</span></span><span class="v" style="text-align:right; max-width:60%; white-space:normal;">${esc(m.message_text)}</span></div>`).join('');
    });
}
$('#btn-compose-back').addEventListener('click', () => switchView('dataquality'));

$('#btn-map-back').addEventListener('click', () => switchView('dashboard'));
// Real center coordinates for all 23 LLGs. Most sourced individually;
// several share a coordinate with their officially paired LLG (e.g.
// Livuan/Reimber, Vunadidir/Toma, Central/Inland Pomio, West Pomio/Mamusi
// are administratively linked pairs with one documented center point each).
// Open Bay Rural and Watom Island Rural have no precisely documented
// standalone coordinate and are reasonable approximations, marked as such.
const LLG_COORDS = {
  'Central Gazelle Rural': [-4.34921, 152.04147],
  'Inland Baining Rural': [-4.37939, 151.96969],
  'Lassul Baining Rural': [-4.22741, 151.69138],
  'Open Bay Rural': [-4.21000, 151.72000], // approximate - no precise standalone source found
  'Vunadidir Rural': [-4.35491, 152.14410],
  'Toma Rural': [-4.35491, 152.14410],
  'Bitapaka Rural': [-4.40409, 152.30197],
  'Duke of York Rural': [-4.20044, 152.47690],
  'Kokopo-Vunamami Urban': [-4.33017, 152.25522],
  'Raluana Rural': [-4.30535, 152.22032],
  'Rabaul Urban': [-4.19762, 152.17788],
  'Balanataman Rural': [-4.15720, 152.14818],
  'Kombiu Rural': [-4.17493, 152.19886],
  'Watom Island Rural': [-4.13000, 152.10000], // approximate - no precise standalone source found
  'Livuan Rural': [-4.24914, 152.08979],
  'Reimber Rural': [-4.24914, 152.08979],
  'Central Pomio Rural': [-5.52118, 151.51752],
  'Inland Pomio Rural': [-5.52118, 151.51752],
  'East Pomio Rural': [-5.19404, 151.99116],
  'Melkoi Rural': [-5.99996, 150.98359],
  'Sinivit Rural': [-4.97038, 152.04350],
  'West Pomio Rural': [-5.63033, 151.49322],
  'Mamusi Rural': [-5.63033, 151.49322],
};
const LLG_COORDS_APPROXIMATE = new Set(['Open Bay Rural', 'Watom Island Rural']);

let leafletMapInstance = null;

async function renderProvinceMap() {
  const container = $('#map-content');
  container.innerHTML = `<p style="font-size:12.5px; color:var(--text-muted); margin-bottom:10px;">Circle size and color both reflect how many records have been collected in each LLG — bigger and darker green means more coverage. Tap a circle for details.</p>
    <div id="leaflet-map" style="height:60vh; min-height:380px; border-radius:12px; overflow:hidden; border:1px solid var(--border);"></div>
    <div id="map-legend" style="display:flex; align-items:center; gap:10px; margin-top:10px; font-size:11.5px; color:var(--text-muted);">
      <span>Less coverage</span>
      <div style="flex:1; height:8px; border-radius:4px; background:linear-gradient(90deg, #C9C2B4, var(--accent), var(--primary));"></div>
      <span>More coverage</span>
    </div>
    <p style="font-size:11px; color:var(--text-muted); margin-top:10px;">Open Bay Rural and Watom Island Rural are shown at an approximate position — no precisely documented coordinate was found for either during research. All other positions are individually sourced.</p>`;

  let mapData;
  try {
    const { data, error } = await sb.rpc('get_map_data');
    if (error) throw error;
    mapData = data || [];
  } catch (e) {
    console.error('Failed to load map data:', e);
    container.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load — check your connection.</p>
      <button class="btn btn-outline" id="btn-retry-map">Retry</button></div>`;
    const retryBtn = $('#btn-retry-map');
    if (retryBtn) retryBtn.addEventListener('click', renderProvinceMap);
    return;
  }

  // Leaflet needs a fresh instance each time this view opens, since the
  // container div itself is destroyed and rebuilt whenever the view
  // switches away and back.
  if (leafletMapInstance) { leafletMapInstance.remove(); leafletMapInstance = null; }
  const map = L.map('leaflet-map', { scrollWheelZoom: false }).setView([-4.9, 151.9], 8);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 14
  }).addTo(map);
  leafletMapInstance = map;

  const maxTotal = Math.max(1, ...mapData.map(d => d.total));
  mapData.forEach(d => {
    const coord = LLG_COORDS[d.llg];
    if (!coord) return; // defensive - every official LLG has a coordinate above, but never let one bad entry break the whole map
    const frac = d.total / maxTotal; // 0..1, coverage relative to the best-covered LLG
    const radius = d.total === 0 ? 5 : 6 + Math.round(Math.sqrt(frac) * 22);
    const color = d.total === 0 ? '#C9C2B4' : frac > 0.5 ? '#153F38' : frac > 0.15 ? '#2F6B4F' : '#D97706';
    const marker = L.circleMarker(coord, {
      radius, color: '#fff', weight: 1.5, fillColor: color, fillOpacity: 0.85
    }).addTo(map);
    const approxNote = LLG_COORDS_APPROXIMATE.has(d.llg) ? '<br><span style="font-style:italic; color:#8A4A05;">Approximate position</span>' : '';
    marker.bindPopup(`
      <strong>${esc(d.llg)}</strong><br>${esc(d.district)} District<br>
      <strong>${d.total}</strong> record(s) total<br>
      Formal: ${d.formal} · Informal: ${d.informal} · No business: ${d.none}
      ${approxNote}<br>
      <button style="margin-top:6px; padding:5px 10px; border-radius:6px; border:1px solid #153F38; background:#153F38; color:#fff; font-size:12px; cursor:pointer;" onclick="window.__mapGoToLLG('${esc(d.district)}','${esc(d.llg)}')">View Records</button>
    `);
  });
}

// Bridges a Leaflet popup's inline onclick (which can't reach ES-scoped
// functions directly) back into the app's own drill-down navigation.
window.__mapGoToLLG = function(district, llg) {
  switchView('records');
  const searchInput = $('#search-input');
  if (searchInput) searchInput.value = '';
  $all('#records-mode-toggle .chip').forEach(b => b.classList.toggle('active', b.dataset.mode === 'list'));
  $('#records-list-mode').hidden = false;
  $('#records-summary-mode').hidden = true;
  $('#records-prices-mode').hidden = true;
  drillInto('wards', district, llg);
};

$('#btn-view-deleted').addEventListener('click', loadDeletedRecords);
$('#btn-sign-out').addEventListener('click', async () => {
  clearTimeout(inactivityTimer);
  await sb.auth.signOut();
  recordsCache = [];
  draft = null;
  $('#lock-screen').hidden = false;
  document.body.classList.add('locked');
  renderLoginForm();
});
$('#btn-export-json').addEventListener('click', async () => {
  const btn = $('#btn-export-json');
  btn.disabled = true;
  try {
    const all = await fetchAllRecords();
    if (all.length === 0) { toast('No records to export yet'); return; }
    const payload = { exportedAt: new Date().toISOString(), source: 'ENBPA Division of Commerce & Industry — Economic & MSME Survey', officialContact: 'Data requests: Division of Commerce & Industry, ENBPA', recordCount: all.length, records: all };
    downloadFile(`enb-msme-export-${todayStr()}.json`, JSON.stringify(payload, null, 2), 'application/json');
    toast('JSON exported');
  } catch (e) {
    console.error('Export failed:', e);
    toast('Could not export — check your connection');
  } finally {
    btn.disabled = false;
  }
});
$('#btn-export-csv').addEventListener('click', async () => {
  const btn = $('#btn-export-csv');
  btn.disabled = true;
  try {
    const all = await fetchAllRecords();
    if (all.length === 0) { toast('No records to export yet'); return; }
    downloadFile(`enb-msme-export-${todayStr()}.csv`, recordsToCSV(all), 'text/csv');
    toast('CSV exported');
  } catch (e) {
    console.error('Export failed:', e);
    toast('Could not export — check your connection');
  } finally {
    btn.disabled = false;
  }
});

// --- Restore an LLG's data ---
const restoreDistrictSelect = $('#restore-district-select');
if (restoreDistrictSelect) {
  restoreDistrictSelect.innerHTML = '<option value="">Select district…</option>' +
    DISTRICTS.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join('');
  restoreDistrictSelect.addEventListener('change', () => {
    const llgSelect = $('#restore-llg-select');
    const exportBtn = $('#btn-export-llg-restore');
    const district = restoreDistrictSelect.value;
    const llgList = LLG_BY_DISTRICT[district] || [];
    if (!district) {
      llgSelect.innerHTML = '<option value="">Select district first</option>';
      llgSelect.disabled = true;
    } else {
      llgSelect.innerHTML = '<option value="">Select LLG…</option>' + llgList.map(l => `<option value="${esc(l)}">${esc(l)}</option>`).join('');
      llgSelect.disabled = false;
    }
    exportBtn.disabled = true;
  });
}
const restoreLLGSelect = $('#restore-llg-select');
if (restoreLLGSelect) {
  restoreLLGSelect.addEventListener('change', () => {
    $('#btn-export-llg-restore').disabled = !restoreLLGSelect.value;
  });
}
$('#btn-export-llg-restore').addEventListener('click', async () => {
  const district = $('#restore-district-select').value;
  const llg = $('#restore-llg-select').value;
  const errEl = $('#restore-export-error');
  errEl.textContent = '';
  if (!district || !llg) { errEl.textContent = 'Select a district and LLG first.'; return; }
  const btn = $('#btn-export-llg-restore');
  btn.disabled = true;
  btn.textContent = 'Exporting…';
  try {
    const records = await fetchRecordsForLLG(district, llg);
    if (records.length === 0) {
      errEl.textContent = `No records found at HQ for ${llg}. There is nothing to restore.`;
      return;
    }
    // These records are already at HQ by definition - that's where they
    // just came from. Marking them synced means a restored device won't
    // think it needs to re-upload data that's already safely stored.
    const restoredAt = new Date().toISOString();
    const recordsForRestore = records.map(r => ({ ...r, syncedAt: r.syncedAt || restoredAt }));
    // Same shape the LLG App itself produces and reads via "Combine Team
    // Entries" - this file can be imported directly on a new or repaired
    // device with no conversion needed.
    const payload = {
      exportedAt: new Date().toISOString(),
      source: `ENBPA PHQ — Restore export for ${llg}`,
      recordCount: recordsForRestore.length,
      records: recordsForRestore
    };
    const llgPart = llg.replace(/\s+/g, '_');
    downloadFile(`enb-msme-RESTORE-${llgPart}-${todayStr()}.json`, JSON.stringify(payload, null, 2), 'application/json');
    toast(`${records.length} record(s) exported for ${llg}`);
  } catch (e) {
    console.error('LLG restore export failed:', e);
    errEl.textContent = 'Could not export — check your connection and try again.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Export This LLG\u2019s Data';
  }
});

// Turns an array of row-objects into one readable cell: "entry 1 | entry 2 | ..."
function joinRows(arr, fmt) {
  if (!arr || arr.length === 0) return '';
  return arr.map(fmt).join(' | ');
}

function recordsToCSV(records) {
  const cols = [
    'id','createdAt','updatedAt','source','district','llg','village','ward','householdNo','dateCollected','contactPerson','mobile','postalAddress',
    'numFormallyEmployed','employedMembersDetail','unemployedMembersDetail','businessStatus',
    'businessActivities','businessName','dateCommenced','businessOwner','ipaRegistered',
    'regFormsDetail','licensesDetail','loanAccess','loansDetail','loanReasons',
    'trainingAttended','trainingHistoryDetail','trainingRequired','assistanceRequired','assistanceOtherSpecify',
    'casualsCount','casualsYears','permanentCount','permanentYears','casualWageK','permanentWageK',
    'turnoverBracket','turnoverAmount','expensesBracket','expensesAmount','initialCapital','assetsValue','otherInvestments','otherInvestmentsSpecify',
    'cashCropsSummary','cashCropsOthersDetail','cashCropsComments','informalEntriesDetail','informalComments'
  ];
  const rows = records.map(r => {
    const allActivities = Object.values(r.business.activities).filter(v => Array.isArray(v)).flat();
    const cropSummary = FIXED_CROPS.filter(c => r.cashCrops.fixed[c] && (r.cashCrops.fixed[c].blocks || r.cashCrops.fixed[c].trees))
      .map(c => `${c}:${r.cashCrops.fixed[c].blocks||0}blk/${r.cashCrops.fixed[c].trees||0}tr`).join('; ');

    const employedDetail = joinRows(r.employment.employedMembers, m =>
      `${m.name || 'Unnamed'} (${[m.qualification, m.institution, m.yearGraduated && 'Grad. ' + m.yearGraduated, m.employer, m.grossPay && 'K' + m.grossPay + '/mo'].filter(Boolean).join(', ')})`);
    const unemployedDetail = joinRows(r.employment.unemployedMembers, m =>
      `${m.name || 'Unnamed'} (${[m.qualification, m.institution, m.yearGraduated && 'Grad. ' + m.yearGraduated, m.comments].filter(Boolean).join(', ')})`);
    const regFormsDetail = joinRows(r.business.regForms, f =>
      `${f.form || 'Form'} (Reg#: ${f.regNo || '—'}, Date: ${f.dateReg || '—'}, Expiry: ${f.expiry || '—'})`);
    const licensesDetail = joinRows(r.business.licenses, l =>
      `${l.type || 'License'} (Receipt: ${l.receiptNo || '—'}, Expiry: ${l.expiry || '—'})`);
    const loansDetail = joinRows(r.business.loans, l =>
      `${l.institution || 'Lender'} (K${l.amount || '—'}, Date: ${l.date || '—'}, On schedule: ${l.onSchedule || '—'})`);
    const trainingHistoryDetail = joinRows(Object.entries(r.development.trainingHistory || {}), ([type, facilitator]) =>
      `${type}${facilitator ? ' (Facilitator: ' + facilitator + ')' : ''}`);
    const cashCropsOthersDetail = joinRows(r.cashCrops.others, c =>
      `${c.name || 'Crop'} (${c.blocks || 0} blocks, ${c.trees || 0} trees)`);
    const informalDetail = joinRows(r.informal.entries, e =>
      `${e.ownerName || 'Owner'} — ${e.activityType || 'activity'} (Est. ${e.yearEstablished || '—'}, K${e.monthlyTurnover || '—'}/mo)`);

    return [
      r.id, r.createdAt, r.updatedAt, r.source === 'hq_manual' ? 'hq_manual' : 'field', r.location.district, r.location.llg, r.location.village, r.location.ward, r.location.householdNo,
      r.location.dateCollected, r.location.contactPerson, r.location.mobile, r.location.postalAddress,
      r.employment.numFormallyEmployed, employedDetail, unemployedDetail, r.businessStatus,
      allActivities.join('; '), r.business.name, r.business.dateCommenced, r.business.owner, r.business.ipaRegistered,
      regFormsDetail, licensesDetail, r.business.loanAccess, loansDetail, r.business.loanReasons,
      r.development.trainingAttended, trainingHistoryDetail, r.development.trainingTypesRequired.join('; '), r.development.assistanceRequired.join('; '), r.development.assistanceOtherSpecify,
      r.economic.casualsCount, r.economic.casualsYears, r.economic.permanentCount, r.economic.permanentYears, r.economic.casualWageK, r.economic.permanentWageK,
      r.economic.turnoverBracket, r.economic.turnoverAmount, r.economic.expensesBracket, r.economic.expensesAmount,
      r.economic.initialCapital, r.economic.assetsValue, r.economic.otherInvestments, r.economic.otherInvestmentsSpecify,
      cropSummary, cashCropsOthersDetail, r.cashCrops.comments, informalDetail, r.informal.comments
    ];
  });
  const escCsv = v => {
    const s = (v === undefined || v === null) ? '' : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const attribution = [
    ['ENBPA Division of Commerce & Industry — Economic & MSME Survey'],
    [`Exported ${todayStr()} — official data requests: Division of Commerce & Industry, ENBPA`],
    []
  ];
  return [...attribution.map(r => r.map(escCsv).join(',')), cols.join(','), ...rows.map(row => row.map(escCsv).join(','))].join('\n');
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

$('#import-file-input').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    const log = $('#import-log');
    try {
      const data = JSON.parse(reader.result);
      let incoming;
      if (Array.isArray(data)) {
        incoming = data; // raw array of records
      } else if (Array.isArray(data.records)) {
        incoming = data.records; // bulk "Export all as JSON" shape: { records: [...] }
      } else if (data && data.id && data.location) {
        incoming = [data]; // a single record's own "Export" file (detail view)
      } else {
        incoming = [];
      }
      if (!Array.isArray(incoming) || incoming.length === 0) throw new Error('No records found in file');

      const incomingIds = incoming.map(r => r.id).filter(Boolean);
      const { data: existingRows, error: existErr } = await sb.from('msme_records').select('id').in('id', incomingIds);
      if (existErr) throw existErr;
      const existingIdSet = new Set((existingRows || []).map(r => r.id));
      const added = incoming.filter(r => r.id && !existingIdSet.has(r.id)).length;
      const updated = incoming.filter(r => r.id && existingIdSet.has(r.id)).length;

      await persistRecords(incoming); // upsert just the imported rows

      const { count: totalCount } = await sb.from('msme_records').select('id', { count: 'exact', head: true });

      log.hidden = false;
      log.textContent = `Import complete.\n${added} new record(s) added.\n${updated} existing record(s) updated.\nTotal in database: ${totalCount}`;
      renderTransfer();
      renderDashboard();
      toast('Import complete');
    } catch (err) {
      log.hidden = false;
      log.textContent = 'Import failed: ' + err.message + '\nMake sure this is a JSON file exported from the offline app, and that you have a connection.';
    }
    e.target.value = '';
  };
  reader.readAsText(file);
});


/* ---------------------------- connection status --------------------------- */
function setConnectionStatus(online) {
  const dot = $('#offline-dot');
  const text = $('#offline-status-text');
  if (dot) dot.style.background = online ? '#8FD9A8' : '#E06B5C';
  if (text) text.textContent = online ? 'Online' : 'Offline';

  const icon = $('#offline-readiness-icon');
  const title = $('#offline-readiness-title');
  const desc = $('#offline-readiness-desc');
  const card = $('#offline-readiness-card');
  if (!icon) return;
  if (online) {
    icon.innerHTML = svgIcon('circle-check', 'ok');
    title.textContent = 'Connected';
    desc.textContent = 'Signed-in access to the shared database is working normally.';
    card.style.borderColor = 'var(--success)';
  } else {
    icon.innerHTML = svgIcon('triangle-alert', 'bad');
    title.textContent = 'No connection';
    desc.textContent = "This app needs internet to sign in and to load or save records — reconnect and try again.";
    card.style.borderColor = 'var(--danger)';
  }
}

/* ------------------------------- login screen ------------------------------- */
function showLoginError(msg) {
  const el = $('#lock-error');
  if (el) el.textContent = msg || '';
}

function renderLoginForm() {
  const c = $('#lock-content');
  c.innerHTML = `
    <h3>HQ Sign In</h3>
    <p class="lock-desc">Sign in with your ENBPA Division of Commerce &amp; Industry account.</p>
    <input type="email" id="login-email" placeholder="Email" autocomplete="username" style="width:100%; text-align:center; font-size:16px; letter-spacing:normal; padding:12px; border:1.5px solid var(--border); border-radius:10px; margin-bottom:10px;">
    <input type="password" id="login-password" placeholder="Password" autocomplete="current-password" style="width:100%; text-align:center; font-size:16px; letter-spacing:normal; padding:12px; border:1.5px solid var(--border); border-radius:10px; margin-bottom:10px;">
    <div class="lock-error" id="lock-error"></div>
    <button class="btn btn-primary btn-full" id="btn-login">Sign in</button>
  `;
  const submit = () => handleLogin($('#login-email').value.trim(), $('#login-password').value);
  $('#btn-login').addEventListener('click', submit);
  $('#login-password').addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  setTimeout(() => { const el = $('#login-email'); if (el) el.focus(); }, 50);
}

async function handleLogin(email, password) {
  if (!email || !password) { showLoginError('Enter your email and password.'); return; }
  showLoginError('');
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) { showLoginError(error.message || 'Sign in failed.'); return; }
  await finishLogin();
}

const INACTIVITY_LIMIT_MS = 30 * 60 * 1000; // 30 minutes
let inactivityTimer = null;
async function signOutForInactivity() {
  await sb.auth.signOut().catch(() => {});
  recordsCache = [];
  draft = null;
  stopAutosaveInterval();
  $('#lock-screen').hidden = false;
  document.body.classList.add('locked');
  renderLoginForm();
  toast('Signed out after 30 minutes of inactivity');
}
function resetInactivityTimer() {
  if (document.body.classList.contains('locked')) return; // not signed in - nothing to time out
  clearTimeout(inactivityTimer);
  inactivityTimer = setTimeout(signOutForInactivity, INACTIVITY_LIMIT_MS);
}
['click', 'keydown', 'touchstart', 'scroll'].forEach(evt => document.addEventListener(evt, resetInactivityTimer, { passive: true }));

async function finishLogin() {
  // Only accounts on the HQ staff list may use this app. District and LLG
  // logins are turned away here, and the database refuses them anyway.
  try {
    const { data: isHq, error: hqErr } = await sb.rpc('is_hq_admin');
    if (!hqErr && isHq !== true) {
      await sb.auth.signOut().catch(() => {});
      renderLoginForm();
      showLoginError('This account does not have HQ access. District staff use the District app; LLGs use the LLG app.');
      return;
    }
  } catch (e) { console.warn('Could not confirm HQ access:', e); }
  recordsCache = []; // no longer preloaded in full - Dashboard, Records, and Summary each fetch what they need
  $('#lock-screen').hidden = true;
  document.body.classList.remove('locked');
  resetInactivityTimer();
  renderDashboard();
  // replaceState, not pushState - Dashboard is the true home screen, so
  // back from here should exit the app normally, not "undo" into a blank state.
  history.replaceState(captureNavState(), '');
}

async function initLockScreen() {
  $('#lock-screen').hidden = false;
  document.body.classList.add('locked');
  const { data: { session } } = await sb.auth.getSession();
  if (session) {
    await finishLogin();
  } else {
    renderLoginForm();
  }
}

/* -------------------------------- boot -------------------------------- */
if (APP_ROLE === 'enumerator') {
  const importSection = document.getElementById('import-section');
  if (importSection) importSection.remove();
}

// Service worker still caches the static shell for fast loading and PWA
// install — it just no longer implies the app works without a connection.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((err) => console.error('Service worker registration failed:', err));
  });

  // skipWaiting()/clients.claim() in sw.js make a NEW service worker take
  // over promptly - but the page already open in the browser keeps running
  // its OLD JavaScript in memory regardless, until something actually
  // reloads it. Without this, someone could sit on a stale, already-fixed
  // bug indefinitely, with every future update silently failing to reach
  // them the same way. reloaded guards against a reload loop - this must
  // only ever fire once per page load, not repeatedly.
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  });
}

setConnectionStatus(navigator.onLine);
window.addEventListener('online', () => setConnectionStatus(true));
window.addEventListener('offline', () => setConnectionStatus(false));

initLockScreen();

/* ------------------------------ business directory ------------------------------ */
// Opened from the Formal / Informal cards. Lists every business in the current
// Summary area, grouped by business name, owner, activity or ward, with search,
// print and CSV. Data comes from get_business_directory (runs as the signed-in
// user, so RLS limits each person to the records they can already see).
const DIR_ACTIVITY_GROUPS = [
  ['Betelnut (buai)', /bu[a]?i|betel|bettle|beetle|betle|daka|mustard/i],
  ['Smoke / tobacco', /brus|burus|smoke|tobac|cigar/i],
  ['Cocoa', /cocoa|cacao|wet ?bean|dry ?bean/i],
  ['Copra / coconut', /copra|coconut|kulau|coconut oil/i],
  ['Coffee', /coffee/i],
  ['Vanilla', /vanilla/i],
  ['Fishing / seafood', /fish|sea ?cucumber|beche|shell|crab|prawn|lobster|seafood/i],
  ['Poultry / livestock', /poultry|chicken|egg|pig|livestock|cattle|goat|duck/i],
  ['Baking / cooked food', /bak|bread|scone|donut|doughnut|cook|food bar|fast ?food|snack|flour|cake|pancake/i],
  ['Sewing / tailoring', /sew|tailor|meri blouse|laplap|cloth/i],
  ['Trade store / canteen', /trade ?store|canteen|store goods|tucker|kiosk|shop/i],
  ['Second-hand clothes', /second ?hand|2nd ?hand|bale/i],
  ['Handicraft / bilum', /craft|bilum|basket|weav|carv|mat\b|mats/i],
  ['Fuel / petrol', /fuel|petrol|diesel|kerosene/i],
  ['Transport / PMV / boat', /pmv|transport|taxi|truck|dinghy|boat|banana boat|vehicle|hire car|bus/i],
  ['Timber / sawmill / building', /saw|timber|carpent|build|join|furniture|blocks/i],
  ['Peanuts', /peanut|galip|nut/i],
  ['Garden produce / vegetables', /garden|vegetable|veggie|produce|taro|kaukau|sweet potato|banana|yam|greens|fruit|cabbage|pumpkin|aibika|corn|tapioca|cassava|watermelon|pineapple|kumu|sugar ?cane/i],
  ['Market / sales (general)', /market|table|roadside|road side|black|sale|sell|vend|paddl|marketing|goods/i],
  ['Services / repairs', /mechanic|repair|barber|hair|phone|charging|carpentry|electric|services|labour|labor|contract/i],
];
function dirActivityGroup(a) {
  if (!a) return 'Not recorded';
  for (const [label, re] of DIR_ACTIVITY_GROUPS) if (re.test(a)) return label;
  return 'Other';
}
// Tidy a name for display and grouping: trim, collapse spaces, title case shouty entries.
function dirNameTidy(s) {
  if (!s) return '';
  let t = String(s).replace(/\s+/g, ' ').trim();
  if (t === t.toUpperCase() || t === t.toLowerCase()) t = t.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase());
  return t;
}
function dirKey(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

const bizDir = { status: null, rows: [], group: 'name', q: '', scope: {} };

async function openBusinessDirectory(status, scope) {
  bizDir.status = status;
  bizDir.scope = scope || {};
  bizDir.group = status === 'formal' ? 'name' : 'activity';
  bizDir.q = '';
  bizDir.rows = [];
  let el = document.getElementById('biz-dir');
  if (!el) {
    el = document.createElement('div');
    el.id = 'biz-dir';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    document.body.appendChild(el);
  }
  document.body.classList.add('dir-open');
  el.hidden = false;
  const label = status === 'formal' ? 'Formal businesses' : 'Informal businesses';
  el.innerHTML = `<div class="dir-head"><div><div class="dir-title">${label}</div><div class="dir-scope">${esc(dirScopeLabel())}</div></div>
    <button class="btn btn-outline dir-close" id="dir-close" aria-label="Close">Close</button></div>
    <div class="dir-body">${skeletonRows ? skeletonRows(6) : 'Loading…'}</div>`;
  $('#dir-close').onclick = closeBusinessDirectory;
  document.addEventListener('keydown', dirEsc);

  const { data, error } = await rpcWithRetry('get_business_directory', {
    p_status: status, p_district: bizDir.scope.district || null, p_llg: bizDir.scope.llg || null, p_ward: bizDir.scope.ward || null,
  });
  if (bizDir.status !== status || el.hidden) return;
  if (error) {
    el.querySelector('.dir-body').innerHTML = `<div class="warn-box">${svgIcon('triangle-alert')} Couldn't load the business list. Check the connection and try again.</div>`;
    return;
  }
  bizDir.rows = (data || []).map((r) => {
    const name = dirNameTidy(r.name);
    const owner = dirNameTidy(status === 'formal' ? r.head : (r.own || r.head));
    const actRaw = status === 'formal' ? [r.act, r.other].filter(Boolean).join(', ') : (r.act || '');
    const tb = r.tb ? ((TURNOVER_BRACKETS.find((b) => b[0] === r.tb) || [])[1] || r.tb) : null;
    const turn = r.turn ? r.turn.replace(/^\s*k\s*/i, '') : null;
    return { ...r, name, owner, tb, turn, head: dirNameTidy(r.head), actRaw, actGroup: status === 'formal' ? (r.act ? r.act.split(', ')[0] : (r.other ? 'Other' : 'Not recorded')) : dirActivityGroup(r.act) };
  });
  renderBusinessDirectory();
}
function dirScopeLabel() {
  const s = bizDir.scope;
  return s.ward ? `${s.ward} ward, ${s.llg}` : s.llg ? `${s.llg} LLG` : s.district ? `${s.district} District` : 'East New Britain (all districts)';
}
function dirEsc(e) { if (e.key === 'Escape') closeBusinessDirectory(); }
function closeBusinessDirectory() {
  const el = document.getElementById('biz-dir');
  if (el) { el.hidden = true; el.innerHTML = ''; }
  document.body.classList.remove('dir-open');
  document.removeEventListener('keydown', dirEsc);
  bizDir.status = null;
}

function dirFiltered() {
  const q = dirKey(bizDir.q);
  if (!q) return bizDir.rows;
  return bizDir.rows.filter((r) => dirKey([r.name, r.owner, r.head, r.actRaw, r.v, r.w, r.l, r.hh].join(' ')).includes(q));
}
function dirGroupKey(r) {
  const g = bizDir.group;
  if (g === 'name') return r.name || '(No business name recorded)';
  if (g === 'owner') return r.owner || '(No owner name recorded)';
  if (g === 'activity') return r.actGroup;
  if (g === 'ward') return `${r.w || 'No ward'}${bizDir.scope.llg ? '' : ' — ' + (r.l || '')}`;
  return '';
}
function dirSort(a, b) {
  const blank = (s) => s.startsWith('(') || s === 'Not recorded' || s === 'Other';
  if (blank(a) !== blank(b)) return blank(a) ? 1 : -1;
  return a.localeCompare(b, 'en', { sensitivity: 'base' });
}

function renderBusinessDirectory() {
  const el = document.getElementById('biz-dir');
  if (!el || el.hidden) return;
  const formal = bizDir.status === 'formal';
  const rows = dirFiltered();
  // Group (names are matched loosely so "JOHN TOBIAS" and "John  Tobias" land together).
  const groups = new Map();
  for (const r of rows) {
    const label = dirGroupKey(r);
    const k = label.startsWith('(') ? label : (bizDir.group === 'name' || bizDir.group === 'owner') ? dirKey(label) : label;
    if (!groups.has(k)) groups.set(k, { label, items: [] });
    groups.get(k).items.push(r);
  }
  const ordered = [...groups.values()].sort((a, b) => bizDir.group === 'activity' ? (b.items.length - a.items.length) || dirSort(a.label, b.label) : dirSort(a.label, b.label));
  const chips = [['name', formal ? 'Business name' : null], ['owner', 'Owner'], ['activity', 'Activity'], ['ward', 'Ward']].filter((c) => c[1]);
  const withName = formal ? bizDir.rows.filter((r) => r.name).length : 0;
  const people = new Set(rows.map((r) => r.id)).size;

  const rowHTML = (r) => {
    const main = bizDir.group === 'name' ? (r.owner || '—') : bizDir.group === 'owner' ? (formal ? (r.name || r.actRaw || '—') : (r.actRaw || '—')) : (formal ? (r.name || r.owner || '—') : (r.owner || '—'));
    const bits = [];
    if ((bizDir.group !== 'activity' || !formal) && r.actRaw) bits.push(esc(r.actRaw));
    if (formal && bizDir.group === 'activity' && r.owner && r.name) bits.push('Owner: ' + esc(r.owner));
    if (!formal && r.head && r.owner && dirKey(r.head) !== dirKey(r.owner)) bits.push('Household: ' + esc(r.head));
    if (formal && r.ipa) bits.push(r.ipa === 'yes' || r.ipa === 'Yes' || r.ipa === 'true' ? 'IPA registered' : 'IPA: ' + esc(r.ipa));
    if (formal && r.tb) bits.push('Turnover: ' + esc(r.tb));
    if (!formal && r.turn) bits.push('K' + esc(r.turn) + ' a month');
    if (!formal && r.yr) bits.push('Since ' + esc(r.yr));
    const place = [r.v, bizDir.group === 'ward' ? null : r.w, bizDir.scope.llg ? null : r.l].filter(Boolean).map(esc).join(', ');
    return `<li class="dir-row" data-id="${esc(r.id)}" tabindex="0">
      <div class="dir-main">${esc(main)}</div>
      <div class="dir-meta">${bits.join(' · ')}</div>
      <div class="dir-place">HH ${esc(r.hh || '—')}${place ? ' · ' + place : ''}</div></li>`;
  };

  const body = `
    <div class="dir-tools no-print">
      <input type="search" id="dir-search" class="dir-search" placeholder="Search name, owner, activity, village…" value="${esc(bizDir.q)}">
      <div class="filter-chips" role="group" aria-label="Group by">${chips.map(([k, l]) => `<button class="chip${bizDir.group === k ? ' active' : ''}" data-dirgroup="${k}">${l}</button>`).join('')}</div>
      <div class="dir-actions"><button class="btn btn-outline" id="dir-print">Print / Save as PDF</button><button class="btn btn-outline" id="dir-csv">Download CSV</button></div>
    </div>
    <div class="dir-count">${fmtNum(rows.length)} ${formal ? 'business' : 'activit'}${formal ? (rows.length === 1 ? '' : 'es') : (rows.length === 1 ? 'y' : 'ies')} in ${fmtNum(ordered.length)} group${ordered.length === 1 ? '' : 's'}${bizDir.q ? ` matching “${esc(bizDir.q)}”` : ''}${formal ? ` · ${fmtNum(withName)} of ${fmtNum(bizDir.rows.length)} have a business name recorded` : ` · from ${fmtNum(people)} household${people === 1 ? '' : 's'}`}</div>
    ${ordered.length ? ordered.map((g) => `<details class="dir-group"${ordered.length <= 12 || bizDir.q ? ' open' : ''}>
        <summary><span class="dir-glabel">${esc(g.label)}</span><span class="dir-gcount">${fmtNum(g.items.length)}</span></summary>
        <ul class="dir-list">${g.items.slice().sort((a, b) => dirSort(a.owner || a.name || '~', b.owner || b.name || '~')).map(rowHTML).join('')}</ul></details>`).join('')
      : `<div class="empty-state">No businesses ${bizDir.q ? 'match that search' : 'recorded in this area'}.</div>`}`;
  const bodyEl = el.querySelector('.dir-body');
  const hadFocus = document.activeElement && document.activeElement.id === 'dir-search';
  bodyEl.innerHTML = body;
  const search = $('#dir-search');
  if (hadFocus) { search.focus(); search.setSelectionRange(search.value.length, search.value.length); }
  let t = null;
  search.addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { bizDir.q = e.target.value; renderBusinessDirectory(); }, 200); });
  bodyEl.querySelectorAll('[data-dirgroup]').forEach((b) => b.onclick = () => { bizDir.group = b.dataset.dirgroup; renderBusinessDirectory(); });
  $('#dir-print').onclick = () => { bodyEl.querySelectorAll('details').forEach((d) => d.open = true); window.print(); };
  $('#dir-csv').onclick = downloadDirectoryCSV;
  bodyEl.querySelectorAll('.dir-row').forEach((li) => {
    const go = () => { const id = li.dataset.id; closeBusinessDirectory(); openDetail(id); };
    li.onclick = go;
    li.onkeydown = (e) => { if (e.key === 'Enter') go(); };
  });
}

function downloadDirectoryCSV() {
  const formal = bizDir.status === 'formal';
  const head = formal
    ? ['Business name', 'Owner / contact', 'Activities', 'IPA registered', 'Turnover bracket', 'Phone', 'Village', 'Ward', 'LLG', 'District', 'Household no.']
    : ['Owner', 'Activity', 'Activity group', 'Monthly turnover (K)', 'Year started', 'Household head', 'Phone', 'Village', 'Ward', 'LLG', 'District', 'Household no.'];
  const rows = dirFiltered().slice().sort((a, b) => dirSort(dirGroupKey(a), dirGroupKey(b)));
  const lines = rows.map((r) => formal
    ? [r.name, r.owner, r.actRaw, r.ipa, r.tb, r.ph, r.v, r.w, r.l, r.d, r.hh]
    : [r.owner, r.actRaw, r.actGroup, r.turn, r.yr, r.head, r.ph, r.v, r.w, r.l, r.d, r.hh]);
  const cell = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = '﻿' + [head, ...lines].map((l) => l.map(cell).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `${formal ? 'Formal' : 'Informal'}-businesses-${dirScopeLabel().replace(/[^A-Za-z0-9]+/g, '-').replace(/-+$/, '')}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ------------------------------ province snapshot ------------------------------ */
// A summary of the summaries: every LLG, district and the province on one
// page, stamped with the date and time the figures were taken from the server.
// Refreshes itself every minute while open, and whenever the app comes back
// into view, so the "as at" time is always the real time of the figures shown.
let snapshotTimer = null, snapshotTick = null, snapshotData = null;
const PNG_TZ = 'Pacific/Port_Moresby';
function fmtPNG(iso, withDay = true) {
  if (!iso) return '—';
  const d = new Date(iso); if (isNaN(d)) return iso;
  const date = d.toLocaleDateString('en-GB', { timeZone: PNG_TZ, weekday: withDay ? 'short' : undefined, day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { timeZone: PNG_TZ, hour: 'numeric', minute: '2-digit' }).toLowerCase();
  return `${date}, ${time}`;
}
function agoText(iso) {
  if (!iso) return 'never';
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60); if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24); return `${d} day${d === 1 ? '' : 's'} ago`;
}
function stopSnapshotTimer() {
  if (snapshotTimer) { clearInterval(snapshotTimer); snapshotTimer = null; }
  if (snapshotTick) { clearInterval(snapshotTick); snapshotTick = null; }
}
function snapshotRows() {
  const byKey = {};
  ((snapshotData && snapshotData.llgs) || []).forEach((r) => { byKey[r.district + '|' + r.llg] = r; });
  return DISTRICTS.map((d) => ({
    district: d,
    llgs: (LLG_BY_DISTRICT[d] || []).map((l) => {
      const r = byKey[d + '|' + l] || {};
      return { district: d, llg: l, total: r.total || 0, households: LLG_HOUSEHOLDS[l] || 0, formal: r.formal || 0, informal: r.informal || 0,
        this_week: r.this_week || 0, today: r.today || 0, last_uploaded: r.last_uploaded || null, last_changed: r.last_changed || null,
        repeated: r.repeated || 0, gaps: r.gaps || 0, no_name: r.no_name || 0, wards: r.wards || 0 };
    }),
  }));
}
function sumRows(list) {
  const t = { total: 0, households: 0, formal: 0, informal: 0, this_week: 0, today: 0, repeated: 0, gaps: 0, no_name: 0, last_uploaded: null, lastLlg: '' };
  list.forEach((r) => {
    ['total', 'households', 'formal', 'informal', 'this_week', 'today', 'repeated', 'gaps', 'no_name'].forEach((k) => { t[k] += r[k] || 0; });
    if (r.last_uploaded && (!t.last_uploaded || r.last_uploaded > t.last_uploaded)) { t.last_uploaded = r.last_uploaded; t.lastLlg = r.llg; }
  });
  return t;
}
const pctOf = (a, b) => (b ? Math.round((a / b) * 100) : 0);
async function renderSnapshot(silent) {
  const c = $('#snapshot-content');
  if (!silent || !snapshotData) c.innerHTML = skeletonRows(6);
  const { data, error } = await rpcWithRetry('get_province_snapshot', {});
  if (currentView !== 'snapshot') return;
  if (error || !data) {
    if (!snapshotData) {
      c.innerHTML = `<div class="empty-state"><div class="icon">${svgIcon('triangle-alert', 'warn')}</div><p>Could not load the snapshot — check your connection.</p><button class="btn btn-outline" id="btn-snapshot-retry">Try again</button></div>`;
      $('#btn-snapshot-retry').onclick = () => renderSnapshot();
    } else toast('Could not refresh — showing the last figures');
    return;
  }
  snapshotData = data;
  drawSnapshot();
  stopSnapshotTimer();
  snapshotTimer = setInterval(() => { if (currentView === 'snapshot' && document.visibilityState === 'visible') renderSnapshot(true); }, 60000);
  snapshotTick = setInterval(() => { const el = $('#snap-ago'); if (el && snapshotData) el.textContent = agoText(snapshotData.as_of); }, 15000);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && currentView === 'snapshot') renderSnapshot(true); });

function drawSnapshot() {
  const groups = snapshotRows();
  const all = groups.flatMap((g) => g.llgs);
  const P = sumRows(all);
  const weekAgo = Date.now() - 7 * 864e5;
  const stale = all.filter((r) => r.total > 0 && r.last_uploaded && new Date(r.last_uploaded).getTime() < weekAgo).length;
  const notStarted = all.filter((r) => r.total === 0).map((r) => r.llg);
  const checks = (r) => {
    const bits = [];
    if (r.repeated) bits.push(`${fmtNum(r.repeated)} repeated`);
    if (r.gaps) bits.push(`${fmtNum(r.gaps)} gaps`);
    return bits.length ? `<span class="snap-flag">${bits.join(' · ')}</span>` : (r.total ? '<span class="snap-ok">OK</span>' : '—');
  };
  const pctCell = (a, b) => b ? `<span class="snap-pct">${pctOf(a, b)}%</span><span class="snap-bar"><i style="width:${Math.min(100, pctOf(a, b))}%"></i></span>` : '—';
  const lastCell = (iso) => {
    if (!iso) return '—';
    const old = new Date(iso).getTime() < weekAgo;
    return `<span class="${old ? 'snap-stale' : ''}" title="${esc(fmtPNG(iso))}">${esc(fmtPNG(iso, false))}</span>`;
  };
  const head = `<tr><th>LLG</th><th>Reached</th><th>Households</th><th>Progress</th><th>Formal</th><th>Informal</th><th>This week</th><th>Last upload</th><th>Checks</th><th class="no-print"></th></tr>`;
  const row = (r, cls, name) => `<tr class="${cls || ''}"${!cls ? ` data-snap-llg="${esc(r.llg)}" data-snap-district="${esc(r.district)}"` : ''}>
    <td class="${cls ? '' : 'llg'}">${name || esc(r.llg)}</td><td>${fmtNum(r.total)}</td><td>${fmtNum(r.households)}</td><td>${pctCell(r.total, r.households)}</td>
    <td>${fmtNum(r.formal)}</td><td>${fmtNum(r.informal)}</td><td>${r.this_week ? fmtNum(r.this_week) : '—'}</td><td>${lastCell(r.last_uploaded)}</td><td>${checks(r)}</td>
    <td class="no-print">${!cls ? `<button class="snap-rpt-btn" data-rpt-llg="${esc(r.llg)}" title="Open the report for ${esc(r.llg)}">Report</button>` : (cls === 'sub' && r.district ? `<button class="snap-rpt-btn" data-rpt-district="${esc(r.district)}" title="Print reports for every LLG in ${esc(r.district)}">All</button>` : '')}</td></tr>`;

  let html = `<div class="print-header"><div class="ph-row">
      <div class="ph-seal"><img src="logo.svg" alt="ENB logo"></div>
      <div>
        <div style="font-size:10px; color:var(--text-muted); letter-spacing:.04em; text-transform:uppercase;">East New Britain Provincial Administration</div>
        <div class="ph-title">Division of Commerce &amp; Industry — Economic &amp; MSME Survey: Province Snapshot</div>
        <div class="ph-sub">Figures as at ${esc(fmtPNG(snapshotData.as_of))}</div>
      </div>
    </div></div>
    <div class="snap-asof no-print">
      <div class="lbl">Figures as at</div>
      <div class="when">${esc(fmtPNG(snapshotData.as_of))}</div>
      <div class="sub">Live from HQ · refreshed <span id="snap-ago">${agoText(snapshotData.as_of)}</span> · updates every minute while open</div>
    </div>
    <div class="snap-actions no-print">
      <button class="btn btn-outline" id="btn-snap-refresh">Refresh now</button>
      <button class="btn btn-outline" id="btn-snap-print">Print / Save as PDF</button>
      <button class="btn btn-outline" id="btn-snap-csv">Download CSV</button>
      <button class="btn btn-primary" id="btn-snap-allrpt">All LLG reports (PDF)</button>
    </div>
    <div class="snap-kpis">
      <div class="snap-kpi"><div class="v">${fmtNum(P.total)}</div><div class="k">Households reached</div><div class="s">of ${fmtNum(P.households)} · ${pctOf(P.total, P.households)}%</div></div>
      <div class="snap-kpi"><div class="v">${fmtNum(P.formal)}</div><div class="k">Formal businesses</div></div>
      <div class="snap-kpi"><div class="v">${fmtNum(P.informal)}</div><div class="k">Informal sector</div></div>
      <div class="snap-kpi"><div class="v">${fmtNum(P.this_week)}</div><div class="k">Uploaded this week</div><div class="s">${fmtNum(P.today)} today</div></div>
      <div class="snap-kpi"><div class="v" style="font-size:15px;"><span class="no-print">${esc(agoText(P.last_uploaded))}</span><span class="print-only-inline">${esc(fmtPNG(P.last_uploaded, false))}</span></div><div class="k">Last upload</div><div class="s">${esc(P.lastLlg || '—')}</div></div>
    </div>`;
  groups.forEach((g) => {
    const T = sumRows(g.llgs);
    html += `<div class="snap-district">
      <h3>${esc(g.district)} District</h3>
      ${householdProgressHTML(T.total, T.households)}
      <div class="snap-wrap"><table class="snap-table"><thead>${head}</thead><tbody>
      ${g.llgs.map((r) => row(r)).join('')}
      ${row({ ...T, district: g.district }, 'sub', `${esc(g.district)} total`)}
      </tbody></table></div></div>`;
  });
  html += `<div class="snap-district"><h3>East New Britain Province</h3><div class="snap-wrap"><table class="snap-table"><thead>${head.replace('<th>LLG</th>', '<th>District</th>')}</thead><tbody>
    ${groups.map((g) => { const T = sumRows(g.llgs); return row({ ...T, district: g.district }, 'sub', esc(g.district)); }).join('')}
    ${row(P, 'prov', 'Province total')}
    </tbody></table></div></div>
    <div class="snap-note">Reached = records at HQ after duplicate cleanup. Households = Division totals per LLG. Last upload in orange = nothing new for more than 7 days${stale ? ` (${stale} LLG${stale === 1 ? '' : 's'})` : ''}. ${notStarted.length ? `No records yet: ${esc(notStarted.join(', '))}. ` : ''}Checks: repeated = household numbers used more than once in a ward; gaps = numbers skipped within a ward. Tap an LLG to open its Summary.</div>`;
  const c = $('#snapshot-content');
  c.innerHTML = `<div class="snap-page">${html}</div>`;
  $('#btn-snap-refresh').onclick = () => renderSnapshot(true).then(() => toast('Snapshot updated'));
  $('#btn-snap-print').onclick = printSnapshot;
  $('#btn-snap-csv').onclick = downloadSnapshotCSV;
  $all('[data-snap-llg]', c).forEach((tr) => {
    tr.classList.add('clickable');
    tr.onclick = (e) => { if (e.target.closest('.snap-rpt-btn')) return; stopSnapshotTimer(); goToSummary({ district: tr.dataset.snapDistrict, llg: tr.dataset.snapLlg }); };
  });
  $all('[data-rpt-llg]', c).forEach((b) => { b.onclick = (e) => { e.stopPropagation(); openLlgReport(b.dataset.rptLlg); }; });
  $all('[data-rpt-district]', c).forEach((b) => { b.onclick = (e) => { e.stopPropagation(); printAllLlgReports(b.dataset.rptDistrict); }; });
  $('#btn-snap-allrpt').onclick = () => printAllLlgReports(null);
}
function downloadSnapshotCSV() {
  const groups = snapshotRows();
  const head = ['District', 'LLG', 'Households reached', 'Total households', 'Progress %', 'Formal', 'Informal', 'Uploaded this week', 'Last upload (PNG time)', 'Repeated numbers', 'Number gaps'];
  const line = (d, l, r) => [d, l, r.total, r.households, pctOf(r.total, r.households), r.formal, r.informal, r.this_week, r.last_uploaded ? fmtPNG(r.last_uploaded, false) : '', r.repeated, r.gaps];
  const rows = [];
  groups.forEach((g) => { g.llgs.forEach((r) => rows.push(line(g.district, r.llg, r))); rows.push(line(g.district, 'District total', sumRows(g.llgs))); });
  rows.push(line('Province', 'Province total', sumRows(groups.flatMap((g) => g.llgs))));
  const cell = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = '﻿' + [[`Province Snapshot as at ${fmtPNG(snapshotData.as_of)}`], [], head, ...rows].map((l) => l.map(cell).join(',')).join('\r\n');
  const stamp = new Date(snapshotData.as_of).toLocaleString('sv-SE', { timeZone: PNG_TZ }).slice(0, 16).replace(/[: ]/g, '-');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `Province-Snapshot-${stamp}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$('#btn-open-snapshot').addEventListener('click', () => switchView('snapshot'));
$('#btn-snapshot-back').addEventListener('click', () => switchView('dashboard'));

// Prints the snapshot from its own clean page (in a hidden frame) instead of the
// app screen, so nothing from the app layout - the sidebar, the screen widths,
// the browser's zoom - can push the table off the paper.
function printSnapshot() {
  if (!snapshotData) return;
  const groups = snapshotRows();
  const all = groups.flatMap((g) => g.llgs);
  const P = sumRows(all);
  const weekAgo = Date.now() - 7 * 864e5;
  const checks = (r) => [r.repeated ? `${fmtNum(r.repeated)} repeated` : '', r.gaps ? `${fmtNum(r.gaps)} gaps` : ''].filter(Boolean).join(' · ') || (r.total ? 'OK' : '—');
  const last = (iso) => iso ? `<span class="${new Date(iso).getTime() < weekAgo ? 'stale' : ''}">${esc(fmtPNG(iso, false))}</span>` : '—';
  const head = (first) => `<tr><th class="l">${first}</th><th>Reached</th><th>Households</th><th>Progress</th><th>Formal</th><th>Informal</th><th>This week</th><th class="lu">Last upload</th><th class="ck">Checks</th></tr>`;
  const row = (r, name, cls) => `<tr class="${cls || ''}"><td class="l">${name}</td><td>${fmtNum(r.total)}</td><td>${fmtNum(r.households)}</td><td>${r.households ? pctOf(r.total, r.households) + '%' : '—'}</td><td>${fmtNum(r.formal)}</td><td>${fmtNum(r.informal)}</td><td>${r.this_week ? fmtNum(r.this_week) : '—'}</td><td class="lu">${last(r.last_uploaded)}</td><td class="ck">${checks(r)}</td></tr>`;
  const tables = groups.map((g) => {
    const T = sumRows(g.llgs);
    return `<section><h2>${esc(g.district)} District <span>${fmtNum(T.total)} of ${fmtNum(T.households)} households · ${pctOf(T.total, T.households)}%</span></h2>
      <table><thead>${head('LLG')}</thead><tbody>${g.llgs.map((r) => row(r, esc(r.llg))).join('')}${row(T, `${esc(g.district)} total`, 'sub')}</tbody></table></section>`;
  }).join('');
  const prov = `<section><h2>East New Britain Province</h2><table><thead>${head('District')}</thead><tbody>
    ${groups.map((g) => row(sumRows(g.llgs), esc(g.district))).join('')}${row(P, 'Province total', 'tot')}</tbody></table></section>`;
  const doc = `<!doctype html><html><head><meta charset="utf-8"><title>Province Snapshot ${esc(fmtPNG(snapshotData.as_of, false))}</title>
<style>
@page{size:A4 landscape; margin:10mm;}
*{box-sizing:border-box;}
body{margin:0; font-family:Arial, Helvetica, sans-serif; color:#222; font-size:10px;}
header{display:flex; align-items:center; gap:10px; border-bottom:2px solid #153F38; padding-bottom:8px; margin-bottom:10px;}
header img{width:40px; height:40px;}
header .org{font-size:9px; text-transform:uppercase; letter-spacing:.04em; color:#666;}
header .t{font-size:15px; font-weight:bold; color:#0A231F;}
header .asof{font-size:11px; margin-top:2px;}
.kpis{display:flex; gap:6px; margin-bottom:10px;}
.kpi{flex:1; border:1px solid #ccc; border-radius:5px; padding:6px 8px;}
.kpi b{display:block; font-size:15px; color:#0A231F;}
.kpi span{color:#555;}
section{break-inside:avoid; page-break-inside:avoid; margin-bottom:10px;}
h2{font-size:12px; margin:0 0 4px; color:#0A231F; display:flex; justify-content:space-between;}
h2 span{font-weight:normal; color:#555; font-size:10px;}
table{width:100%; border-collapse:collapse; table-layout:fixed;}
th, td{border-bottom:1px solid #ddd; padding:3px 4px; text-align:right; font-size:10px;}
th{font-size:8.5px; text-transform:uppercase; color:#555; border-bottom:1px solid #999;}
th.lu, td.lu{width:15%; white-space:nowrap;}
th.l, td.l{text-align:left; width:17%;}
th.ck, td.ck{width:17%;}
tr.sub td{font-weight:bold; background:#f2ece0;}
tr.tot td{font-weight:bold; background:#e3eeea;}
.stale{color:#8A4A05; font-weight:bold;}
.note{font-size:8.5px; color:#555;}
*{-webkit-print-color-adjust:exact; print-color-adjust:exact;}
</style></head><body>
<header><img src="${location.origin}${location.pathname.replace(/[^/]*$/, '')}logo.svg" alt=""><div>
<div class="org">East New Britain Provincial Administration · Division of Commerce &amp; Industry</div>
<div class="t">Economic &amp; MSME Survey — Province Snapshot</div>
<div class="asof">Figures as at <b>${esc(fmtPNG(snapshotData.as_of))}</b> (live from Provincial HQ)</div></div></header>
<div class="kpis">
<div class="kpi"><b>${fmtNum(P.total)}</b><span>Households reached of ${fmtNum(P.households)} · ${pctOf(P.total, P.households)}%</span></div>
<div class="kpi"><b>${fmtNum(P.formal)}</b><span>Formal businesses</span></div>
<div class="kpi"><b>${fmtNum(P.informal)}</b><span>Informal sector</span></div>
<div class="kpi"><b>${fmtNum(P.this_week)}</b><span>Uploaded this week · ${fmtNum(P.today)} today</span></div>
<div class="kpi"><b>${esc(fmtPNG(P.last_uploaded, false))}</b><span>Last upload · ${esc(P.lastLlg || '—')}</span></div>
</div>
${tables}${prov}
<p class="note">Reached = records at HQ after duplicate cleanup. Households = Division totals per LLG. Last upload in bold orange = nothing new for more than 7 days. Repeated = household numbers used more than once in a ward; gaps = numbers skipped within a ward.</p>
</body></html>`;
  const old = document.getElementById('snap-print-frame'); if (old) old.remove();
  const f = document.createElement('iframe');
  f.id = 'snap-print-frame';
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed; right:0; bottom:0; width:0; height:0; border:0; visibility:hidden;';
  document.body.appendChild(f);
  const w = f.contentWindow;
  w.document.open(); w.document.write(doc); w.document.close();
  let printed = false;
  const go = () => { if (printed) return; printed = true; try { w.focus(); w.print(); } catch (e) { window.print(); } };
  const img = w.document.querySelector('img');
  if (img && !img.complete) { img.onload = img.onerror = () => setTimeout(go, 50); setTimeout(go, 1500); } else setTimeout(go, 100);
}

/* ------------------------------ LLG reports ------------------------------ */
// One report per LLG, built from the live figures with the date and time on it:
// ward table, missing and repeated household numbers (with names so the BDO can
// tell records apart), odd numbers, and a ready-to-send WhatsApp message.
// The data comes from get_llg_report, which only answers signed-in HQ staff
// (or a district account, for its own district) because it lists names.
const RPT_CSS = `
.rpt{font-family:Arial, Helvetica, sans-serif; color:#222; font-size:11px; background:#fff; line-height:1.35;}
.rpt header{display:flex; align-items:center; gap:10px; border-bottom:2px solid #153F38; padding-bottom:8px; margin-bottom:10px;}
.rpt header img{width:40px; height:40px;}
.rpt .org{font-size:9px; text-transform:uppercase; letter-spacing:.04em; color:#666;}
.rpt .t{font-size:16px; font-weight:bold; color:#0A231F;}
.rpt .asof{font-size:11px; margin-top:2px;}
.rpt .kpis{display:flex; gap:6px; margin:0 0 10px; flex-wrap:wrap;}
.rpt .kpi{flex:1; min-width:110px; border:1px solid #ccc; border-radius:5px; padding:6px 8px;}
.rpt .kpi b{display:block; font-size:15px; color:#0A231F;}
.rpt .kpi span{color:#555; font-size:10px;}
.rpt h3{font-size:12.5px; color:#0A231F; margin:14px 0 4px;}
.rpt p.lead{margin:0 0 6px; color:#444;}
.rpt table{width:100%; border-collapse:collapse;}
.rpt th, .rpt td{border-bottom:1px solid #ddd; padding:3px 5px; text-align:left; vertical-align:top; font-size:10.5px;}
.rpt th{font-size:9px; text-transform:uppercase; color:#555; border-bottom:1px solid #999;}
.rpt td.num, .rpt th.num{text-align:right; white-space:nowrap;}
.rpt tr.warn td{background:#FDF1DC;}
.rpt tr.none td{color:#8A4A05;}
.rpt .ok{color:#1E7B4B; font-weight:bold;}
.rpt .muted{color:#777;}
.rpt ul{margin:4px 0 0 16px; padding:0;}
.rpt li{margin:2px 0;}
.rpt .howto{border:1px solid #ccc; border-radius:5px; padding:8px 10px; margin-top:12px; font-size:10.5px;}
.rpt .rpt-page{page-break-after:always; break-after:page;}
.rpt .rpt-page:last-child{page-break-after:auto; break-after:auto;}
`;
function compressRanges(nums) {
  const a = (nums || []).filter((x) => x != null).map(Number).sort((x, y) => x - y);
  const out = []; let i = 0;
  while (i < a.length) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; out.push(j > i + 1 ? `${a[i]}–${a[j]}` : j === i + 1 ? `${a[i]}, ${a[j]}` : `${a[i]}`); i = j + 1; }
  return out.join(', ');
}
function llgReportModel(L, asOf) {
  const official = WARDS_BY_LLG[L.llg] || [];
  const byWard = {}; (L.wards || []).forEach((w) => { byWard[(w.ward || '').toLowerCase()] = w; });
  const rows = official.map((name) => byWard[name.toLowerCase()] ? { ...byWard[name.toLowerCase()], ward: name } : { ward: name, records: 0, missing: [], max: null, last_upload: null });
  (L.wards || []).forEach((w) => { if (!official.some((o) => o.toLowerCase() === (w.ward || '').toLowerCase())) rows.push({ ...w, ward: w.ward || '(no ward)', unofficial: true }); });
  const repByWard = {};
  (L.repeated || []).forEach((r) => { const k = r.ward || '(no ward)'; (repByWard[k] = repByWard[k] || {}); (repByWard[k][r.n] = repByWard[k][r.n] || []).push(r); });
  rows.forEach((w) => { w.repeatedNums = Object.keys(repByWard[w.ward] || {}).map(Number).sort((x, y) => x - y); });
  const households = LLG_HOUSEHOLDS[L.llg] || 0;
  return { ...L, asOf, rows, repByWard, households, notStarted: rows.filter((w) => !w.records).map((w) => w.ward),
    missingTotal: rows.reduce((s, w) => s + (w.missing || []).length, 0), repeatedTotal: (L.repeated || []).length };
}
function llgReportHTML(M, interactive) {
  const pct = M.households ? Math.round((M.total / M.households) * 100) : null;
  const wardRow = (w) => {
    const miss = (w.missing || []).length ? compressRanges(w.missing) : '';
    const rep = w.repeatedNums.length ? compressRanges(w.repeatedNums) : '';
    const cls = !w.records ? 'none' : (miss || rep || (w.stray || []).length) ? 'warn' : '';
    return `<tr class="${cls}"><td>${esc(w.ward)}${w.unofficial ? ' <span class="muted">(not on ward list)</span>' : ''}</td>
      <td class="num">${w.records ? fmtNum(w.records) : '—'}</td><td class="num">${w.max ? `1–${w.max}` : '—'}</td>
      <td>${!w.records ? 'Not started' : (miss || '<span class="ok">None</span>')}</td><td>${rep}</td>
      <td class="num">${w.last_upload ? esc(fmtPNG(w.last_upload, false)) : '—'}</td></tr>`;
  };
  const repSections = Object.keys(M.repByWard).sort().map((ward) => {
    const groups = M.repByWard[ward];
    const items = Object.keys(groups).map(Number).sort((x, y) => x - y).map((n) => `<tr><td>${esc(ward)}</td><td class="num">${n}</td><td>${groups[n].map((r) => `${esc(r.name || '(no name)')} — ${esc(r.village || 'no village')}, entered ${esc(fmtPNG(r.entered, false).replace(/,.*$/, ''))}${r.hh !== String(n) ? ` (typed as “${esc(r.hh)}”)` : ''}`).join('<br>')}${interactive && groups[n].every((r) => r.id) ? `<div><button class="rpt-merge" data-merge-ids="${esc(groups[n].map((r) => r.id).join(','))}">Compare &amp; merge</button></div>` : ''}</td></tr>`).join('');
    return items;
  }).join('');
  const odd = (M.odd_numbers || []).map((o) => `<tr><td>${esc(o.ward || '(no ward)')}</td><td>“${esc(o.hh || '(blank)')}”</td><td>${esc(o.name || '(no name)')} — ${esc(o.village || 'no village')}</td></tr>`).join('');
  const stray = M.rows.filter((w) => (w.stray || []).length).map((w) => `<li>${esc(w.ward)}: ${w.stray.join(', ')} — much higher than the rest of the ward's numbers. Check if typed wrong.</li>`).join('');
  return `<div class="rpt-page">
<header><img src="${location.origin}${location.pathname.replace(/[^/]*$/, '')}logo.svg" alt=""><div>
<div class="org">East New Britain Provincial Administration · Division of Commerce &amp; Industry</div>
<div class="t">${esc(M.llg)} — Survey progress report</div>
<div class="asof">${esc(M.district || '')} District · Figures as at <b>${esc(fmtPNG(M.asOf))}</b></div></div></header>
<div class="kpis">
<div class="kpi"><b>${fmtNum(M.total)}</b><span>Households at HQ${M.households ? ` of ${fmtNum(M.households)} · ${pct}%` : ''}</span></div>
<div class="kpi"><b>${M.rows.filter((w) => w.records).length} of ${M.rows.length}</b><span>Wards with records</span></div>
<div class="kpi"><b>${fmtNum(M.missingTotal)}</b><span>Missing household numbers</span></div>
<div class="kpi"><b>${fmtNum(M.repeatedTotal)}</b><span>Records sharing a number</span></div>
<div class="kpi"><b>${M.last_upload ? esc(fmtPNG(M.last_upload, false)) : '—'}</b><span>Last upload</span></div>
</div>
<h3>Ward by ward</h3>
<table><thead><tr><th>Ward</th><th class="num">Records</th><th class="num">Numbers</th><th>Missing numbers</th><th>Used twice</th><th class="num">Last upload</th></tr></thead>
<tbody>${M.rows.map(wardRow).join('')}</tbody></table>
${repSections ? `<h3>Please check: household numbers used more than once</h3><p class="lead">If it is the same household entered twice, tell HQ which copy to remove. If they are different households, give one of them a new number.</p>
<table><thead><tr><th>Ward</th><th class="num">No.</th><th>Records with this number</th></tr></thead><tbody>${repSections}</tbody></table>` : ''}
${odd ? `<h3>Please check: household numbers typed wrong</h3><table><thead><tr><th>Ward</th><th>Entered as</th><th>Household</th></tr></thead><tbody>${odd}</tbody></table>` : ''}
${stray ? `<h3>Please check: numbers far out of range</h3><ul>${stray}</ul>` : ''}
${!repSections && !odd && !stray && !M.missingTotal ? '<p class="ok" style="margin-top:10px;">No missing, repeated or odd household numbers found.</p>' : ''}
<div class="howto"><b>How to fix:</b> to correct a number or ward, open the record in the LLG app → Edit → correct it → Save → Transfer → Upload. If a record should be removed, don't delete it on the laptop (that doesn't remove it at HQ) — send the ward and number to HQ. After HQ makes changes, do Transfer → Resync all with HQ.</div>
</div>`;
}
function llgReportMessage(M) {
  const lines = [`${M.llg} survey update (as at ${fmtPNG(M.asOf)})`, '',
    `HQ has ${fmtNum(M.total)} households${M.households ? ` of ${fmtNum(M.households)} (${Math.round((M.total / M.households) * 100)}%)` : ''}.`];
  const miss = M.rows.filter((w) => w.records && (w.missing || []).length);
  if (miss.length) { lines.push('', 'Missing household numbers:'); miss.forEach((w) => lines.push(`• ${w.ward}: ${compressRanges(w.missing)}`)); }
  const rep = M.rows.filter((w) => w.repeatedNums.length);
  if (rep.length) { lines.push('', 'Numbers used more than once (please check):'); rep.forEach((w) => lines.push(`• ${w.ward}: ${compressRanges(w.repeatedNums)}`)); }
  if ((M.odd_numbers || []).length) { lines.push('', 'Household numbers typed wrong:'); M.odd_numbers.forEach((o) => lines.push(`• ${o.ward || '(no ward)'}: "${o.hh || ''}"${o.name ? ` (${o.name})` : ''}`)); }
  if (M.notStarted.length) lines.push('', `No records yet: ${M.notStarted.join(', ')}.`);
  if (!miss.length && !rep.length && !(M.odd_numbers || []).length) lines.push('', 'No missing or repeated household numbers. Well done.');
  lines.push('', 'Full report attached. After HQ makes any changes, please do Transfer → Resync all with HQ. Thank you.');
  return lines.join('\n');
}
function printReportDoc(title, bodyHTML) {
  const doc = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:A4 portrait; margin:12mm;} body{margin:0;} *{-webkit-print-color-adjust:exact; print-color-adjust:exact; box-sizing:border-box;} ${RPT_CSS}</style></head><body><div class="rpt">${bodyHTML}</div></body></html>`;
  const old = document.getElementById('rpt-print-frame'); if (old) old.remove();
  const f = document.createElement('iframe');
  f.id = 'rpt-print-frame'; f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed; right:0; bottom:0; width:0; height:0; border:0; visibility:hidden;';
  document.body.appendChild(f);
  const w = f.contentWindow;
  w.document.open(); w.document.write(doc); w.document.close();
  let printed = false;
  const go = () => { if (printed) return; printed = true; try { w.focus(); w.print(); } catch (e) { window.print(); } };
  const img = w.document.querySelector('img');
  if (img && !img.complete) { img.onload = img.onerror = () => setTimeout(go, 50); setTimeout(go, 1500); } else setTimeout(go, 100);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed; opacity:0;'; document.body.appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } t.remove(); return ok;
  }
}
function ensureReportStyles() {
  if (document.getElementById('rpt-styles')) return;
  const s = document.createElement('style'); s.id = 'rpt-styles'; s.textContent = RPT_CSS; document.head.appendChild(s);
}
function closeLlgReport() {
  const el = document.getElementById('llg-report'); if (el) { el.hidden = true; el.innerHTML = ''; }
  document.body.classList.remove('dir-open');
  document.removeEventListener('keydown', rptEsc);
}
function rptEsc(e) { if (e.key === 'Escape') closeLlgReport(); }
async function openLlgReport(llg) {
  ensureReportStyles();
  let el = document.getElementById('llg-report');
  if (!el) { el = document.createElement('div'); el.id = 'llg-report'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  el.hidden = false; document.body.classList.add('dir-open'); document.addEventListener('keydown', rptEsc);
  el.innerHTML = `<div class="dir-head"><div><div class="dir-title">${esc(llg)}</div><div class="dir-scope">Survey progress report</div></div><button class="btn btn-outline dir-close" id="rpt-close">Close</button></div>
    <div class="dir-body">${skeletonRows(6)}</div>`;
  $('#rpt-close').onclick = closeLlgReport;
  const { data, error } = await rpcWithRetry('get_llg_report', { p_llg: llg });
  if (el.hidden) return;
  const body = el.querySelector('.dir-body');
  if (error || !data) { body.innerHTML = `<div class="warn-box">${svgIcon('triangle-alert')} Couldn't load the report. Check the connection and try again.</div>`; return; }
  const L = (data.llgs || [])[0] || { llg, district: Object.keys(LLG_BY_DISTRICT).find((d) => (LLG_BY_DISTRICT[d] || []).includes(llg)), total: 0, wards: [], repeated: [], odd_numbers: [] };
  const M = llgReportModel(L, data.as_of);
  const msg = llgReportMessage(M);
  body.innerHTML = `<div class="dir-actions no-print" style="margin-bottom:12px;">
      <button class="btn btn-primary" id="rpt-print">Print / Save as PDF</button>
      <button class="btn btn-outline" id="rpt-copy">Copy WhatsApp message</button>
      ${navigator.share ? '<button class="btn btn-outline" id="rpt-share">Share message</button>' : ''}
    </div>
    <div class="rpt rpt-sheet">${llgReportHTML(M, true)}</div>
    <h3 style="margin:18px 0 6px; font-size:14px;">WhatsApp message</h3>
    <pre class="rpt-msg">${esc(msg)}</pre>`;
  $('#rpt-print').onclick = () => printReportDoc(`${llg} report ${fmtPNG(M.asOf, false)}`, llgReportHTML(M));
  $('#rpt-copy').onclick = async () => toast((await copyText(msg)) ? 'Message copied — paste it into WhatsApp' : 'Could not copy — select the text and copy it');
  const sh = $('#rpt-share'); if (sh) sh.onclick = () => navigator.share({ text: msg }).catch(() => {});
  $all('.rpt-merge', body).forEach((b) => { b.onclick = () => openMergeCompare(b.dataset.mergeIds.split(','), { onDone: () => openLlgReport(llg) }); });
}
async function printAllLlgReports(district) {
  ensureReportStyles();
  toast(district ? `Preparing reports for ${district}…` : 'Preparing all LLG reports…');
  const { data, error } = await rpcWithRetry('get_llg_report', { p_llg: null });
  if (error || !data) { toast('Could not load the reports — check the connection'); return; }
  const byLlg = {}; (data.llgs || []).forEach((L) => { byLlg[L.llg] = L; });
  const ds = district ? [district] : DISTRICTS;
  const pages = [];
  ds.forEach((d) => (LLG_BY_DISTRICT[d] || []).forEach((llg) => {
    const L = byLlg[llg] || { llg, district: d, total: 0, wards: [], repeated: [], odd_numbers: [] };
    pages.push(llgReportHTML(llgReportModel({ ...L, district: L.district || d }, data.as_of)));
  }));
  printReportDoc(`${district ? district + ' District' : 'All'} LLG reports ${fmtPNG(data.as_of, false)}`, pages.join(''));
}

/* ------------------------------ merge duplicates (HQ only) ------------------------------ */
// Compare two or more copies of the same household side by side, pick the one
// to keep, and merge. The server (merge_records) only lets HQ staff do this,
// backs up every record first, copies across anything only the other copies
// have, hides the copies and records who merged them, when and why.
// Removed copies can be brought back from Transfer -> Deleted Records.
function countFilled(v) {
  if (v == null || v === '' || v === false) return 0;
  if (Array.isArray(v)) return v.reduce((s, x) => s + countFilled(x), 0);
  if (typeof v === 'object') return Object.entries(v).reduce((s, [k, x]) => s + (['id', 'createdAt', 'updatedAt', 'syncedAt', '_uploadedAt', 'dedupe'].includes(k) ? 0 : countFilled(x)), 0);
  return 1;
}
function mergeSummary(row) {
  const d = row.data || {}; const loc = d.location || {}; const b = d.business || {}; const emp = d.employment || {};
  const fixed = (d.cashCrops && d.cashCrops.fixed) || {};
  const crops = Object.keys(fixed).filter((c) => fixed[c] && (fixed[c].blocks || fixed[c].trees)).length + (((d.cashCrops || {}).others) || []).length;
  const status = row.business_status || d.businessStatus || '—';
  return [
    ['Household no.', loc.householdNo || row.household_no || '—'],
    ['Ward', loc.ward || row.ward || '—'],
    ['Village', loc.village || '—'],
    ['Household head', loc.contactPerson || '—'],
    ['Mobile', loc.mobile || '—'],
    ['Date collected', loc.dateCollected ? fmtDate(loc.dateCollected) : '—'],
    ['Business status', status === 'formal' ? 'Formal' : status === 'informal' ? 'Informal' : status === 'none' ? 'No business' : status],
    ['Business name', b.name || '—'],
    ['Employed / unemployed members', `${(emp.employedMembers || []).length} / ${(emp.unemployedMembers || []).length}`],
    ['Informal activities', String(((d.informal || {}).entries || []).length)],
    ['Cash crops recorded', String(crops)],
    ['Fields filled in', String(countFilled(d))],
    ['Entered', row.created_at ? fmtPNG(row.created_at, false) : '—'],
  ];
}
function mergeDialog() {
  let el = document.getElementById('merge-dlg');
  if (!el) { el = document.createElement('div'); el.id = 'merge-dlg'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  el.hidden = false; document.body.classList.add('dir-open');
  return el;
}
function closeMergeDialog() {
  const el = document.getElementById('merge-dlg'); if (el) { el.hidden = true; el.innerHTML = ''; }
  if (!document.querySelector('#llg-report:not([hidden]), #biz-dir:not([hidden])')) document.body.classList.remove('dir-open');
}
async function openMergeCompare(ids, opts = {}) {
  const el = mergeDialog();
  el.innerHTML = `<div class="dir-head"><div><div class="dir-title">Compare &amp; merge</div><div class="dir-scope">Same household entered more than once</div></div><button class="btn btn-outline dir-close" id="merge-close">Cancel</button></div><div class="dir-body">${skeletonRows(4)}</div>`;
  $('#merge-close').onclick = closeMergeDialog;
  const { data, error } = await sb.from('msme_records').select('id, household_no, ward, llg, business_status, created_at, data').in('id', ids).is('deleted_at', null);
  const body = el.querySelector('.dir-body');
  if (error) { body.innerHTML = `<div class="warn-box">${svgIcon('triangle-alert')} Couldn't load the records. Check the connection and try again.</div>`; return; }
  const rows = (data || []).sort((x, y) => (x.created_at || '').localeCompare(y.created_at || ''));
  if (rows.length < 2) { body.innerHTML = `<div class="warn-box">Only ${rows.length} of these records still exist — the other has already been merged or removed. Refresh the report.</div>`; return; }
  const sums = rows.map(mergeSummary);
  let keep = rows.reduce((best, r, i) => (countFilled(r.data) > countFilled(rows[best].data) ? i : best), 0);
  const labels = sums[0].map((x) => x[0]);
  const differs = labels.map((_, li) => new Set(sums.map((s) => String(s[li][1]).toLowerCase().trim())).size > 1);
  const draw = () => {
    body.innerHTML = `<p class="lead" style="margin:0 0 10px; color:var(--text-muted); font-size:13px;">Choose the copy to keep. Anything filled in only on the other ${rows.length > 2 ? 'copies' : 'copy'} is copied into it, then the other ${rows.length > 2 ? 'copies are' : 'copy is'} removed. Highlighted rows are where the copies differ.</p>
      <div class="merge-grid" style="grid-template-columns:repeat(${rows.length}, minmax(220px, 1fr));">
        ${rows.map((r, i) => `<div class="merge-col${i === keep ? ' keep' : ''}">
          <label class="merge-pick"><input type="radio" name="merge-keep" value="${i}" ${i === keep ? 'checked' : ''}> ${i === keep ? '<b>Keep this one</b>' : 'Keep this one'}</label>
          ${sums[i].map(([k, v], li) => `<div class="merge-line${differs[li] ? ' diff' : ''}"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join('')}
          <button class="btn btn-outline btn-sm merge-open" data-open-id="${esc(r.id)}" style="margin-top:8px; width:100%;">Open full record</button>
        </div>`).join('')}
      </div>
      <label class="merge-reason">Reason <input type="text" id="merge-reason" value="Same household entered twice" maxlength="200"></label>
      <button class="btn btn-primary btn-full" id="merge-go">Merge — keep household ${esc(sums[keep][0][1])} (${esc(sums[keep][3][1])}) and remove ${rows.length - 1} other${rows.length > 2 ? 's' : ''}</button>`;
    $all('input[name="merge-keep"]', body).forEach((inp) => { inp.onchange = () => { keep = Number(inp.value); draw(); }; });
    $all('.merge-open', body).forEach((b) => { b.onclick = () => { closeMergeDialog(); const rep = document.getElementById('llg-report'); if (rep && !rep.hidden) closeLlgReport(); openDetail(b.dataset.openId); }; });
    $('#merge-go').onclick = async () => {
      const keepRow = rows[keep]; const remove = rows.filter((_, i) => i !== keep).map((r) => r.id);
      if (!confirm(`Keep household ${sums[keep][0][1]} (${sums[keep][3][1]}) and remove ${remove.length} other cop${remove.length > 1 ? 'ies' : 'y'}?\n\nA backup is kept and removed copies can be restored from Transfer → Deleted Records.`)) return;
      const btn = $('#merge-go'); btn.disabled = true; btn.textContent = 'Merging…';
      const { data: res, error: err } = await sb.rpc('merge_records', { p_keep: keepRow.id, p_remove: remove, p_reason: ($('#merge-reason').value || '').trim() });
      if (err) { btn.disabled = false; draw(); toast(err.message && /HQ staff/.test(err.message) ? 'Only HQ staff can merge records' : 'Merge failed — check the connection and try again'); return; }
      recordsCache = recordsCache.filter((x) => !remove.includes(x.id));
      toast(`Merged — ${res && res.removed ? res.removed : remove.length} cop${remove.length > 1 ? 'ies' : 'y'} removed`);
      closeMergeDialog();
      if (opts.onDone) opts.onDone(keepRow.id);
    };
  };
  draw();
}
async function openMergePicker(rec) {
  const loc = rec.location || {};
  const el = mergeDialog();
  let scopeWard = true, list = [], q = '';
  el.innerHTML = `<div class="dir-head"><div><div class="dir-title">Merge duplicate</div><div class="dir-scope">${esc(recordDisplayName(rec))} · ${esc(loc.ward || '')}, ${esc(loc.llg || '')}</div></div><button class="btn btn-outline dir-close" id="merge-close">Cancel</button></div><div class="dir-body"></div>`;
  $('#merge-close').onclick = closeMergeDialog;
  const body = el.querySelector('.dir-body');
  const load = async () => {
    body.innerHTML = skeletonRows(5);
    try {
      list = await fetchAllPaginated(() => {
        let qb = sb.from('msme_records').select('id, household_no, ward, created_at, business_status, loc:data->location').eq('llg', loc.llg).is('deleted_at', null).neq('id', rec.id);
        if (scopeWard && loc.ward) qb = qb.eq('ward', loc.ward);
        return qb.order('id');
      });
    } catch (e) { body.innerHTML = `<div class="warn-box">${svgIcon('triangle-alert')} Couldn't load records. Check the connection.</div>`; return; }
    draw();
  };
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const myName = norm(loc.contactPerson);
  const draw = () => {
    const nq = norm(q);
    let rows = list.filter((r) => !nq || norm([r.household_no, (r.loc || {}).contactPerson, (r.loc || {}).village, r.ward].join(' ')).includes(nq));
    // likely matches first: same household number, then same name
    const score = (r) => (String(r.household_no) === String(loc.householdNo) ? 2 : 0) + (myName && norm((r.loc || {}).contactPerson) === myName ? 1 : 0);
    rows = rows.sort((x, y) => score(y) - score(x) || (Number(x.household_no) || 0) - (Number(y.household_no) || 0)).slice(0, 200);
    body.innerHTML = `<p style="margin:0 0 8px; font-size:13px; color:var(--text-muted);">Pick the other copy of this household. Likely matches (same number or same name) are at the top.</p>
      <div class="dir-tools"><input type="search" id="merge-q" class="dir-search" placeholder="Search name, household no., village…" value="${esc(q)}">
      <div class="filter-chips"><button class="chip${scopeWard ? ' active' : ''}" data-scope="ward">This ward</button><button class="chip${!scopeWard ? ' active' : ''}" data-scope="llg">Whole LLG</button></div></div>
      <div class="dir-group" style="margin-top:8px;"><ul class="dir-list" style="border-top:none;">${rows.length ? rows.map((r) => `<li class="dir-row" data-pick="${esc(r.id)}" tabindex="0" style="padding-left:14px;">
        <div class="dir-main">HH ${esc(r.household_no || '—')} · ${esc((r.loc || {}).contactPerson || '(no name)')}${score(r) ? ' <span class="snap-flag">likely match</span>' : ''}</div>
        <div class="dir-place">${esc([(r.loc || {}).village, r.ward].filter(Boolean).join(', '))} · entered ${esc(fmtPNG(r.created_at, false))}</div></li>`).join('') : '<li class="dir-row" style="padding-left:14px;">No records found.</li>'}</ul></div>`;
    const s = $('#merge-q'); s.oninput = () => { q = s.value; const pos = s.selectionStart; draw(); const s2 = $('#merge-q'); s2.focus(); s2.setSelectionRange(pos, pos); };
    $all('[data-scope]', body).forEach((b) => { b.onclick = () => { scopeWard = b.dataset.scope === 'ward'; load(); }; });
    $all('[data-pick]', body).forEach((li) => { li.onclick = () => openMergeCompare([rec.id, li.dataset.pick], { onDone: (keepId) => openDetail(keepId) }); });
  };
  load();
}
