const express = require("express");
const webhookRoutes = require("./routes/webhook");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  return res.status(200).send("Bot WhatsApp funcionando.");
});

app.use(webhookRoutes);

module.exports = app;
