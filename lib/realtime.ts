import { RealtimeClient } from "@supabase/realtime-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/** Loaded once a room is open (see useRoom), so the first screens don't wait for it. */
export const realtime = new RealtimeClient(`${URL.replace(/^http/, "ws")}/realtime/v1`, { params: { apikey: KEY }, accessToken: async () => KEY });
