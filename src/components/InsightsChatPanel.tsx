"use client";

import { useState, useRef, useEffect } from "react";
import { Send, User, Bot, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface InsightsChatPanelProps {
  contextVerbatims: string[];
}

export default function InsightsChatPanel({ contextVerbatims }: InsightsChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "I have loaded the specific audience signals for this theme. Ask me anything about how this audience thinks, feels, or speaks." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          context: contextVerbatims,
        }),
      });

      const data = await res.json();
      if (res.ok && data.reply) {
        setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: "Error: Could not retrieve intelligence connection." }]);
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(prev => [...prev, { role: "assistant", content: "Exception: Engine disconnected." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-surface-container-low border border-outline-variant/10 rounded-2xl overflow-hidden mt-6">
      <div className="p-4 border-b border-outline-variant/10 flex items-center gap-2 bg-neutral-900/30">
        <Sparkles className="w-4 h-4 text-brand" />
        <h3 className="font-bold text-sm text-neutral-100 font-display">Chat with this Audience Signal</h3>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[400px]">
        {messages.map((m, idx) => (
          <div key={idx} className={cn("flex gap-3", m.role === "assistant" ? "flex-row" : "flex-row-reverse")}>
            <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center shrink-0", 
              m.role === "assistant" ? "bg-neutral-800 text-brand" : "bg-brand/10 text-brand border border-brand/20"
            )}>
              {m.role === "assistant" ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <div className={cn("px-4 py-3 rounded-2xl max-w-[85%] text-sm font-body leading-relaxed", 
              m.role === "assistant" 
                ? "bg-neutral-800/50 text-neutral-300 rounded-tl-none border border-neutral-800" 
                : "bg-surface-container-high text-neutral-200 rounded-tr-none border border-outline-variant/5"
            )}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-neutral-800 text-brand flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-neutral-800/50 text-neutral-400 rounded-tl-none border border-neutral-800 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand/50 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand/50 animate-bounce delay-75" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand/50 animate-bounce delay-150" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-neutral-900/30 border-t border-outline-variant/10">
        <form onSubmit={handleSend} className="relative">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Ask about this specific pattern..."
            className="w-full bg-neutral-950 border border-outline-variant/20 rounded-xl py-3 pl-4 pr-12 text-sm text-neutral-200 focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/20 font-body placeholder:text-neutral-600 transition-all"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg bg-[#5925dc] hover:bg-brand disabled:opacity-50 disabled:bg-neutral-800 text-neutral-950 transition-colors"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
