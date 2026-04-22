'use strict';

/**
 * WhatsApp Messaging Adapter
 *
 * This is a pluggable stub. The chat engine (chat.service.js) calls
 * sendMessage() regardless of the transport layer.
 *
 * To wire up a real provider, implement the methods below and set
 * WHATSAPP_PROVIDER=twilio | meta | wati in your .env.
 *
 * Current mode: NOOP (logs only) — safe to deploy without any keys.
 */

async function sendMessage(to, body) {
  const provider = process.env.WHATSAPP_PROVIDER || 'noop';

  if (provider === 'noop') {
    console.log(`[whatsapp:noop] → ${to}: ${body.slice(0, 80)}...`);
    return { ok: true, provider: 'noop' };
  }

  if (provider === 'twilio') {
    // TODO: require('twilio')(accountSid, authToken)
    //   .messages.create({ from: `whatsapp:${process.env.TWILIO_FROM}`, to: `whatsapp:${to}`, body })
    throw new Error('Twilio not yet configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM.');
  }

  if (provider === 'meta') {
    // TODO: Meta Cloud API v18+
    throw new Error('Meta Cloud API not yet configured.');
  }

  throw new Error(`Unknown WHATSAPP_PROVIDER: ${provider}`);
}

/**
 * Parse an inbound WhatsApp webhook payload into a normalised message object.
 * Extend this when you wire up a real provider.
 */
function parseInboundWebhook(body) {
  // Meta Cloud API shape (stub)
  if (body?.entry) {
    const msg = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (msg) {
      return {
        from: msg.from,
        text: msg.text?.body || '',
        messageId: msg.id,
        timestamp: msg.timestamp,
      };
    }
  }

  // Twilio shape (stub)
  if (body?.From && body?.Body) {
    return {
      from: body.From.replace('whatsapp:', ''),
      text: body.Body,
      messageId: body.MessageSid,
      timestamp: new Date().toISOString(),
    };
  }

  return null;
}

module.exports = { sendMessage, parseInboundWebhook };
