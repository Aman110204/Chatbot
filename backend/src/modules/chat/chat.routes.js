'use strict';

const express = require('express');
const router  = express.Router();
const chatController = require('./chat.controller');

// REST chat (used by the web UI)
router.post('/',              chatController.chat);
router.delete('/:sessionId', chatController.resetSession);

// WhatsApp inbound webhook (future — no-op until provider is configured)
router.post('/webhook', chatController.whatsappWebhook);

module.exports = router;
