'use strict';

const { prisma } = require('../../utils/prisma.client');
const { detectIntent, mergeContext, SPEC_INFO } = require('./intent.parser');
const { getSession, updateSession, deleteSession } = require('../../services/session.service');

// ─── Scoring ──────────────────────────────────────────────────────────────

const PURPOSE_WEIGHTS = {
  gaming:   { cpu: 0.20, gpu: 0.50, battery: 0.05, ram: 0.15, price: 0.10 },
  coding:   { cpu: 0.40, gpu: 0.10, battery: 0.25, ram: 0.15, price: 0.10 },
  student:  { cpu: 0.10, gpu: 0.05, battery: 0.40, ram: 0.10, price: 0.35 },
  editing:  { cpu: 0.25, gpu: 0.35, battery: 0.10, ram: 0.25, price: 0.05 },
  business: { cpu: 0.25, gpu: 0.05, battery: 0.30, ram: 0.20, price: 0.20 },
  default:  { cpu: 0.25, gpu: 0.15, battery: 0.25, ram: 0.15, price: 0.20 },
};

function scoreLaptop(laptop, purpose) {
  const w = PURPOSE_WEIGHTS[purpose] || PURPOSE_WEIGHTS.default;
  const ramScore   = Math.min(laptop.ram / 32, 1);
  const priceScore = 1 - Math.min(laptop.price / 150000, 1);
  return w.cpu * laptop.cpuScore + w.gpu * laptop.gpuScore +
         w.battery * laptop.batteryScore + w.ram * ramScore + w.price * priceScore;
}

function buildWhere(ctx) {
  const where = {};
  if (ctx.budget_max != null || ctx.budget_min != null) {
    where.price = {};
    if (ctx.budget_max) where.price.lte = ctx.budget_max;
    if (ctx.budget_min) where.price.gte = ctx.budget_min;
  }
  if (ctx.purpose)    where.purposes = { contains: ctx.purpose };
  if (ctx.brand)      where.brand    = { equals: ctx.brand, mode: 'insensitive' };
  if (ctx.ram)        where.ram      = { gte: ctx.ram };
  if (ctx.storage)    where.storage  = { gte: ctx.storage };
  if (ctx.maxWeight)  where.weight   = { lte: ctx.maxWeight };
  if (ctx.minBattery) where.battery  = { gte: ctx.minBattery };
  if (ctx.gpu_type === 'dedicated') {
    where.gpu = { not: { in: ['Intel UHD Graphics', 'Intel Iris Xe Graphics', 'AMD Radeon Graphics', 'Intel HD Graphics'] } };
  }
  if (ctx.gpu_type === 'integrated') {
    where.gpu = { in: ['Intel UHD Graphics', 'Intel Iris Xe Graphics', 'AMD Radeon Graphics'] };
  }
  return where;
}

async function queryLaptops(where, purpose, limit = 5) {
  let rows = await prisma.laptop.findMany({ where });

  // Widen budget by 20% if nothing found
  if (!rows.length && where.price?.lte) {
    rows = await prisma.laptop.findMany({
      where: { ...where, price: { lte: Math.round(where.price.lte * 1.2) } },
    });
  }
  // Drop optional filters as last resort
  if (!rows.length) {
    const loose = { ...where };
    delete loose.brand;
    delete loose.gpu;
    rows = await prisma.laptop.findMany({ where: loose });
  }

  const p = purpose || 'default';
  return rows
    .map(l => ({ ...l, _score: scoreLaptop(l, p) }))
    .sort((a, b) => b._score - a._score)
    .slice(0, limit);
}

async function findLaptopByName(name) {
  if (!name) return null;
  const exact = await prisma.laptop.findFirst({
    where: { name: { equals: name, mode: 'insensitive' } },
  });
  if (exact) return exact;
  const words = name.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  if (!words.length) return null;
  return prisma.laptop.findFirst({
    where: { AND: words.map(w => ({ name: { contains: w, mode: 'insensitive' } })) },
  });
}

async function findVariants(laptop) {
  const parts   = laptop.name.split(' ');
  const brand   = laptop.brand;
  const keywords = parts.slice(0, 3).filter(w => w.toLowerCase() !== brand.toLowerCase() && w.length > 2);

  let variants = [];
  if (keywords.length >= 1) {
    variants = await prisma.laptop.findMany({
      where: {
        brand: { equals: brand, mode: 'insensitive' },
        AND: keywords.slice(0, 2).map(w => ({ name: { contains: w, mode: 'insensitive' } })),
        NOT: { id: laptop.id },
      },
      orderBy: { price: 'asc' },
    });
  }
  return [laptop, ...variants].slice(0, 6);
}

function rerank(laptops, key) {
  const arr = [...laptops];
  switch (key) {
    case 'price_asc': arr.sort((a, b) => a.price - b.price); break;
    case 'battery':   arr.sort((a, b) => b.battery - a.battery); break;
    case 'cpu':       arr.sort((a, b) => b.cpuScore - a.cpuScore); break;
    case 'gpu':       arr.sort((a, b) => b.gpuScore - a.gpuScore); break;
    case 'weight':    arr.sort((a, b) => a.weight - b.weight); break;
    case 'ram':       arr.sort((a, b) => b.ram - a.ram); break;
  }
  return arr;
}

// ─── Response helpers ─────────────────────────────────────────────────────

const fmtPrice = p => `₹${Number(p).toLocaleString('en-IN')}`;

function buildSpecInfoReply(specKey) {
  const info = SPEC_INFO[specKey];
  if (!info) return null;
  let text = `${info.title}\n\n${info.desc}\n\n`;
  text += info.tiers.map(t => `• **${t.label}** — ${t.note}`).join('\n');
  text += `\n\n💡 ${info.tip}`;
  return text;
}

function buildSpecFilterOptions(specKey) {
  const info = SPEC_INFO[specKey];
  if (!info) return [];
  return info.tiers.map(t => {
    const v = t.val;
    if (specKey === 'ram')     return `Show laptops with ${v}GB RAM`;
    if (specKey === 'storage') return `Show laptops with ${v >= 1024 ? v / 1024 + 'TB' : v + 'GB'} SSD`;
    if (specKey === 'battery') return `Show laptops with ${v}h+ battery`;
    if (specKey === 'weight')  return `Show laptops under ${v}kg`;
    return `${specKey}: ${t.label}`;
  });
}

// ─── Main chat processor ──────────────────────────────────────────────────

/**
 * processMessage — core engine, transport-agnostic.
 * Called by the REST controller AND (future) WhatsApp webhook controller.
 *
 * @param {string} message
 * @param {string} sessionId
 * @returns {{ sessionId, reply, options, laptops, comparison, context, intent }}
 */
