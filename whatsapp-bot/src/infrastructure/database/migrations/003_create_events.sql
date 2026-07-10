CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER REFERENCES conversations(id),
  event_type VARCHAR(80),
  payload JSONB,
  created_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_events_conversation_id ON events(conversation_id);
CREATE INDEX IF NOT EXISTS idx_events_event_type ON events(event_type);
