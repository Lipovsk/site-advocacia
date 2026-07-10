const env = require("../config/env");

function getMessagesUrl() {
  return `https://graph.facebook.com/${env.graphApiVersion}/${env.phoneNumberId}/messages`;
}

async function requestWhatsAppApi(body) {
  const response = await fetch(getMessagesUrl(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const apiMessage =
      data.error?.message || data.error?.error_user_msg || "Erro desconhecido da WhatsApp Cloud API";

    throw new Error(`WhatsApp Cloud API error (${response.status}): ${apiMessage}`);
  }

  return data;
}

async function sendTextMessage(to, text) {
  return requestWhatsAppApi({
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: {
      body: text,
    },
  });
}

async function sendTemplate(to, templateName = "hello_world", languageCode = "en_US") {
  return requestWhatsAppApi({
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: templateName,
      language: {
        code: languageCode,
      },
    },
  });
}

async function markAsRead(messageId) {
  return requestWhatsAppApi({
    messaging_product: "whatsapp",
    status: "read",
    message_id: messageId,
  });
}

module.exports = {
  sendTextMessage,
  sendTemplate,
  markAsRead,
};
