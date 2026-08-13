export interface Message {
  id: string;
  session_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

export interface ChatSession {
  id: string;
  user_id: string;
  title: string;
  model: "gpt-4o-mini" | "gpt-4o";
  message_count: number;
  created_at: string;
  updated_at: string;
}
