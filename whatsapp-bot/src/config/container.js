const fs = require("fs");
const path = require("path");
const env = require("./env");
const createConversationEngine = require("../conversation/conversationEngine");
const MemoryConversationRepository = require("../infrastructure/repositories/MemoryConversationRepository");
const DatabaseConnection = require("../infrastructure/database/connection");
const PostgresConversationRepository = require("../infrastructure/database/repositories/PostgresConversationRepository");
const Aurora = require("../persona/Aurora");
const WorkflowManager = require("../workflows/workflowManager");

function createDatabaseConfig() {
  if (env.databaseUrl) {
    return {
      connectionString: env.databaseUrl,
    };
  }

  return {
    host: env.database.host,
    port: env.database.port,
    database: env.database.name,
    user: env.database.user,
    password: env.database.password,
  };
}

const databaseConnection = env.useDatabase
  ? new DatabaseConnection(createDatabaseConfig())
  : null;

const conversationRepository = env.useDatabase
  ? new PostgresConversationRepository(databaseConnection)
  : new MemoryConversationRepository();

const workflowManager = new WorkflowManager();
const persona = Aurora;

function loadWorkflows() {
  const workflowsPath = path.join(__dirname, "..", "workflows");

  fs.readdirSync(workflowsPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(workflowsPath, entry.name, "workflow.js"))
    .filter((workflowPath) => fs.existsSync(workflowPath))
    .forEach((workflowPath) => {
      workflowManager.register(require(workflowPath));
    });
}

loadWorkflows();

const conversationEngine = createConversationEngine({
  conversationRepository,
  workflowManager,
  persona,
});

module.exports = {
  conversationEngine,
  conversationRepository,
  databaseConnection,
  workflowManager,
  persona,
};
