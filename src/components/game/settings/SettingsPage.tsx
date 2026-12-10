"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Lock } from "lucide-react";
import toast from "react-hot-toast";
import { AvatarPicker } from "~/components/game/character/AvatarPicker";
import { communicationFetch } from "~/components/game/communication/useCommunication";
import { SKIP_KEY, SOUND_KEY } from "~/components/game/items/enchantPrefs";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useUserContext } from "~/context/userContext";
import { playerProfileHref } from "~/game/players";
import { PASSWORD_MIN } from "~/lib/auth-rules";
import {
  DEFAULT_PLAYER_AVATAR,
  getPlayerAvatarBySrc,
} from "~/lib/player-avatars";
import { cn } from "~/lib/utils";
import type {
  AccountSettings,
  PrivacyKey,
  PrivacySettings,
} from "~/server/players/settings";

const INPUT = "h-9 border-0 bg-secondary/40";

const PRIVACY: { key: PrivacyKey; label: string; hint: string }[] = [
  {
    key: "appearOffline",
    label: "Appear offline",
    hint: "Others see you as offline and your last seen time stops updating.",
  },
  {
    key: "showInNearby",
    label: "Show me in Nearby",
    hint: "Players training the same skill in your location can see you.",
  },
  {
    key: "allowFriendRequests",
    label: "Allow friend requests",
    hint: "When off, nobody can send you a new request.",
  },
  {
    key: "messagesFriendsOnly",
    label: "Messages from friends only",
    hint: "Others can't start a new conversation with you. Existing ones stay open.",
  },
  {
    key: "allowProfileComments",
    label: "Allow profile comments",
    hint: "When off, only you can write on your profile.",
  },
];

/** The player's settings, grouped the way most games group them. */
export function SettingsPage({ settings }: { settings: AccountSettings }) {
  return (
    <div className="grid gap-4">
      <AccountSection settings={settings} />
      <ProfileSection name={settings.name} />
      <PrivacySection initial={settings.privacy} />
      <DeviceSection />
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="game-panel-flat min-w-0 p-4 sm:p-5">
      <h2 className="game-section-title">{title}</h2>
      {description ? (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      ) : null}
      <div className="mt-3 grid gap-1.5">{children}</div>
    </section>
  );
}

