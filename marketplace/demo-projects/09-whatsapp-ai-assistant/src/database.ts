import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(__dirname, "..", "conversations.db");

let db: Database.Database;

export function initDb(): void {
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      phone      TEXT    NOT NULL,
      role       TEXT    NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
      content    TEXT    NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE INDEX IF NOT EXISTS idx_phone ON messages (phone, created_at);
  `);
}

function getDb(): Database.Database {
  if (!db) initDb();
  return db;
}

export function saveMessage(phone: string, role: "user" | "assistant" | "system", content: string): void {
  getDb()
    .prepare("INSERT INTO messages (phone, role, content) VALUES (?, ?, ?)")
    .run(phone, role, content);
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export function getHistory(phone: string, limit: number = 20): ChatMessage[] {
  const rows = getDb()
    .prepare(
      `SELECT role, content
       FROM (
         SELECT role, content, created_at
         FROM messages
         WHERE phone = ?
         ORDER BY created_at DESC
         LIMIT ?
       )
       ORDER BY created_at ASC`
    )
    .all(phone, limit) as ChatMessage[];
  return rows;
}

export function clearHistory(phone: string): void {
  getDb()
    .prepare("DELETE FROM messages WHERE phone = ?")
    .run(phone);
}
