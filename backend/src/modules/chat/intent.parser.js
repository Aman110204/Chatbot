'use strict';

// ─── Brand / Purpose maps ──────────────────────────────────────────────────

const BRAND_LIST = [
  'hp','dell','lenovo','asus','acer','msi','apple','samsung',
  'microsoft','razer','gigabyte','realme','honor','xiaomi',
];

const PURPOSE_MAP = {
  gaming:   /\b(gam(ing|er|e)|esports?|pubg|valorant|fortnite|fps|aaa|high[- ]end\s*game|cs[: ]?go|warzone)\b/i,
  coding:   /\b(cod(ing|e|er)|programming|developer?|software|dev|backend|frontend|data\s*science|ml|machine\s*learning|python|javascript|web\s*dev|android\s*dev|flutter|react|nodejs)\b/i,
  student:  /\b(student|college|school|study|studies|studying|university|academic|note.?taking|class|btech|bsc|mba|engineering|course)\b/i,
  editing:  /\b(edit(ing|or)|video\s*edit|photoshop|premiere|davinci|color\s*grad|content\s*creat|design(er|ing)?|3d\s*render|illustrator|after\s*effects|graphic)\b/i,
  business: /\b(business|office|work|corporate|profession|zoom|teams|meetings?|excel|powerpoint|enterprise|wfh|remote\s*work|presentation)\b/i,
};

const SPEC_INFO = {
  ram: {
    title: '🧠 RAM (Random Access Memory)',
    desc: "RAM is your laptop's short-term working memory — it holds all the apps and data currently in use.",
    tiers: [
      { val: 4,  label: '4 GB',   note: 'Very basic — Chrome + Word only' },
      { val: 8,  label: '8 GB',   note: 'Great for students, browsing, documents, light coding ✅' },
      { val: 16, label: '16 GB',  note: 'Ideal for coding, multitasking, light video editing ✅' },
      { val: 32, label: '32 GB',  note: 'Heavy video editing, 3D rendering, data science ✅' },
    ],
    tip: 'More RAM = more apps open at once without slowdowns.',
  },
  storage: {
    title: '💾 Storage (SSD)',
    desc: "SSD is your laptop's permanent storage — it holds your OS, apps and files.",
    tiers: [
      { val: 256,  label: '256 GB SSD', note: 'OK for students with cloud storage ✅' },
      { val: 512,  label: '512 GB SSD', note: 'Comfortable for most users ✅' },
      { val: 1024, label: '1 TB SSD',   note: 'Great for media files, gaming, editing ✅' },
    ],
    tip: 'SSD is much faster than older HDD — boots in seconds.',
  },
  battery: {
    title: '🔋 Battery Life',
    desc: 'Battery life is how many hours you can use the laptop without charging.',
    tiers: [
      { val: 6,  label: '~6 hours',  note: 'Half-day use' },
      { val: 8,  label: '~8 hours',  note: 'Full work/class day ✅' },
      { val: 10, label: '~10 hours', note: 'Great for students on the go ✅' },
      { val: 12, label: '12+ hours', note: 'Travel-ready, ultrabooks ✅' },
    ],
    tip: 'Gaming laptops usually have 4-6h battery. Ultrabooks 10-15h.',
  },
  processor: {
    title: '⚙️ Processor (CPU)',
    desc: 'The CPU is the brain of the laptop — it runs all your programs.',
    tiers: [
      { val: 'i3/Ryzen 3', label: 'Intel i3 / Ryzen 3', note: 'Basic tasks — browsing, documents ✅ budget' },
      { val: 'i5/Ryzen 5', label: 'Intel i5 / Ryzen 5', note: 'Sweet spot — coding, student, everyday use ✅' },
      { val: 'i7/Ryzen 7', label: 'Intel i7 / Ryzen 7', note: 'Performance — editing, heavy coding ✅' },
    ],
    tip: 'Look for 12th/13th Gen Intel or Ryzen 6000/7000 for best performance.',
  },
  gpu: {
    title: '🎮 GPU (Graphics Card)',
    desc: 'The GPU handles all visual rendering — games, video editing, 3D work.',
    tiers: [
      { val: 'integrated', label: 'Integrated (Intel/AMD)', note: 'Daily work, coding, studying — fine ✅' },
      { val: 'gtx 1650',  label: 'GTX 1650 4GB',          note: '1080p gaming on medium settings ✅' },
      { val: 'rtx 3050',  label: 'RTX 3050 4GB',          note: '1080p gaming + some editing ✅' },
      { val: 'rtx 3060',  label: 'RTX 3060 6GB',          note: 'High-end gaming + video editing ✅' },
    ],
    tip: 'For gaming you need a dedicated GPU (NVIDIA/AMD). For coding/study — integrated is fine.',
  },
  weight: {
    title: '⚖️ Weight',
    desc: 'Weight matters if you carry the laptop in a bag every day.',
    tiers: [
      { val: 1.5, label: 'Under 1.5 kg', note: 'Light and portable ✅' },
      { val: 1.8, label: 'Under 1.8 kg', note: 'Average — easy to carry ✅' },
      { val: 2.2, label: 'Under 2.2 kg', note: 'Slightly heavy but fine for desk+bag' },
      { val: 2.5, label: '2.5 kg+',      note: 'Gaming rigs — best for desk use' },
    ],
    tip: 'Gaming laptops are usually 2–2.5 kg. Ultrabooks are 1–1.5 kg.',
  },
};

