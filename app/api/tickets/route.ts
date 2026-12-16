import { getDb, safely } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const tickets = (await safely(() => getDb().listTickets())) ?? [];
  return Response.json({ tickets });
}
