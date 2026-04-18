import { useState, useRef, useEffect, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Send, Bot, User, RefreshCw, GraduationCap, ExternalLink } from "lucide-react";

const BASE_URL = import.meta.env.BASE_URL || "/";

async function sendChatMessage({ message, sessionId }) {
  const res = await fetch(`${BASE_URL}api/chat`.replace(/\/+/g, "/").replace(":/", "://"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, sessionId }),
  });
  if (!res.ok) throw new Error("Failed to send message");
  return res.json();
}

const QUICK_ACTIONS = [
  { label: "Courses", query: "What courses and programs are offered at PET Engineering College?" },
  { label: "Admissions", query: "How do I get admission to PET Engineering College? What is the admission process?" },
  { label: "Fees", query: "What are the fees structure and scholarship options at PET Engineering College?" },
  { label: "Placements", query: "Tell me about placement opportunities and companies that recruit from PET Engineering College." },
  { label: "Contact", query: "What is the contact information and address of PET Engineering College?" },
];

const FAQ_SUGGESTIONS = [
  "What departments are available?",
  "What are the hostel facilities?",
  "Is PET Engineering College affiliated to Anna University?",
  "What sports facilities are available?",
  "How do I apply for a scholarship?",
  "What is the highest placement package?",
];

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm PETBot, your AI assistant for PET Engineering College. I can help you with information about courses, admissions, fees, placements, facilities, and more. How can I assist you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [sessionId] = useState(() => `session-${Date.now()}`);
  const [showFaq, setShowFaq] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const chatMutation = useMutation({
    mutationFn: sendChatMessage,
  });

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const sendMessage = useCallback(
    async (text) => {
      if (!text.trim() || chatMutation.isPending) return;

      const userMsg = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text.trim(),
      };

      const typingMsg = {
        id: "typing",
        role: "assistant",
        content: "",
        isTyping: true,
      };

      setMessages((prev) => [...prev, userMsg, typingMsg]);
      setInput("");
      setShowFaq(false);

      try {
        const result = await chatMutation.mutateAsync({ message: text.trim(), sessionId });

        setMessages((prev) => [
          ...prev.filter((m) => m.id !== "typing"),
          {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            content: result.reply,
            sources: result.sources,
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== "typing"),
          {
            id: `error-${Date.now()}`,
            role: "assistant",
            content:
              "Sorry, I encountered an error. Please try again or visit https://petengg.ac.in/ directly.",
          },
        ]);
      }
    },
    [chatMutation, sessionId]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Hello! I'm PETBot, your AI assistant for PET Engineering College. I can help you with information about courses, admissions, fees, placements, facilities, and more. How can I assist you today?",
      },
    ]);
    setShowFaq(true);
  };

  const formatContent = (content) => {
    const lines = content.split("\n");
    return lines.map((line, i) => {
      if (line.startsWith("- ")) {
        return (
          <div key={i} className="flex gap-2 my-0.5">
            <span className="shrink-0 text-primary mt-0.5">•</span>
            <span>{line.slice(2)}</span>
          </div>
        );
      }
      if (line.match(/^\d+\./)) {
        const dotIndex = line.indexOf(".");
        return (
          <div key={i} className="flex gap-2 my-0.5">
            <span className="shrink-0 text-primary mt-0.5">{line.slice(0, dotIndex + 1)}</span>
            <span>{line.slice(dotIndex + 1).trim()}</span>
          </div>
        );
      }
      if (line.trim() === "") return <div key={i} className="h-2" />;
      return <p key={i} className="my-0.5">{line}</p>;
    });
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="shrink-0 border-b border-border bg-card shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1
                className="text-base font-semibold text-foreground leading-tight"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                PETBot
              </h1>
              <p className="text-xs text-muted-foreground">PET Engineering College AI Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="https://petengg.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-primary hover:underline"
              data-testid="link-college-website"
            >
              <ExternalLink className="w-3 h-3" />
              Official Site
            </a>
            <button
              onClick={handleReset}
              className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              title="New conversation"
              data-testid="button-reset-chat"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Quick Action Buttons */}
      <div className="shrink-0 border-b border-border bg-card/50">
        <div className="max-w-4xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto pb-2">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.label}
              onClick={() => sendMessage(action.query)}
              disabled={chatMutation.isPending}
              className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors border border-border disabled:opacity-50"
              data-testid={`button-quick-${action.label.toLowerCase()}`}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        <div className="max-w-4xl mx-auto px-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 chat-message-appear ${
                message.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
              data-testid={`message-${message.role}-${message.id}`}
            >
              {/* Avatar */}
              <div
                className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.role === "assistant"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary border border-border text-secondary-foreground"
                }`}
              >
                {message.role === "assistant" ? (
                  <Bot className="w-4 h-4" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </div>

              {/* Bubble */}
              <div
                className={`flex flex-col gap-1 max-w-[80%] ${
                  message.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-sm"
                      : "bg-card border border-border text-card-foreground rounded-tl-sm shadow-xs"
                  }`}
                >
                  {message.isTyping ? (
                    <div className="flex gap-1.5 items-center py-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="typing-dot w-2 h-2 rounded-full bg-muted-foreground block"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-0.5">{formatContent(message.content)}</div>
                  )}
                </div>

                {/* Sources */}
                {message.sources && message.sources.length > 0 && !message.isTyping && (
                  <div className="flex flex-wrap gap-1 px-1">
                    {message.sources.map((src) => (
                      <a
                        key={src}
                        href={src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-muted-foreground hover:text-primary flex items-center gap-0.5 transition-colors"
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                        {new URL(src).hostname}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* FAQ Suggestions */}
          {showFaq && messages.length <= 1 && (
            <div className="py-2">
              <p className="text-xs text-muted-foreground mb-2 px-1">Common questions:</p>
              <div className="flex flex-col gap-2">
                {FAQ_SUGGESTIONS.map((faq) => (
                  <button
                    key={faq}
                    onClick={() => sendMessage(faq)}
                    className="text-left px-3 py-2 rounded-xl border border-border bg-card hover:border-primary hover:bg-primary/5 text-sm text-foreground transition-all duration-150"
                  >
                    {faq}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="shrink-0 border-t border-border bg-card/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <form onSubmit={handleSubmit} className="flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about courses, admissions, fees, placements..."
              rows={1}
              disabled={chatMutation.isPending}
              className="flex-1 resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-60 min-h-[44px] max-h-[120px] overflow-y-auto"
              style={{
                height: Math.min(120, Math.max(44, input.split("\n").length * 22 + 22)),
              }}
              data-testid="input-chat-message"
            />
            <button
              type="submit"
              disabled={!input.trim() || chatMutation.isPending}
              className="shrink-0 w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity shadow-sm"
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-[10px] text-muted-foreground text-center mt-1.5">
            Press Enter to send · Shift+Enter for new line · Verify important info at{" "}
            <a
              href="https://petengg.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary"
            >
              petengg.ac.in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