// ─── Parsers ──────────────────────────────────────────────────────────────

function norm(raw) {
  if (!raw) return null;
  const s = String(raw).toLowerCase().replace(/,/g, '').trim();
  if (s.endsWith('k')) return parseFloat(s) * 1000;
  if (/lakh|lac/.test(s)) return parseFloat(s) * 100000;
  return parseFloat(s);
}

function parseBudget(msg) {
  const m = msg.toLowerCase().replace(/,/g, '');

  const range = m.match(/between\s+(\d+[\dk.]*)\s+(?:and|to|-)\s+(\d+[\dk.]*)/i) ||
                m.match(/(\d+[\dk.]*)\s+to\s+(\d+[\dk.]*)/i);
  if (range) return { min: norm(range[1]), max: norm(range[2]) };

  const under = m.match(/(?:under|below|less\s*than|within|upto|up\s*to|max|maximum)\s*(?:rs\.?|inr|₹)?\s*(\d+[\dk.]*)/i);
  if (under) return { min: null, max: norm(under[1]) };

  const above = m.match(/(?:above|over|more\s*than|minimum|min|at\s*least)\s*(?:rs\.?|inr|₹)?\s*(\d+[\dk.]*)/i);
  if (above) return { min: norm(above[1]), max: null };

  const budget = m.match(/(?:budget\s*(?:of|is|around|near|approx)?|for|at|around|approx)\s*(?:rs\.?|inr|₹)?\s*(\d+[\dk.]*)/i) ||
                 m.match(/(?:rs\.?|inr|₹)\s*(\d+[\dk.]*)/i);
  if (budget) return { min: null, max: norm(budget[1]) };

  const bare = m.match(/\b(\d{2,}k?)\b/g);
  if (bare) {
    for (const b of bare) {
      const v = norm(b);
      if (v >= 10000) return { min: null, max: v };
    }
  }
  return { min: null, max: null };
}

function parsePurpose(msg) {
  for (const [p, re] of Object.entries(PURPOSE_MAP)) {
    if (re.test(msg)) return p;
  }
  return null;
}

function parseBrand(msg) {
  const m = msg.toLowerCase();
  for (const b of BRAND_LIST) {
    if (new RegExp(`\\b${b}\\b`, 'i').test(m))
      return b.charAt(0).toUpperCase() + b.slice(1);
  }
  return null;
}

function parseRam(msg) {
  const m = msg.match(/(\d+)\s*gb\s*(?:of\s*)?ram/i) ||
            msg.match(/ram\s*(?:of\s*)?(\d+)\s*gb/i) ||
            msg.match(/(\d+)\s*gb(?!\s*ssd)/i);
  return m ? parseInt(m[1]) : null;
}

function parseStorage(msg) {
  const m = msg.match(/(\d+)\s*(gb|tb)\s*(?:ssd|nvme|storage|disk)/i) ||
            msg.match(/(\d+)\s*(tb)\b/i);
  if (!m) return null;
  let v = parseInt(m[1]);
  if ((m[2] || '').toLowerCase() === 'tb') v *= 1024;
  return v;
}

