'use strict';

const express = require('express');
const router  = express.Router();

const chatRoutes   = require('../modules/chat/chat.routes');
const qaRoutes     = require('../modules/qa/qa.routes');
const laptopRoutes = require('./laptop.routes');

// ─── Health ────────────────────────────────────────────────────────────────
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Feature modules ───────────────────────────────────────────────────────
router.use('/chat',    chatRoutes);
router.use('/qa',      qaRoutes);
router.use('/laptops', laptopRoutes);

module.exports = router;