async function processMessage(message, sessionId) {
  const session = getSession(sessionId);
  const msg     = message.trim();
  const intent  = detectIntent(msg, session);

  let reply = '', options = [], laptops = [], comparison = null;
  let newCtx = { ...session.context };
  let lastViewedLaptop = session.lastViewedLaptop || null;

  switch (intent.type) {

    case 'greeting': {
      reply = `👋 Hi! I'm your **LaptopGuru** — your AI laptop advisor.\n\nTell me:\n• Your **budget** (e.g. "under 50k", "₹60,000")\n• What you'll **use it for** (gaming, coding, student, editing, business)\n\nOr just ask me anything — specs, brands, comparisons! 🚀`;
      options = ['🎮 Gaming under ₹70k', '💻 Coding laptop ₹50k', '📚 Student under ₹40k', '🧠 What is RAM?', '🏆 Best laptop brands'];
      break;
    }

    case 'reset': {
      newCtx = { budget_max: null, budget_min: null, purpose: null, brand: null, ram: null, storage: null, maxWeight: null, minBattery: null, gpu_type: null, gpu_keyword: null };
      lastViewedLaptop = null;
      reply = `🔄 All clear! Let's start fresh.\n\nWhat's your **budget** and **use case**?`;
      options = ['Gaming laptop under ₹70k', 'Coding laptop ₹50k', 'Student under ₹40k', 'Business ₹60k'];
      break;
    }

    case 'spec_explain': {
      reply = buildSpecInfoReply(intent.spec) || `ℹ️ I don't have detailed info on ${intent.spec} yet.`;
      options = buildSpecFilterOptions(intent.spec);
      if (session.context.budget_max || session.context.purpose) options.push('Show me recommendations');
      break;
    }

    case 'spec_filter': {
      newCtx = { ...session.context };
      if (intent.spec === 'ram')     newCtx.ram = intent.value;
      if (intent.spec === 'storage') newCtx.storage = intent.value;
      if (intent.spec === 'battery') newCtx.minBattery = intent.value;
      if (intent.spec === 'weight')  newCtx.maxWeight = intent.value;
      if (intent.spec === 'gpu_keyword') {
        const kw = intent.value.toLowerCase();
        if (/dedicated/.test(kw)) newCtx.gpu_type = 'dedicated';
        else if (/integrated/.test(kw)) newCtx.gpu_type = 'integrated';
        else newCtx.gpu_keyword = intent.value;
      }
      const where = buildWhere(newCtx);
      if (newCtx.gpu_keyword) where.gpu = { contains: newCtx.gpu_keyword, mode: 'insensitive' };
      laptops = await queryLaptops(where, newCtx.purpose, 5);
      if (!laptops.length) {
        reply = `😔 No laptops found with those specs. Try relaxing the filter.`;
        options = ['Remove spec filter', 'Show all options'];
      } else {
        const lbl = intent.spec === 'ram' ? `${intent.value}GB RAM`
          : intent.spec === 'storage' ? `${intent.value >= 1024 ? intent.value / 1024 + 'TB' : intent.value + 'GB'} SSD`
          : intent.spec === 'battery' ? `${intent.value}h+ battery`
          : intent.spec === 'weight'  ? `under ${intent.value}kg`
          : intent.value;
        reply = `🔍 Laptops with **${lbl}**${newCtx.budget_max ? ` under ${fmtPrice(newCtx.budget_max)}` : ''}:`;
        options = ['Show cheapest first', 'Best battery', 'Best CPU', 'Compare top 2'];
      }
      break;
    }

    case 'brand_filter': {
      newCtx = { ...session.context, brand: intent.brand };
      laptops = await queryLaptops(buildWhere(newCtx), newCtx.purpose, 5);
      if (!laptops.length) {
        reply = `😔 No **${intent.brand}** laptops found${newCtx.budget_max ? ` under ${fmtPrice(newCtx.budget_max)}` : ''}. Try a different brand or increase your budget.`;
        options = ['Remove brand filter', 'Show all options'];
      } else {
        reply = `🔍 **${intent.brand}** laptops${newCtx.budget_max ? ` under ${fmtPrice(newCtx.budget_max)}` : ''}:`;
        options = ['Show cheapest', 'Best battery', 'Best CPU', 'Compare top 2'];
      }
      break;
    }

    case 'laptop_detail': {
      const found = await findLaptopByName(intent.laptopName);
      if (!found) {
        reply = `❌ I couldn't find *"${intent.laptopName}"*. Try the exact name or browse recommendations.`;
        options = ['Show recommendations'];
        break;
      }
      lastViewedLaptop = found;
      laptops = [found];
      const tags = (found.purposes || '').split(',').filter(Boolean);
      reply = `📋 **${found.name}**\n\nPrice: **${fmtPrice(found.price)}**\nRAM: **${found.ram} GB**  |  Storage: **${found.storage} GB SSD**\nProcessor: **${found.processor}**\nGPU: **${found.gpu}**\nBattery: **~${found.battery} hours**  |  Weight: **${found.weight} kg**\nBest for: **${tags.join(', ') || 'general use'}**`;
      options = [`Show ${found.brand} variants`, `Show similar laptops`, `Compare ${found.name} with others`];
      break;
    }

    case 'variants': {
      const base = await findLaptopByName(intent.laptopName);
      if (!base) { reply = `❌ I couldn't find *"${intent.laptopName}"* to show variants.`; break; }
      lastViewedLaptop = base;
      laptops = await findVariants(base);
      if (laptops.length <= 1) {
        const where = { brand: { equals: base.brand, mode: 'insensitive' } };
        if (session.context.budget_max) where.price = { lte: session.context.budget_max };
        laptops = await prisma.laptop.findMany({ where, orderBy: { price: 'asc' }, take: 5 });
        reply = `🔍 No direct variants found. Here are all **${base.brand}** options:`;
      } else {
        reply = `📦 **${base.name}** variants & related models (${laptops.length} options):`;
      }
      options = ['Compare top 2', 'Show cheapest', 'Best battery'];
      break;
    }

    case 'comparison': {
      const [lapA, lapB] = await Promise.all([
        findLaptopByName(intent.nameA),
        findLaptopByName(intent.nameB),
      ]);
      if (!lapA || !lapB) {
        const missing = !lapA ? intent.nameA : intent.nameB;
        reply = `❌ I couldn't find *"${missing}"*. Please use the exact name.`;
        options = ['Show recommendations'];
        break;
      }
      comparison = { a: lapA, b: lapB };
      laptops = [lapA, lapB];
      const winner = lapA.price < lapB.price ? lapA : lapB;
      reply = `🆚 **${lapA.name}** vs **${lapB.name}**\n\n💰 Better value: **${winner.name}** at ${fmtPrice(winner.price)}`;
      options = [`Tell me more about ${lapA.name}`, `Tell me more about ${lapB.name}`];
      break;
    }

    case 'rerank': {
      laptops = rerank(session.lastLaptops, intent.key);
      const labels = { price_asc: 'lowest price first', battery: 'best battery', cpu: 'best CPU', gpu: 'best GPU', weight: 'lightest first', ram: 'most RAM' };
      reply = `🔄 Re-sorted by **${labels[intent.key] || intent.key}**:`;
      options = ['Compare top 2', 'Show cheapest', 'Tell me more about #1'];
      break;
    }

    case 'recommend':
    default: {
      if (intent.type === 'unknown') {
        reply = `🤔 I didn't quite get that. Here are some things I can help with:`;
        options = ['Gaming laptop under ₹70k', 'Coding laptop under ₹60k', 'Student laptop under ₹50k', 'What is RAM?', 'What is GPU?'];
        break;
      }

      newCtx = mergeContext(session.context, intent);
      const hasBudget  = newCtx.budget_max != null || newCtx.budget_min != null;
      const hasPurpose = !!newCtx.purpose;
      const hasSpec    = newCtx.ram || newCtx.storage || newCtx.maxWeight || newCtx.minBattery;

      if (!hasBudget && !hasSpec) {
        reply = hasPurpose
          ? `💰 Got it — **${newCtx.purpose}** laptop. What's your **budget**?\n\nYou can say: *"under 50k"*, *"40000"*, *"between 50k and 80k"*`
          : `💰 What's your **budget** for the laptop?\n\nYou can say: *"under 50k"*, *"40000"*, *"between 40k and 70k"*`;
        options = ['Under ₹40k', 'Under ₹50k', 'Under ₹70k', 'Under ₹1 lakh'];
        break;
      }

      if (!hasPurpose && !hasSpec) {
        const budgetStr = newCtx.budget_max ? `under ${fmtPrice(newCtx.budget_max)}` : `above ${fmtPrice(newCtx.budget_min)}`;
        reply = `💰 Budget set: **${budgetStr}**.\n\n🎯 What will you use it for?`;
        options = ['🎮 Gaming', '💻 Coding', '📚 Student', '🎨 Video Editing', '💼 Business'];
        break;
      }

      laptops = await queryLaptops(buildWhere(newCtx), newCtx.purpose, 5);

      if (!laptops.length) {
        reply = `😔 No laptops found for that combination. Try:\n• Increasing your budget\n• Choosing a different use case\n• Removing brand/RAM filters`;
        options = ['Increase budget by ₹10k', 'Remove brand filter', 'Show any laptop'];
      } else {
        const parts = [];
        if (newCtx.purpose)   parts.push(`**${newCtx.purpose}**`);
        if (newCtx.budget_max) parts.push(`under ${fmtPrice(newCtx.budget_max)}`);
        if (newCtx.brand)     parts.push(`${newCtx.brand} only`);
        if (newCtx.ram)       parts.push(`${newCtx.ram}GB+ RAM`);
        reply = `🎯 Top **${laptops.length}** picks${parts.length ? ' — ' + parts.join(', ') : ''}:`;
        options = ['Show cheapest first', 'Best battery', 'Best CPU', 'Compare top 2'];
      }
      break;
    }
  }

  // Persist session
  updateSession(sessionId, {
    context: newCtx,
    lastLaptops: laptops.length ? laptops : (session.lastLaptops || []),
    lastViewedLaptop,
    history: [
      ...session.history.slice(-16),
      { role: 'user', content: msg },
      { role: 'assistant', content: reply },
    ],
  });

  return {
    sessionId,
    reply,
    options,
    laptops: laptops || [],
    comparison,
    context: newCtx,
    intent: intent.type,
    timestamp: new Date().toISOString(),
  };
}

function resetChat(sessionId) {
  deleteSession(sessionId);
}

module.exports = { processMessage, resetChat };