function parseWeight(msg) {
  const m = msg.match(/(?:under|below|less\s*than|lighter\s*than)\s*([\d.]+)\s*kg/i) ||
            msg.match(/([\d.]+)\s*kg/i);
  return m ? parseFloat(m[1]) : null;
}

function parseBattery(msg) {
  const m = msg.match(/(?:at\s*least|minimum|min|more\s*than|over)\s*(\d+)\s*h(?:ours?)?/i) ||
            msg.match(/(\d+)\s*h(?:ours?)?\s*battery/i) ||
            msg.match(/battery\s*(?:of\s*)?(\d+)\s*h/i);
  return m ? parseInt(m[1]) : null;
}

// ─── Intent detector ──────────────────────────────────────────────────────

function detectIntent(msg, session) {
  const m = msg.toLowerCase().trim();
  const ctx = session.context;
  const lastLaptops = session.lastLaptops || [];
  const lastLaptop  = session.lastViewedLaptop || null;

  if (/^(hi|hello|hey|howdy|good\s*(morning|evening|day)|namaste|sup|yo)[\s!.]*$/i.test(m))
    return { type: 'greeting' };

  if (/\b(reset|start over|restart|clear|new chat|begin again|fresh start)\b/i.test(m))
    return { type: 'reset' };

  for (const [spec] of Object.entries(SPEC_INFO)) {
    if (new RegExp(`(?:what\\s+is|explain|tell\\s+me\\s+about|what\\s+does|how\\s+much|what\\s+kind\\s+of)\\s+(?:a\\s+)?${spec}`, 'i').test(m))
      return { type: 'spec_explain', spec };
  }

  const ramFilter = m.match(/(?:show|find|i\s*(?:need|want)|give|get)\s+(?:me\s+)?(?:laptops?\s+)?(?:with\s+)?(?:at\s+least\s+)?(\d+)\s*gb\s*(?:of\s*)?ram/i);
  if (ramFilter) return { type: 'spec_filter', spec: 'ram', value: parseInt(ramFilter[1]) };

  const storFilter = m.match(/(?:show|find|i\s*(?:need|want)|give|get)\s+(?:me\s+)?(?:laptops?\s+)?(?:with\s+)?(?:at\s+least\s+)?(\d+)\s*(gb|tb)\s*(?:ssd|storage|nvme)/i);
  if (storFilter) { let v = parseInt(storFilter[1]); if (storFilter[2].toLowerCase()==='tb') v*=1024; return { type: 'spec_filter', spec: 'storage', value: v }; }

  const batFilter = m.match(/(?:show|find|i\s*(?:need|want)|give|get)\s+(?:me\s+)?(?:laptops?\s+)?(?:with\s+)?(?:at\s+least\s+)?(\d+)\s*h(?:ours?)?\s*battery/i);
  if (batFilter) return { type: 'spec_filter', spec: 'battery', value: parseInt(batFilter[1]) };

  const wgtFilter = m.match(/(?:show|find|i\s*(?:need|want)|give|get)\s+(?:me\s+)?(?:laptops?\s+)?(?:lighter\s+than|under|below)\s*([\d.]+)\s*kg/i);
  if (wgtFilter) return { type: 'spec_filter', spec: 'weight', value: parseFloat(wgtFilter[1]) };

  const gpuFilter = m.match(/(?:show|find|i\s*(?:need|want)).*(?:with\s+)?(rtx\s*\d+|gtx\s*\d+|dedicated\s*gpu|integrated\s*gpu)/i);
  if (gpuFilter) return { type: 'spec_filter', spec: 'gpu_keyword', value: gpuFilter[1] };

  const tellMore = m.match(/(?:tell\s*me\s*more|more\s*(?:about|info|details?)|what\s*about|show\s*me|info\s*(?:on|about))\s+(?:about\s+)?(?:the\s+)?(.+)/i);
  if (tellMore) {
    const ref = tellMore[1].trim();
    if (/^(first|1st|#1|number\s*1|1)\b/i.test(ref) && lastLaptops[0]) return { type: 'laptop_detail', laptopName: lastLaptops[0].name };
    if (/^(second|2nd|#2|number\s*2|2)\b/i.test(ref) && lastLaptops[1]) return { type: 'laptop_detail', laptopName: lastLaptops[1].name };
    if (/^(third|3rd|#3|number\s*3|3)\b/i.test(ref) && lastLaptops[2])  return { type: 'laptop_detail', laptopName: lastLaptops[2].name };
    return { type: 'laptop_detail', laptopName: ref };
  }

  if (/\b(variants?|variations?|options?|models?)\b/i.test(m)) {
    if (lastLaptop)      return { type: 'variants', laptopName: lastLaptop.name };
    if (lastLaptops[0]) return { type: 'variants', laptopName: lastLaptops[0].name };
  }

  const vsMatch = m.match(/(.+?)\s+(?:vs\.?|versus|compare(?:d\s+to)?|or)\s+(.+)/i);
  if (vsMatch) return { type: 'comparison', nameA: vsMatch[1].trim(), nameB: vsMatch[2].trim() };
  if (/\bcompare\s+top\s*2\b/i.test(m) && lastLaptops.length >= 2)
    return { type: 'comparison', nameA: lastLaptops[0].name, nameB: lastLaptops[1].name };

  if (/\b(cheapest|lowest\s*price|most\s*afford)/i.test(m) && lastLaptops.length)  return { type: 'rerank', key: 'price_asc' };
  if (/\b(best\s*battery|most\s*battery|longest\s*battery)/i.test(m) && lastLaptops.length) return { type: 'rerank', key: 'battery' };
  if (/\b(best\s*cpu|best\s*processor|fastest\s*(?:cpu|processor)?)\b/i.test(m) && lastLaptops.length) return { type: 'rerank', key: 'cpu' };
  if (/\b(best\s*gpu|best\s*graphics)\b/i.test(m) && lastLaptops.length) return { type: 'rerank', key: 'gpu' };
  if (/\b(lightest|most\s*portable|least\s*heavy)\b/i.test(m) && lastLaptops.length) return { type: 'rerank', key: 'weight' };
  if (/\b(most\s*ram|highest\s*ram|max\s*ram)\b/i.test(m) && lastLaptops.length) return { type: 'rerank', key: 'ram' };

  const brandOnly = parseBrand(m);
  if (brandOnly && m.replace(/[^a-z]/gi, '').toLowerCase() === brandOnly.toLowerCase())
    return { type: 'brand_filter', brand: brandOnly };

  for (const [spec] of Object.entries(SPEC_INFO)) {
    if (new RegExp(`^(?:what\\s+is\\s+)?${spec}\\??$`, 'i').test(m.trim()))
      return { type: 'spec_explain', spec };
  }

  const budget  = parseBudget(msg);
  const purpose = parsePurpose(msg);
  const brand   = parseBrand(msg);
  const ram     = parseRam(msg);
  const stor    = parseStorage(msg);
  const wgt     = parseWeight(msg);
  const bat     = parseBattery(msg);

  const hasBudget  = budget.max != null || budget.min != null;
  const hasContext = hasBudget || purpose || brand || ram || stor || wgt || bat;
  const ctxBudget  = ctx.budget_max != null || ctx.budget_min != null;

  if (hasContext || ctxBudget || ctx.purpose) {
    return { type: 'recommend', budget, purpose, brand, ram, storage: stor, maxWeight: wgt, minBattery: bat };
  }

  return { type: 'unknown' };
}

function mergeContext(existing, intent) {
  const c = { ...existing };
  if (intent.budget?.max  != null) c.budget_max  = intent.budget.max;
  if (intent.budget?.min  != null) c.budget_min  = intent.budget.min;
  if (intent.purpose)              c.purpose     = intent.purpose;
  if (intent.brand)                c.brand       = intent.brand;
  if (intent.ram)                  c.ram         = intent.ram;
  if (intent.storage)              c.storage     = intent.storage;
  if (intent.maxWeight)            c.maxWeight   = intent.maxWeight;
  if (intent.minBattery)           c.minBattery  = intent.minBattery;
  return c;
}

module.exports = { detectIntent, mergeContext, SPEC_INFO, parseBrand, parseBudget };
