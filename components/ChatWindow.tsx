"use client";

import { useMemo, useRef, useState } from "react";
import { ChatInput } from "@/components/ChatInput";
import { MessageBubble } from "@/components/MessageBubble";
import { UploadBox } from "@/components/UploadBox";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

/**
 * Main chat container that ties upload, message history, and streaming responses together.
 */
export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

  const sessionId = useMemo(() => crypto.randomUUID(), []);
  const endRef = useRef<HTMLDivElement | null>(null);

  async function streamAssistantResponse(userMessage: string) {
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: userMessage }];
    setMessages(nextMessages);
    setIsLoading(true);
    setStatus(null);

    try {
      const response = await fetch(`${apiBaseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sessionId,
          message: userMessage,
          history: messages
        })
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to stream response.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      setMessages((current) => [...current, { role: "assistant", content: "" }]);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        assistantText += decoder.decode(value, { stream: true });

        setMessages((current) => {
          const clone = [...current];
          clone[clone.length - 1] = { role: "assistant", content: assistantText };
          return clone;
        });

        endRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected error.";
      setStatus(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-6 md:py-10">
      <UploadBox onUploaded={setStatus} />

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-panel/70 shadow-2xl backdrop-blur">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
          {messages.length === 0 ? (
            <div className="rounded-xl border border-border bg-slate-900/40 p-4 text-sm text-slate-300 animate-fadeIn">
              Ask questions after uploading a PDF. I will ground every answer using retrieved context.
            </div>
          ) : null}

          {messages.map((message, index) => (
            <MessageBubble key={`${message.role}-${index}`} role={message.role} content={message.content} />
          ))}

          {isLoading ? <p className="text-xs text-muted">Thinking with retrieved context...</p> : null}
          <div ref={endRef} />
        </div>

        <div className="border-t border-border p-3 md:p-4">
          <ChatInput disabled={isLoading} onSend={streamAssistantResponse} />
          {status ? <p className="mt-2 text-xs text-muted">{status}</p> : null}
        </div>
      </section>
    </main>
  );
}
