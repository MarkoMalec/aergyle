import { NextResponse } from "next/server";
import { getServerAuthSession } from "~/server/auth";
import { playerErrorMessage } from "~/server/playerError";
import { updatePrivacy } from "~/server/players/settings";

export const dynamic = "force-dynamic";

/** Saves one or more of the player's privacy switches. */
export async function PATCH(request: Request) {
  const session = await getServerAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body: unknown = await request.json().catch(() => null);
  try {
    return NextResponse.json(await updatePrivacy(session.user.id, body));
  } catch (error) {
    return NextResponse.json(
      { error: playerErrorMessage(error, "Could not save") },
      { status: 400 },
    );
  }
}
