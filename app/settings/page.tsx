"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  KeyRound,
  LogOut,
  Mail,
  RotateCcw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useEmber, useToast } from "@/lib/store";
import { Avatar, Button, Card, Pill, SectionTitle, Sheet } from "@/components/ui";
import { TextInput } from "@/components/forms";

export default function SettingsPage() {
  const { parent, children, updateParent, resetDemo } = useEmber();
  const { showToast } = useToast();
  const router = useRouter();

  const [tab, setTab] = useState<"account" | "password" | "about" | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <header className="animate-rise">
        <h1 className="text-[1.7rem] font-semibold tracking-[-0.025em] text-navy">Settings</h1>
        <p className="mt-1 text-[0.88rem] text-navy-muted">Your account and app details.</p>
      </header>

      {/* parent card */}
      <Card className="animate-rise flex items-center gap-4 p-5">
        <Avatar name={parent.name} tone="lavender" size="lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[1.02rem] font-semibold text-navy">{parent.name}</p>
          <p className="truncate text-[0.8rem] text-navy-muted">{parent.email}</p>
        </div>
        <Pill tone="gold">
          <ShieldCheck size={12} />
          Parent
        </Pill>
      </Card>

      {/* account */}
      <section className="animate-rise">
        <SectionTitle>Account</SectionTitle>
        <Card className="overflow-hidden">
          <SettingRow
            icon={<UserRound size={17} />}
            label="Name"
            value={parent.name}
            onClick={() => setTab("account")}
          />
          <SettingRow
            icon={<Mail size={17} />}
            label="Email"
            value={parent.email}
            onClick={() => setTab("account")}
          />
          <SettingRow
            icon={<KeyRound size={17} />}
            label="Change password"
            value="••••••••"
            onClick={() => setTab("password")}
          />
        </Card>
      </section>

      {/* help / about */}
      <section className="animate-rise">
        <SectionTitle>Help &amp; about</SectionTitle>
        <Card className="overflow-hidden">
          <button
            onClick={() => setTab("about")}
            className="flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors hover:bg-cream/70"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-[#8A6121]">
              <ShieldCheck size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.9rem] font-semibold text-navy">
                Ember — Safe, strong and secure
              </span>
              <span className="block text-[0.76rem] text-navy-muted">
                Simple parental controls · MVP v1.0
              </span>
            </span>
            <ChevronRight size={18} className="text-navy/25" />
          </button>
        </Card>
      </section>

      {/* data */}
      <section className="animate-rise">
        <SectionTitle>Demo data</SectionTitle>
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="text-[0.88rem] font-semibold text-navy">Reset the demo family</p>
              <p className="mt-0.5 text-[0.76rem] leading-relaxed text-navy-muted">
                Restores Maya and Leo with their tasks and limits. Saved only in this browser.
              </p>
            </div>
            <Button
              variant={confirmReset ? "danger" : "soft"}
              size="sm"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  return;
                }
                resetDemo();
                setConfirmReset(false);
                showToast("Demo family restored");
              }}
              className="shrink-0 gap-1.5"
            >
              <RotateCcw size={14} />
              {confirmReset ? "Tap to confirm" : "Reset"}
            </Button>
          </div>
        </Card>
      </section>

      <div className="animate-rise pt-1">
        <Button
          variant="outline"
          full
          size="lg"
          onClick={() => {
            showToast("Signed out");
            router.push("/");
          }}
          className="gap-2 border-rose/20 text-rose hover:border-rose/35 hover:bg-rose-soft/50"
        >
          <LogOut size={17} />
          Log out
        </Button>
        <p className="mt-4 text-center text-[0.72rem] leading-relaxed text-navy-muted/80">
          Ember keeps your family's data on this device.
          <br />
          No ID data stored · No tracking · No selling family data.
        </p>
      </div>

      <p className="pb-1 text-center text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-navy-muted/50">
        MVP v1.0 · {children.length} {children.length === 1 ? "child" : "children"} on your plan
      </p>

      <AccountSheet
        open={tab === "account"}
        parent={parent}
        onClose={() => setTab(null)}
        onSave={(patch) => {
          updateParent(patch);
          setTab(null);
          showToast("Account updated");
        }}
      />
      <PasswordSheet
        open={tab === "password"}
        onClose={() => setTab(null)}
        onSave={() => {
          setTab(null);
          showToast("Password updated");
        }}
      />
      <AboutSheet open={tab === "about"} onClose={() => setTab(null)} />
    </div>
  );
}

