const { conversationEngine, persona } = require("../config/container");
const env = require("../config/env");
const whatsappService = require("../services/whatsappService");

function verifyWebhook(req, res) {
  const mode = req.query["hub.mode"];
  const verifyToken = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && verifyToken === env.verifyToken) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
}

async function receiveMessage(req, res) {
  console.log("Webhook POST recebido");
  console.log(JSON.stringify(req.body, null, 2));

  const body = req.body;

  try {
    const status = body.entry?.[0]?.changes?.[0]?.value?.statuses?.[0];

    if (status) {
      console.log(`Status: ${status.status}`);
      console.log(`Recipient ID: ${status.recipient_id}`);
      console.log(`Message ID: ${status.id}`);

      return res.sendStatus(200);
    }

    const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (!message) {
      const localEvent = extractLocalEvent(body);

      if (localEvent) {
        const response = await conversationEngine.handleMessage(localEvent.userId, localEvent.text);

        return res.status(200).json(response);
      }

      console.log("Payload sem mensagem real");

      return res.sendStatus(200);
    }

    const from = message.from;
    const messageId = message.id;
    const type = message.type;
    const text = message.text?.body;
    const replyTo = env.whatsappReplyToOverride || from;
    const isManualTest = isManualTestMessage(messageId);

    console.log(`From: ${from}`);
    console.log(`Message ID: ${messageId}`);
    console.log(`Type: ${type}`);
    console.log(`Text: ${text}`);

    if (type !== "text") {
      await safeSendTextMessage(
        replyTo,
        "No momento, a Aurora entende apenas mensagens de texto. Por favor, envie sua solicitação em texto."
      );

      return res.sendStatus(200);
    }

    if (messageId && !isManualTest) {
      await safeMarkAsRead(messageId);
    }

    const response = await conversationEngine.handleMessage(from, text);

    if (isManualTest) {
      console.log("Modo teste manual: resposta da Aurora:");
      console.log(response.message);

      return res.sendStatus(200);
    }

    await safeSendTextMessage(replyTo, response.message);

    return res.sendStatus(200);
  } catch (error) {
    console.error(error.message);

    return res.sendStatus(200);
  }
}

function extractLocalEvent(body) {
  const userId = body.userId || body.from || body.phone;
  const text = body.message || body.text || body.body;

  if (!userId || !text) {
    return null;
  }

  return {
    userId,
    text,
  };
}

function isManualTestMessage(messageId) {
  return messageId === "teste-message-id" || String(messageId || "").startsWith("teste-");
}

async function safeSendTextMessage(to, text) {
  try {
    await whatsappService.sendTextMessage(to, text);
  } catch (error) {
    console.error(error.message);
  }
}

async function safeMarkAsRead(messageId) {
  try {
    await whatsappService.markAsRead(messageId);
  } catch (error) {
    console.error(error.message);
  }
}

module.exports = {
  verifyWebhook,
  receiveMessage,
};
