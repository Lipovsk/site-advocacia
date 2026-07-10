CREATE TABLE IF NOT EXISTS message_logs (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER REFERENCES conversations(id),
  sender VARCHAR(30),
  message TEXT,
  created_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_message_logs_conversation_id ON message_logs(conversation_id);
