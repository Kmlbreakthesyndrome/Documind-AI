import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

type MessageBubbleProps = {
  role: "user" | "assistant";
  content: string;
};

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Single chat message bubble styled differently for user vs assistant roles.
 */
export function MessageBubble({ role, content }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={cn("flex w-full animate-slideUp", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl border px-4 py-3 text-sm leading-6 shadow-lg md:max-w-[75%]",
          isUser
            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-50"
            : "border-border bg-panel text-slate-100"
        )}
      >
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
}