function SettingRow({
  icon,
  label,
  value,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-3.5 border-b border-line/60 px-4 py-3.5 text-left transition-colors last:border-b-0 hover:bg-cream/70"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream-deep text-navy/70">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.8rem] font-medium text-navy-muted">{label}</span>
        <span className="block truncate text-[0.9rem] font-semibold text-navy">{value}</span>
      </span>
      <ChevronRight
        size={18}
        className="text-navy/25 transition-transform group-hover:translate-x-0.5 group-hover:text-navy/45"
      />
    </button>
  );
}

function AccountSheet({
  open,
  parent,
  onClose,
  onSave,
}: {
  open: boolean;
  parent: { name: string; email: string };
  onClose: () => void;
  onSave: (patch: { name: string; email: string }) => void;
}) {
  const [name, setName] = useState(parent.name);
  const [email, setEmail] = useState(parent.email);
  const [error, setError] = useState<string | null>(null);

  return (
    <Sheet open={open} onClose={onClose} title="Your account" description="Update how Ember greets you.">
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = name.trim();
          if (trimmed.length < 2) {
            setError("Please enter your name.");
            return;
          }
          if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            setError("Please enter a valid email address.");
            return;
          }
          setError(null);
          onSave({ name: trimmed, email: email.trim() });
        }}
      >
        <TextInput
          label="Name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          data-autofocus
          maxLength={60}
        />
        <TextInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
          }}
          autoComplete="email"
        />
        {error && (
          <p role="alert" className="text-[0.78rem] font-medium text-rose">
            {error}
          </p>
        )}
        <div className="flex gap-3 pt-1">
          <Button type="button" variant="soft" full onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" full>
            Save changes
          </Button>
        </div>
      </form>
    </Sheet>
  );
}

function PasswordSheet({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
}) {
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setNext("");
    setConfirm("");
    setError(null);
  };

  return (
    <Sheet
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Change password"
      description="Use at least 8 characters."
    >
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (next.length < 8) {
            setError("Password needs at least 8 characters.");
            return;
          }
          if (next !== confirm) {
            setError("Those passwords don't match.");
            return;
          }
          setError(null);
          reset();
          onSave();
        }}
      >
        <TextInput
          label="New password"
          type="password"
          value={next}
          onChange={(e) => {
            setNext(e.target.value);
            setError(null);
          }}
          autoComplete="new-password"
          data-autofocus
        />
        <TextInput
          label="Confirm password"
          type="password"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            setError(null);
          }}
          autoComplete="new-password"
        />
        {error && (
          <p role="alert" className="text-[0.78rem] font-medium text-rose">
            {error}
          </p>
        )}
        <div className="flex gap-3 pt-1">
          <Button
            type="button"
            variant="soft"
            full
            onClick={() => {
              reset();
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" full>
            Update password
          </Button>
        </div>
      </form>
    </Sheet>
  );
}

function AboutSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="About Ember">
      <div className="space-y-5">
        <div className="rounded-[1.1rem] border border-line bg-paper p-5 text-center">
          <p className="text-[1.05rem] font-semibold tracking-[-0.01em] text-navy">
            Ember — Safe, strong and secure
          </p>
          <p className="mt-1.5 text-[0.82rem] leading-relaxed text-navy-muted">
            Simple parental controls that turn screen time into earned time.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-cream-deep px-3 py-1 text-[0.72rem] font-semibold text-navy-muted">
            MVP v1.0
          </div>
        </div>
        <ul className="space-y-2.5 text-[0.82rem] leading-relaxed text-navy-muted">
          <li>
            <span className="font-semibold text-navy">Privacy first.</span> No ID data stored, no
            tracking, no selling family data.
          </li>
          <li>
            <span className="font-semibold text-navy">On this device.</span> Tasks, limits and
            profiles are saved locally in this browser for the demo.
          </li>
          <li>
            <span className="font-semibold text-navy">Thoughtfully simple.</span> Limits, bedtime
            and rewards — nothing you don't need.
          </li>
        </ul>
        <Button variant="primary" full onClick={onClose}>
          Got it
        </Button>
      </div>
    </Sheet>
  );
}
