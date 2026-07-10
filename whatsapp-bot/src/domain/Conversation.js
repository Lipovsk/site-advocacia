const ConversationStatus = require("./ConversationStatus");

class Conversation {
  constructor({
    id,
    protocol,
    phone,
    workflowId,
    currentState,
    answers = {},
    status = ConversationStatus.IN_PROGRESS,
    startedAt = new Date(),
    updatedAt = new Date(),
    finishedAt = null,
  }) {
    this.id = id;
    this.protocol = protocol;
    this.phone = phone;
    this.workflowId = workflowId;
    this.currentState = currentState;
    this.answers = answers;
    this.status = status;
    this.startedAt = startedAt;
    this.updatedAt = updatedAt;
    this.finishedAt = finishedAt;
  }

  update({ workflowId, currentState, answers = {} }) {
    this.workflowId = workflowId || this.workflowId;
    this.currentState = currentState || this.currentState;
    this.answers = {
      ...this.answers,
      ...answers,
    };
    this.updatedAt = new Date();

    return this;
  }

  finish(currentState = "FINISHED") {
    this.currentState = currentState;
    this.status = ConversationStatus.FINISHED;
    this.updatedAt = new Date();
    this.finishedAt = this.updatedAt;

    return this;
  }
}

module.exports = Conversation;
