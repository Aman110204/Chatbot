'use strict';

const { v4: uuidv4 } = require('uuid');
const { processMessage, resetChat } = require('./chat.service');
const { parseInboundWebhook, sendMessage } = require('../../services/whatsapp.adapter');

async function chat(req, res, next) {
  try {
    const { message, sessionId: incomingId } = req.body;
    if (!message?.trim()) return res.status(400).json({ error: 'message is required' });
    if (message.length > 1000) return res.status(400).json({ error: 'Message too long (max 1000 chars)' });

    const sessionId = incomingId || uuidv4();
    const result    = await processMessage(message.trim(), sessionId);
    return res.json(result);
  } catch (err) {
    next(err);
  }
}

function resetSession(req, res) {
  const { sessionId } = req.params;
  if (sessionId) resetChat(sessionId);
  res.json({ message: 'Session reset', sessionId });
}

/**
 * WhatsApp inbound webhook — pluggable, no-op until a provider is configured.
 * Wire up parseInboundWebhook() in whatsapp.adapter.js.
 */
async function whatsappWebhook(req, res, next) {
  try {
    // Provider verification challenge (Meta)
    if (req.query['hub.mode'] === 'subscribe') {
      const token = req.query['hub.verify_token'];
      if (token === process.env.WHATSAPP_VERIFY_TOKEN) {
        return res.send(req.query['hub.challenge']);
      }
      return res.status(403).send('Forbidden');
    }

    const inbound = parseInboundWebhook(req.body);
    if (!inbound) return res.sendStatus(200); // not a message event

    const { from, text } = inbound;
    const result = await processMessage(text, from); // use phone number as sessionId

    await sendMessage(from, result.reply);
    return res.sendStatus(200);
  } catch (err) {
    next(err);
  }
}

module.exports = { chat, resetSession, whatsappWebhook };
