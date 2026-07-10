const express = require("express");
const webhookController = require("../controllers/webhookController");

const router = express.Router();

router.get("/webhook", webhookController.verifyWebhook);
router.post("/webhook", webhookController.receiveMessage);

module.exports = router;
