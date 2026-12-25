/** The version that is live now. Open games compare it with their own (see components/app/app-updates.tsx). */
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ version: process.env.NEXT_PUBLIC_APP_VERSION ?? "dev" }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
