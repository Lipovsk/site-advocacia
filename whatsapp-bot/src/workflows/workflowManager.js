class WorkflowManager {
  constructor() {
    this.workflows = new Map();
  }

  list() {
    return Array.from(this.workflows.values()).sort((current, next) => {
      return current.priority - next.priority;
    });
  }

  register(workflow) {
    if (!workflow || !workflow.id) {
      throw new Error("Workflow id is required");
    }

    this.workflows.set(workflow.id, workflow);

    return workflow;
  }

  findById(workflowId) {
    return this.workflows.get(workflowId) || null;
  }

  findByTrigger(message) {
    const normalizedMessage = this.normalize(message);

    return (
      this.list().find((workflow) => {
        return workflow.triggers.some((trigger) => {
          return this.normalize(trigger) === normalizedMessage;
        });
      }) || null
    );
  }

  getDefault() {
    const [defaultWorkflow] = this.list();

    if (!defaultWorkflow) {
      throw new Error("No workflow registered");
    }

    return defaultWorkflow;
  }

  normalize(value) {
    return String(value || "").trim().toLowerCase();
  }
}

module.exports = WorkflowManager;
