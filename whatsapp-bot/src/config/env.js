const dotenv = require("dotenv");

dotenv.config();

const requiredEnvVars = [
  "PORT",
  "VERIFY_TOKEN",
  "ACCESS_TOKEN",
  "PHONE_NUMBER_ID",
  "GRAPH_API_VERSION",
];

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(", ")}`);
}

const useDatabase = process.env.USE_DATABASE === "true";
const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
const requiredDatabaseVars = ["DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD"];
const missingDatabaseVars = requiredDatabaseVars.filter((envVar) => !process.env[envVar]);

if (useDatabase && !hasDatabaseUrl && missingDatabaseVars.length > 0) {
  throw new Error(
    `Missing required database environment variables: ${missingDatabaseVars.join(", ")}`
  );
}

module.exports = {
  port: process.env.PORT,
  useDatabase,
  databaseUrl: process.env.DATABASE_URL,
  database: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
  verifyToken: process.env.VERIFY_TOKEN,
  accessToken: process.env.ACCESS_TOKEN,
  phoneNumberId: process.env.PHONE_NUMBER_ID,
  graphApiVersion: process.env.GRAPH_API_VERSION,
  testRecipientPhone: process.env.TEST_RECIPIENT_PHONE,
  whatsappReplyToOverride: process.env.WHATSAPP_REPLY_TO_OVERRIDE,
};
