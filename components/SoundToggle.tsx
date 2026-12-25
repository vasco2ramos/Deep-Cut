"use client";

import { useEffect, useState } from "react";
import { sound } from "@/lib/audio";

/** Speaker button: unlocks audio on first press and remembers mute. */
export function SoundToggle({ size = 40 }: { size?: number }) {
  const [muted, setMuted] = useState(true);
  useEffect(() => setMuted(sound?.muted ?? true), []);

  function toggle() {
    // After a reload the browser stays silent until a tap: the first one turns sound on.
    const waiting = !sound.unlocked;
    sound.unlock();
    const next = waiting && !muted ? false : !muted;
    sound.setMuted(next);
    setMuted(next);
  }

  return (
    <button
      className="ghost"
      onClick={toggle}
      aria-label={muted ? "Sound on" : "Sound off"}
      style={{ width: size, height: size, padding: 0, display: "grid", placeItems: "center", borderRadius: 12 }}
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
        {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />}
      </svg>
    </button>
  );
}
