DROP TABLE IF EXISTS documents_v2;

CREATE TABLE documents_v2 (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id INTEGER,
  user_id INTEGER NOT NULL DEFAULT 0,
  filename TEXT NOT NULL,
  path TEXT NOT NULL,
  type TEXT,
  created_at TEXT NOT NULL
);

INSERT INTO documents_v2 (id, application_id, user_id, filename, path, type, created_at)
  SELECT d.id, d.application_id, 0, d.filename, d.path, d.type, d.created_at FROM documents d;

DROP TABLE documents;
ALTER TABLE documents_v2 RENAME TO documents;
