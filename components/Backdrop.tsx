import { rnd } from "@/lib/rnd";

/** The forest behind every page, at dusk so the cards in front stand out, with a few fireflies. */
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(4 + rnd(i) * 92).toFixed(1)}%`,
            top: `${(22 + rnd(i + 20) * 62).toFixed(1)}%`,
            animationDuration: `${(5 + rnd(i + 40) * 5).toFixed(1)}s`,
            animationDelay: `${(-rnd(i + 60) * 9).toFixed(1)}s`,
          }}
        />
      ))}
    </div>
  );
}
