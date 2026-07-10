const Conversation = require("../../domain/Conversation");
const ConversationRepository = require("../../domain/repositories/ConversationRepository");

class MemoryConversationRepository extends ConversationRepository {
  constructor() {
    super();
    this.conversations = new Map();
    this.sequence = 0;
  }

  findByPhone(phone) {
    return this.conversations.get(phone) || null;
  }

  create({ phone, workflowId, currentState }) {
    const conversation = new Conversation({
      id: this.generateId(),
      protocol: this.generateProtocol(),
      phone,
      workflowId,
      currentState,
    });

    this.conversations.set(phone, conversation);

    return conversation;
  }

  update(phone, data) {
    const conversation = this.findByPhone(phone);

    if (!conversation) {
      return null;
    }

    conversation.update(data);
    this.conversations.set(phone, conversation);

    return conversation;
  }

  finish(phone, currentState) {
    const conversation = this.findByPhone(phone);

    if (!conversation) {
      return null;
    }

    conversation.finish(currentState);
    this.conversations.set(phone, conversation);

    return conversation;
  }

  reset(phone, data) {
    const resetData =
      typeof data === "string"
        ? { workflowId: null, initialState: data }
        : data;

    this.conversations.delete(phone);

    return this.create({
      phone,
      workflowId: resetData.workflowId,
      currentState: resetData.initialState,
    });
  }

  exists(phone) {
    return this.conversations.has(phone);
  }

  generateId() {
    return `${Date.now()}-${this.sequence + 1}`;
  }

  generateProtocol() {
    this.sequence += 1;

    const year = new Date().getFullYear();
    const number = String(this.sequence).padStart(6, "0");

    return `AJ-${year}-${number}`;
  }
}

module.exports = MemoryConversationRepository;
