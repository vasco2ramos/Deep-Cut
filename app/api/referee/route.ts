import { NextResponse } from "next/server";

export const maxDuration = 30;

/**
 * Called when a game ends. Passes the request to the Supabase function with this
 * deployment's identity token, which is only available on the server.
 */
export async function POST(req: Request) {
  const token = req.headers.get("x-vercel-oidc-token") ?? process.env.VERCEL_OIDC_TOKEN;
  if (!token) return NextResponse.json({ error: "no identity token" }, { status: 503 });
  try {
    const { code, play } = await req.json();
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/referee`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-vercel-oidc": token },
      body: JSON.stringify({ code, play }),
      signal: AbortSignal.timeout(28000),
    });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch (e) {
    console.error("referee", (e as Error).message);
    return NextResponse.json({ error: "referee unavailable" }, { status: 503 });
  }
}
