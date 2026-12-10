import { NextResponse, type NextRequest } from "next/server";
import { getServerAuthSession } from "~/server/auth";
import { listNearbyPlayers } from "~/server/players";
import { respond } from "~/server/players/respond";
import { toVocationalActionTypeFromSkillName } from "~/utils/vocations";

export const dynamic = "force-dynamic";

/** Players here running the same skill: `?skill=Fishing`. */
export async function GET(request: NextRequest) {
  const session = await getServerAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const skill = toVocationalActionTypeFromSkillName(
    request.nextUrl.searchParams.get("skill") ?? "",
  );
  if (!skill) {
    return NextResponse.json({ error: "Unknown skill" }, { status: 400 });
  }
  return respond(async () => ({
    players: await listNearbyPlayers(session.user.id, skill),
  }));
}
