"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Game } from "@/components/Game";

function Trip() {
  const category = useSearchParams().get("cat");
  return <Game key={category ?? "all"} mode="random" category={category} />;
}

export default function TripPage() {
  return (
    <Suspense>
      <Trip />
    </Suspense>
  );
}
