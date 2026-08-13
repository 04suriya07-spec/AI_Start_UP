"use client";
import { useState, useEffect, useRef } from "react";
import { MessageSquare, Plus, Send, Bot, User } from "lucide-react";
import type { ChatSession, Message } from "@/lib/types";

export default function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState<"gpt-4o-mini" | "gpt-4o">("gpt-4o-mini");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadSessions() {
    const res = await fetch("/api/sessions");
    const data = await res.json();
    setSessions(data);
    if (data.length > 0 && !currentSession) {
      setCurrentSession(data[0]);
      loadMessages(data[0].id);
    }
  }

  async function loadMessages(sessionId: string) {
    const res = await fetch(`/api/sessions/${sessionId}/messages`);
    const data = await res.json();
    setMessages(data);
  }

  async function newSession() {
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model }),
    });
    const session = await res.json();
    setSessions((prev) => [session, ...prev]);
    setCurrentSession(session);
    setMessages([]);
  }

  async function sendMessage() {
    if (!input.trim() || !currentSession || loading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      session_id: currentSession.id,
      role: "user",
      content: input,
      created_at: new Date().toISOString(),
    };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      session_id: currentSession.id,
      role: "assistant",
      content: "",
      created_at: new Date().toISOString(),
    };
    setMessages([...newMessages, assistantMessage]);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        sessionId: currentSession.id,
        model,
      }),
    });

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let content = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const lines = decoder.decode(value).split("\n");
      for (const line of lines) {
        if (line.startsWith("data: ") && line !== "data: [DONE]") {
          try {
            const { text } = JSON.parse(line.slice(6));
            content += text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMessage.id ? { ...m, content } : m
              )
            );
          } catch {
            // skip malformed lines
          }
        }
      }
    }

    setLoading(false);
    loadSessions();
  }

  return (
    <div className="flex h-screen bg-gray-950 text-white">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h1 className="text-lg font-bold flex items-center gap-2">
            <Bot size={20} /> AI Chat
          </h1>
        </div>
        <div className="p-3">
          <button
            onClick={newSession}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-sm font-medium transition"
          >
            <Plus size={16} /> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setCurrentSession(s);
                loadMessages(s.id);
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm truncate transition ${
                currentSession?.id === s.id ? "bg-gray-700" : "hover:bg-gray-800"
              }`}
            >
              <MessageSquare size={14} className="inline mr-2 opacity-60" />
              {s.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        <div className="border-b border-gray-800 px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-gray-400">
            {currentSession?.title || "Select a chat"}
          </span>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as typeof model)}
            className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs"
          >
            <option value="gpt-4o-mini">GPT-4o Mini</option>
            <option value="gpt-4o">GPT-4o</option>
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <Bot size={48} className="mb-3 opacity-30" />
              <p>Start a conversation</p>
            </div>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {m.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                  <Bot size={16} />
                </div>
              )}
              <div
                className={`max-w-2xl px-4 py-2 rounded-2xl text-sm whitespace-pre-wrap ${
                  m.role === "user" ? "bg-blue-600" : "bg-gray-800"
                }`}
              >
                {m.content ||
                  (loading && m.role === "assistant" ? (
                    <span className="animate-pulse">...</span>
                  ) : (
                    ""
                  ))}
              </div>
              {m.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                  <User size={16} />
                </div>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-gray-800 p-4">
          <div className="flex gap-2 max-w-4xl mx-auto">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Message AI..."
              rows={1}
              className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm resize-none focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl transition"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
