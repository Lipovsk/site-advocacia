CREATE SEQUENCE IF NOT EXISTS conversation_protocol_seq;

CREATE TABLE IF NOT EXISTS conversations (
  id SERIAL PRIMARY KEY,
  protocol VARCHAR(30) UNIQUE,
  phone VARCHAR(30),
  workflow_id VARCHAR(50),
  current_state VARCHAR(50),
  status VARCHAR(30),
  answers JSONB NOT NULL DEFAULT '{}',
  started_at TIMESTAMP,
  updated_at TIMESTAMP,
  finished_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS idx_conversations_phone ON conversations(phone);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(status);
CREATE INDEX IF NOT EXISTS idx_conversations_workflow_id ON conversations(workflow_id);
