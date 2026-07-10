const env = require("../config/env");
const whatsappService = require("../services/whatsappService");

async function main() {
  if (!env.testRecipientPhone) {
    throw new Error("TEST_RECIPIENT_PHONE is required to send a test WhatsApp message");
  }

  const response = await whatsappService.sendTextMessage(
    env.testRecipientPhone,
    "Olá! Esta é uma mensagem de teste da Aurora."
  );

  console.log("Mensagem de teste enviada com sucesso.");
  console.log(JSON.stringify(response, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
