import { runScenario } from "@/lib/api";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const action = new URL(req.url).searchParams.get("action");
  const body = await req.json().catch(() => ({}));
  const r = await runScenario(id, action, body?.state);
  return Response.json(r.body, { status: r.status });
}
