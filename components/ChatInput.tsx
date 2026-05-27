"use client";

import { useState } from "react";
import { SendHorizonal } from "lucide-react";

type ChatInputProps = {
  disabled?: boolean;
  onSend: (message: string) => Promise<void>;
};

/**
 * Input box and send action for user prompts.
 */
export function ChatInput({ disabled, onSend }: ChatInputProps) {
  const [value, setValue] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const message = value.trim();
    if (!message || disabled) return;

    setValue("");
    await onSend(message);
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 rounded-2xl border border-border bg-panel p-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={disabled}
        placeholder="Ask a question about your uploaded document..."
        className="h-11 flex-1 bg-transparent px-3 text-sm text-slate-100 outline-none placeholder:text-slate-400"
      />
      <button
        type="submit"
        disabled={disabled || value.trim().length === 0}
        className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-medium text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <SendHorizonal className="h-4 w-4" />
        Send
      </button>
    </form>
  );
}
