"use client";

import { useEffect, useState } from "react";
import { sound } from "@/lib/audio";

/** Speaker button: unlocks audio on first press and remembers mute. */
export function SoundToggle({ size = 40 }: { size?: number }) {
  const [muted, setMuted] = useState(true);
  useEffect(() => setMuted(sound?.muted ?? true), []);

  function toggle() {
    sound.unlock();
    sound.setMuted(!muted);
    setMuted(!muted);
  }

  return (
    <button
      className="ghost"
      onClick={toggle}
      aria-label={muted ? "Sound on" : "Sound off"}
      style={{ width: size, height: size, padding: 0, display: "grid", placeItems: "center", borderRadius: 12, fontSize: size * 0.45 }}
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
