import { initialState } from "@/lib/sim/initial";
import { getDb } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() { return Response.json({ state: initialState(), db: getDb().kind }); }
