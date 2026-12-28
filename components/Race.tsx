"use client";

import { useEffect, useState } from "react";
import { Confetti } from "@/components/anim";
import { type Built, type Journey, LegTitle, Ranks, type Walker, Woods, journey, useLeg } from "@/components/Woods";
import { sound } from "@/lib/audio";
import type { Dict } from "@/lib/i18n";

/** One trip over the map after the last round: somebody the owl has just paid, or the winner going home. */
export type RaceData = { all: Walker[]; goal: number; past: Built[]; trip: Journey };

export const race = (all: Walker[], goal: number, past: Built[], home = false): RaceData => ({ all, goal, past, trip: journey(all, goal, past, home, true) });

/** The same map as during the game, with the same bridges and tunnels, so everyone is where they were left. */
export function Race({ data: { all, goal, past, trip }, t, before, after }: { data: RaceData; t: Dict; before: string; after: string }) {
  const { leg, arrived, done } = useLeg(trip, true);
  const [burst, setBurst] = useState(0);
  const home = trip.winners.length > 0;
  useEffect(() => {
    if (!arrived || !home) return;
    sound?.fanfare();
    setBurst((n) => n + 1);
  }, [arrived, home]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {burst > 0 && <Confetti key={burst} count={50} spread={1000} />}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <LegTitle leg={leg} idle={arrived ? after : before} ways={t.ways} />
      </div>
      <div className="woods">
        <Woods
          all={all}
          goal={goal}
          past={past}
          trip={trip}
          labels={{ start: t.startLabel, finish: t.finish }}
          onSetOff={(tier) => tier >= 3 && sound?.whoosh()}
          onArrive={(tier) => {
            sound?.land(tier === 5);
            if (tier === 5) setBurst((n) => n + 1);
          }}
        />
      </div>
      <Ranks all={all} done={done || arrived} />
    </div>
  );
}
