'use strict';

const qa = require('./qa.service');

async function list(req, res, next) {
  try {
    const entries = await qa.listEntries();
    res.json({ entries, total: entries.length });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const entry = await qa.getEntryById(req.params.id);
    if (!entry) return res.status(404).json({ error: 'QA entry not found' });
    res.json(entry);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const entry = await qa.createEntry(req.body);
    res.status(201).json(entry);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const entry = await qa.updateEntry(req.params.id, req.body);
    res.json(entry);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await qa.deleteEntry(req.params.id);
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove };
