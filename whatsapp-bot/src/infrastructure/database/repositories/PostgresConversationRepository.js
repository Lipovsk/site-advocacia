const Conversation = require("../../../domain/Conversation");
const ConversationStatus = require("../../../domain/ConversationStatus");
const ConversationRepository = require("../../../domain/repositories/ConversationRepository");

class PostgresConversationRepository extends ConversationRepository {
  constructor(databaseConnection) {
    super();
    this.databaseConnection = databaseConnection;
  }

  async findByPhone(phone) {
    const result = await this.databaseConnection.query(
      `SELECT *
       FROM conversations
       WHERE phone = $1
       ORDER BY id DESC
       LIMIT 1`,
      [phone]
    );

    return result.rows[0] ? this.toDomain(result.rows[0]) : null;
  }

  async create({ phone, workflowId, currentState }) {
    const protocol = await this.generateProtocol();
    const now = new Date();

    const result = await this.databaseConnection.query(
      `INSERT INTO conversations (
        protocol,
        phone,
        workflow_id,
        current_state,
        status,
        answers,
        started_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        protocol,
        phone,
        workflowId,
        currentState,
        ConversationStatus.IN_PROGRESS,
        {},
        now,
        now,
      ]
    );

    return this.toDomain(result.rows[0]);
  }

  async update(phone, data) {
    const conversation = await this.findByPhone(phone);

    if (!conversation) {
      return null;
    }

    const answers = {
      ...conversation.answers,
      ...(data.answers || {}),
    };

    const result = await this.databaseConnection.query(
      `UPDATE conversations
       SET workflow_id = $1,
           current_state = $2,
           answers = $3,
           updated_at = $4
       WHERE id = $5
       RETURNING *`,
      [
        data.workflowId || conversation.workflowId,
        data.currentState || conversation.currentState,
        answers,
        new Date(),
        conversation.id,
      ]
    );

    return this.toDomain(result.rows[0]);
  }

  async finish(phone, currentState = "FINISHED") {
    const conversation = await this.findByPhone(phone);

    if (!conversation) {
      return null;
    }

    const now = new Date();
    const result = await this.databaseConnection.query(
      `UPDATE conversations
       SET current_state = $1,
           status = $2,
           updated_at = $3,
           finished_at = $4
       WHERE id = $5
       RETURNING *`,
      [currentState, ConversationStatus.FINISHED, now, now, conversation.id]
    );

    return this.toDomain(result.rows[0]);
  }

  async reset(phone, data) {
    return this.create({
      phone,
      workflowId: data.workflowId,
      currentState: data.initialState,
    });
  }

  async exists(phone) {
    const result = await this.databaseConnection.query(
      `SELECT EXISTS (
        SELECT 1
        FROM conversations
        WHERE phone = $1
      ) AS exists`,
      [phone]
    );

    return result.rows[0].exists;
  }

  async generateProtocol() {
    const result = await this.databaseConnection.query(
      "SELECT nextval('conversation_protocol_seq') AS sequence"
    );

    const year = new Date().getFullYear();
    const number = String(result.rows[0].sequence).padStart(6, "0");

    return `AJ-${year}-${number}`;
  }

  toDomain(row) {
    return new Conversation({
      id: row.id,
      protocol: row.protocol,
      phone: row.phone,
      workflowId: row.workflow_id,
      currentState: row.current_state,
      answers: row.answers || {},
      status: row.status,
      startedAt: row.started_at,
      updatedAt: row.updated_at,
      finishedAt: row.finished_at,
    });
  }
}

module.exports = PostgresConversationRepository;
