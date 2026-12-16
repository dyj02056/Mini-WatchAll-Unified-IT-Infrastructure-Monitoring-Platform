import { getDb, safely } from "@/lib/db";
import { SEED_ASSETS } from "@/lib/db/types";
export const dynamic = "force-dynamic";
export async function GET() {
  const assets = (await safely(() => getDb().listAssets())) ?? SEED_ASSETS;
  return Response.json({ assets });
}
