import { NextResponse } from "next/server";
import { getServerAuthSession } from "~/server/auth";
import { playerErrorMessage } from "~/server/playerError";
import { changePassword } from "~/server/players/settings";
import { sharedRateLimiter } from "~/server/security/rateLimit";

export const dynamic = "force-dynamic";

// Guessing the current password from a stolen session stays slow.
const attemptsByPlayer = sharedRateLimiter("password-change", {
  limit: 5,
  windowMs: 15 * 60_000,
});

export async function POST(request: Request) {
  const session = await getServerAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const limit = attemptsByPlayer.hit(session.user.id);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many tries. Wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }
  const body = (await request.json().catch(() => null)) as {
    current?: unknown;
    next?: unknown;
  } | null;
  if (typeof body?.current !== "string" || typeof body.next !== "string") {
    return NextResponse.json({ error: "Fill in both fields" }, { status: 400 });
  }
  try {
    await changePassword(session.user.id, body.current, body.next);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: playerErrorMessage(error, "Could not change the password") },
      { status: 400 },
    );
  }
}
