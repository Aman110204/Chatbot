'use strict';

const { prisma } = require('../../utils/prisma.client');

// ─── Helpers ──────────────────────────────────────────────────────────────

function normalizeInput(text) {
  return text.toLowerCase().trim().replace(/[?!.,;:'"]/g, '').replace(/\s+/g, ' ');
}

function normalizeTags(tags) {
  if (!tags) return [];
  if (typeof tags === 'string') return tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
  if (Array.isArray(tags)) return tags.map(t => String(t).trim().toLowerCase()).filter(Boolean);
  return [];
}

function validateEntry({ type, options, answer }) {
  if (!['TEXT', 'YES_NO', 'OPTIONS'].includes(type)) return 'type must be TEXT, YES_NO, or OPTIONS';
  if (type === 'TEXT'   && (!answer || !answer.trim())) return 'TEXT type requires an answer';
  if (type === 'YES_NO' && !['YES', 'NO'].includes((answer || '').toUpperCase())) return 'YES_NO type requires answer to be "YES" or "NO"';
  if (type === 'OPTIONS' && (!Array.isArray(options) || options.length < 2)) return 'OPTIONS type requires at least 2 options';
  return null;
}

// ─── Fuzzy match for chatbot lookups ──────────────────────────────────────

function scoreEntry(entry, normalized, tokens) {
  const qtags = Array.isArray(entry.tags) ? entry.tags : [];
  let score = 0;

  for (const tag of qtags) {
    const tagNorm = tag.toLowerCase();
    if (normalized.includes(tagNorm)) { score += tagNorm.split(' ').length * 4; continue; }
    const tagTokens = tagNorm.split(' ');
    const matched   = tagTokens.filter(t => tokens.includes(t)).length;
    if (matched > 0) score += matched * (matched / tagTokens.length);
  }

  const qNorm = normalizeInput(entry.questionText);
  if (normalized.includes(qNorm) || qNorm.includes(normalized)) score += 3;
  return score;
}

async function findMatchingEntry(userMessage) {
  const normalized = normalizeInput(userMessage);
  const tokens     = normalized.split(' ').filter(t => t.length > 1);

  const all = await prisma.qaEntry.findMany();
  if (!all.length) return null;

  const scored = all
    .map(q => ({ q, score: scoreEntry(q, normalized, tokens) }))
    .filter(({ score }) => score >= 2)
    .sort((a, b) => b.score - a.score);

  return scored.length > 0 ? scored[0].q : null;
}

function buildReplyFromEntry(entry) {
  switch (entry.type) {
    case 'TEXT':    return { reply: entry.answer };
    case 'YES_NO':  return { reply: entry.answer === 'YES' ? `✅ Yes — ${entry.questionText}` : `❌ No — ${entry.questionText}` };
    case 'OPTIONS': return { reply: entry.questionText + '\n\n👇 Select an option:', options: Array.isArray(entry.options) ? entry.options : [] };
    default:        return { reply: entry.answer || 'No answer available.' };
  }
}

// ─── CRUD ─────────────────────────────────────────────────────────────────

async function listEntries(opts = {}) {
  return prisma.qaEntry.findMany({ orderBy: { createdAt: 'desc' }, ...opts });
}

async function getEntryById(id) {
  return prisma.qaEntry.findUnique({ where: { id: parseInt(id) } });
}

async function createEntry({ questionText, type, options, answer, tags }) {
  const validationError = validateEntry({ type, options, answer });
  if (validationError) throw Object.assign(new Error(validationError), { status: 400 });

  return prisma.qaEntry.create({
    data: {
      questionText,
      type,
      options: options || null,
      answer:  answer  || null,
      tags:    normalizeTags(tags),
    },
  });
}

async function updateEntry(id, { questionText, type, options, answer, tags }) {
  const existing = await getEntryById(id);
  if (!existing) throw Object.assign(new Error('QA entry not found'), { status: 404 });

  const validationError = validateEntry({ type, options, answer });
  if (validationError) throw Object.assign(new Error(validationError), { status: 400 });

  return prisma.qaEntry.update({
    where: { id: parseInt(id) },
    data: { questionText, type, options: options || null, answer: answer || null, tags: normalizeTags(tags) },
  });
}

async function deleteEntry(id) {
  const existing = await getEntryById(id);
  if (!existing) throw Object.assign(new Error('QA entry not found'), { status: 404 });
  return prisma.qaEntry.delete({ where: { id: parseInt(id) } });
}

module.exports = {
  listEntries, getEntryById, createEntry, updateEntry, deleteEntry,
  findMatchingEntry, buildReplyFromEntry,
};
