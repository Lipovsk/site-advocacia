class ConversationRepository {
  findByPhone(phone) {
    throw new Error("Method not implemented");
  }

  create({ phone, workflowId, currentState }) {
    throw new Error("Method not implemented");
  }

  update(phone, data) {
    throw new Error("Method not implemented");
  }

  finish(phone, currentState) {
    throw new Error("Method not implemented");
  }

  reset(phone, data) {
    throw new Error("Method not implemented");
  }

  exists(phone) {
    throw new Error("Method not implemented");
  }
}

module.exports = ConversationRepository;