/** A label and hint on the left, its control on the right. */
function Row({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: ReactNode;
  htmlFor?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[8px] bg-secondary/25 px-3 py-2.5">
      <div className="min-w-0 flex-1 basis-56">
        <label htmlFor={htmlFor} className="text-[13px] font-medium">
          {label}
        </label>
        {hint ? (
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {hint}
          </p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function Switch({
  id,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
        checked ? "bg-primary" : "bg-secondary",
      )}
    >
      <span
        className={cn(
          "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-foreground shadow transition-transform",
          checked && "translate-x-4",
        )}
      />
    </button>
  );
}

function AccountSection({ settings }: { settings: AccountSettings }) {
  return (
    <Section title="Account">
      <Row
        label="Name"
        htmlFor="settings-name"
        hint="Name changes will be available from the store."
      >
        <div className="relative w-full sm:w-64">
          <Input
            id="settings-name"
            value={settings.name}
            disabled
            readOnly
            className={cn(INPUT, "pr-9")}
          />
          <Lock
            size={14}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      </Row>
      <Row label="Email" htmlFor="settings-email">
        <Input
          id="settings-email"
          value={settings.email ?? "None"}
          disabled
          readOnly
          className={cn(INPUT, "w-full sm:w-64")}
        />
      </Row>
      <Row
        label="Discord"
        hint={
          settings.discordLinked
            ? "You can sign in with Discord."
            : "Not linked to this account."
        }
      >
        {settings.discordLinked ? (
          <span className="inline-flex items-center gap-1 text-xs text-primary">
            <Check size={14} aria-hidden="true" />
            Linked
          </span>
        ) : null}
      </Row>
      {settings.hasPassword ? <PasswordForm /> : null}
    </Section>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [saving, setSaving] = useState(false);
  const mismatch = repeat.length > 0 && next !== repeat;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (next !== repeat) return;
    setSaving(true);
    try {
      await communicationFetch("/api/settings/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, next }),
      });
      setCurrent("");
      setNext("");
      setRepeat("");
      toast.success("Password changed.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="grid gap-2 rounded-[8px] bg-secondary/25 px-3 py-3"
    >
      <p className="text-[13px] font-medium">Change password</p>
      <div className="grid gap-2 sm:grid-cols-3">
        <Input
          type="password"
          autoComplete="current-password"
          placeholder="Current password"
          aria-label="Current password"
          value={current}
          onChange={(event) => setCurrent(event.target.value)}
          className={INPUT}
          required
        />
        <Input
          type="password"
          autoComplete="new-password"
          placeholder="New password"
          aria-label="New password"
          value={next}
          onChange={(event) => setNext(event.target.value)}
          className={INPUT}
          minLength={PASSWORD_MIN}
          required
        />
        <Input
          type="password"
          autoComplete="new-password"
          placeholder="Repeat new password"
          aria-label="Repeat new password"
          value={repeat}
          onChange={(event) => setRepeat(event.target.value)}
          className={INPUT}
          aria-invalid={mismatch}
          required
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <p
          className={cn(
            "text-xs",
            mismatch ? "text-destructive" : "text-muted-foreground",
          )}
          aria-live="polite"
        >
          {mismatch
            ? "The new passwords don't match."
            : `At least ${PASSWORD_MIN} characters.`}
        </p>
        <Button type="submit" size="sm" disabled={saving || mismatch}>
          {saving ? "Saving…" : "Change password"}
        </Button>
      </div>
    </form>
  );
}

function ProfileSection({ name }: { name: string }) {
  const { user } = useUserContext();
  const [open, setOpen] = useState(false);
  const avatar = getPlayerAvatarBySrc(user?.image) ?? DEFAULT_PLAYER_AVATAR;

  return (
    <Section title="Profile">
      <Row label="Avatar" hint={avatar.name}>
        <div className="flex items-center gap-3">
          <Image
            src={avatar.src}
            alt=""
            width={88}
            height={88}
            className="h-10 w-10 object-contain"
          />
          <Button size="sm" variant="soft" onClick={() => setOpen(true)}>
            Change
          </Button>
        </div>
      </Row>
      <Row label="Bio" hint="Written on your public profile.">
        <Button size="sm" variant="soft" asChild>
          <Link href={playerProfileHref(name)}>Edit on profile</Link>
        </Button>
      </Row>
      <AvatarPicker
        open={open}
        onOpenChange={setOpen}
        current={avatar}
        onSaved={() => undefined}
      />
    </Section>
  );
}

function PrivacySection({ initial }: { initial: PrivacySettings }) {
  const [privacy, setPrivacy] = useState(initial);
  const [saving, setSaving] = useState<PrivacyKey | null>(null);

  const change = async (key: PrivacyKey, value: boolean) => {
    const before = privacy;
    setPrivacy({ ...privacy, [key]: value });
    setSaving(key);
    try {
      setPrivacy(
        await communicationFetch<PrivacySettings>("/api/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [key]: value }),
        }),
      );
    } catch (error) {
      setPrivacy(before);
      toast.error((error as Error).message);
    } finally {
      setSaving(null);
    }
  };

  return (
    <Section title="Privacy" description="Saved as soon as you change them.">
      {PRIVACY.map((item) => (
        <Row
          key={item.key}
          label={item.label}
          hint={item.hint}
          htmlFor={`privacy-${item.key}`}
        >
          <Switch
            id={`privacy-${item.key}`}
            checked={privacy[item.key]}
            disabled={saving !== null}
            onChange={(value) => void change(item.key, value)}
          />
        </Row>
      ))}
    </Section>
  );
}

/** Preferences kept in this browser, read by the screens that use them. */
function DeviceSection() {
  const [sound, setSound] = useStoredFlag(SOUND_KEY, true);
  const [skip, setSkip] = useStoredFlag(SKIP_KEY, false);

  return (
    <Section title="This device" description="Saved in this browser only.">
      <Row
        label="Enchanting sound"
        hint="The hammer and result sounds at the enchanting bench."
        htmlFor="device-sound"
      >
        <Switch id="device-sound" checked={sound} onChange={setSound} />
      </Row>
      <Row
        label="Skip enchanting animation"
        hint="Show the result at once."
        htmlFor="device-skip"
      >
        <Switch id="device-skip" checked={skip} onChange={setSkip} />
      </Row>
    </Section>
  );
}

/** A "1"/"0" flag in localStorage, in the format the enchanting bench reads. */
function useStoredFlag(key: string, fallback: boolean) {
  const [value, setValue] = useState(fallback);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) setValue(stored === "1");
    } catch {
      // A blocked store only costs the player their preference.
    }
  }, [key]);

  const set = (next: boolean) => {
    setValue(next);
    try {
      window.localStorage.setItem(key, next ? "1" : "0");
    } catch {
      // A blocked store only costs the player their preference.
    }
  };
  return [value, set] as const;
}
