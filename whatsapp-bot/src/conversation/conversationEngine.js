const ConversationStatus = require("../domain/ConversationStatus");

function normalize(value) {
  return String(value || "").trim();
}

function normalizeAnswer(state, message, persona) {
  const value = normalize(message);

  if (state.saveValueFrom && persona[state.saveValueFrom]) {
    return persona[state.saveValueFrom][value];
  }

  return value;
}

function getState(workflow, stateId) {
  const state = workflow.flow[stateId];

  if (!state) {
    throw new Error(`Conversation state not found: ${workflow.id}.${stateId}`);
  }

  return state;
}

function getValueByPath(source, path) {
  return path.split(".").reduce((value, key) => {
    if (!value) {
      return undefined;
    }

    return value[key];
  }, source);
}

function resolveMessage(persona, state, conversation) {
  const messageFactory = persona[state.message];

  if (!messageFactory) {
    throw new Error(`Persona message not found: ${state.message}`);
  }

  const args = (state.messageArgs || []).map((path) => getValueByPath(conversation, path));

  return messageFactory.call(persona, ...args);
}

function resolveInvalidMessage(persona, state) {
  const messageFactory = persona[state.invalidMessage];

  if (!messageFactory) {
    throw new Error(`Persona invalid message not found: ${state.invalidMessage}`);
  }

  return messageFactory.call(persona);
}

function resolveStartMessage(persona, workflow, conversation) {
  return resolveMessage(persona, getState(workflow, workflow.initialState), conversation);
}

function resolveWorkflowForMessage(workflowManager, message) {
  return workflowManager.findByTrigger(message) || workflowManager.getDefault();
}

function createConversationEngine({ conversationRepository, workflowManager, persona }) {
  async function start(phone, message) {
    const workflow = resolveWorkflowForMessage(workflowManager, message);
    const conversation = await conversationRepository.create({
      phone,
      workflowId: workflow.id,
      currentState: workflow.initialState,
    });
    const startState = getState(workflow, workflow.initialState);
    const activeState = await activateInitialState(phone, workflow, startState);

    return {
      state: activeState.id,
      message: resolveStartMessage(persona, workflow, conversation),
      finished: false,
    };
  }

  async function restart(phone, message) {
    const workflow = resolveWorkflowForMessage(workflowManager, message);
    const conversation = await conversationRepository.reset(phone, {
      workflowId: workflow.id,
      initialState: workflow.initialState,
    });
    const startState = getState(workflow, workflow.initialState);
    const activeState = await activateInitialState(phone, workflow, startState);

    return {
      state: activeState.id,
      message: resolveStartMessage(persona, workflow, conversation),
      finished: false,
    };
  }

  async function activateInitialState(phone, workflow, startState) {
    if (!startState.autoAdvance) {
      return startState;
    }

    const nextState = getState(workflow, startState.next);

    await conversationRepository.update(phone, {
      workflowId: workflow.id,
      currentState: nextState.id,
    });

    return nextState;
  }

  async function handleMessage(phone, message) {
    if (!(await conversationRepository.exists(phone))) {
      return start(phone, message);
    }

    const conversation = await conversationRepository.findByPhone(phone);

    if (conversation.status === ConversationStatus.FINISHED) {
      return restart(phone, message);
    }

    const workflow = workflowManager.findById(conversation.workflowId);

    if (!workflow) {
      throw new Error(`Workflow not found: ${conversation.workflowId}`);
    }

    const currentState = getState(workflow, conversation.currentState);
    const validator = workflow.validators[currentState.validator];

    if (!validator) {
      throw new Error(`Validator not found: ${workflow.id}.${currentState.validator}`);
    }

    if (!validator({ value: message, persona, conversation, workflow })) {
      return {
        state: currentState.id,
        message: resolveInvalidMessage(persona, currentState),
        finished: false,
        answers: conversation.answers,
      };
    }

    const answers = currentState.saveAs
      ? { [currentState.saveAs]: normalizeAnswer(currentState, message, persona) }
      : {};

    const nextState = getState(workflow, currentState.next);
    const isFinished = nextState.next === null;

    await conversationRepository.update(phone, {
      workflowId: workflow.id,
      currentState: nextState.id,
      answers,
    });

    if (isFinished) {
      await conversationRepository.finish(phone, nextState.id);
    }

    const updatedConversation = await conversationRepository.findByPhone(phone);

    return {
      state: nextState.id,
      message: resolveMessage(persona, nextState, updatedConversation),
      finished: isFinished,
      answers: updatedConversation.answers,
    };
  }

  return {
    handleMessage,
    start,
    restart,
  };
}

module.exports = createConversationEngine;
