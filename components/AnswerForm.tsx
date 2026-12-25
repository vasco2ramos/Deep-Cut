"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TimerRing, WordReveal } from "@/components/anim";
import { sound } from "@/lib/audio";

/**
 * Prompt, clock and answer box, shared by solo games and phones.
 * Sends once: on submit, or by itself when time runs out. If `onSubmit`
 * resolves to false (a dropped connection), the box opens again for a retry.
 */
export function AnswerForm({
  prompt,
  deadline,
  total,
  placeholder,
  submitLabel,
  header,
  ticks = false,
  onSubmit,
}: {
  prompt: string;
  deadline: number;
  total: number;
  placeholder: string;
  submitLabel: string;
  header?: React.ReactNode;
  ticks?: boolean;
  onSubmit: (text: string) => Promise<boolean>;
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const sent = useRef(false);
  const retryAt = useRef(0);
  const textRef = useRef(text);
  textRef.current = text;

  const send = useCallback(
    async (value: string) => {
      if (sent.current) return;
      sent.current = true;
      setSending(true);
      if (await onSubmit(value)) return;
      retryAt.current = Date.now() + 1000;
      sent.current = false;
      setSending(false);
    },
    [onSubmit],
  );

  useEffect(() => {
    let last = 0;
    const id = setInterval(() => {
      const now = Date.now();
      if (now >= deadline && now >= retryAt.current) send(textRef.current);
      const left = Math.ceil((deadline - now) / 1000);
      if (ticks && left !== last && left > 0 && left <= 5 && !sent.current) sound?.tick(left <= 2);
      last = left;
    }, 100);
    return () => clearInterval(id);
  }, [deadline, send, ticks]);

  return (
    <div className="panel" style={{ gap: 16 }}>
      <div className="row">
        {header ?? <span />}
        <TimerRing deadline={deadline} total={total} size={62} />
      </div>
      <WordReveal text={prompt} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        style={{ display: "flex", flexDirection: "column", gap: 12 }}
      >
        <input
          type="text"
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={80}
          placeholder={placeholder}
          aria-label={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={sending || !text.trim()}>{submitLabel}</button>
      </form>
    </div>
  );
}
