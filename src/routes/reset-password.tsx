import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BrandMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Create a new password — ResumeAI" },
      { name: "description", content: "Choose a new password for your ResumeAI account." },
      { property: "og:title", content: "Create a new password — ResumeAI" },
      {
        property: "og:description",
        content: "Finish resetting your ResumeAI password with a secure recovery link.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

const RULES = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { label: "One number", test: (v: string) => /[0-9]/.test(v) },
];

function strengthOf(value: string) {
  const passed = RULES.filter((r) => r.test(value)).length + (value.length >= 12 ? 1 : 0);
  if (passed <= 2) return { label: "Weak", pct: 33, tone: "bg-destructive" };
  if (passed <= 4) return { label: "Medium", pct: 66, tone: "bg-warning" };
  return { label: "Strong", pct: 100, tone: "bg-success" };
}

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState<"checking" | "authorized" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // The recovery link puts a short-lived recovery session in place. Only that
  // session authorizes the password change — nothing is trusted from the form.
  useEffect(() => {
    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || session) setReady("authorized");
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setReady(data.session ? "authorized" : "invalid");
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const strength = strengthOf(password);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (RULES.some((r) => !r.test(password))) {
      next['password'] = "Password must meet all requirements below.";
    }
    if (password !== confirm) next['confirm'] = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setLoading(false);
      console.error("[auth] updateUser(password) failed", {
        code: error.code,
        status: error.status,
        message: error.message,
      });
      toast.error(
        error.code === "same_password"
          ? "Choose a password different from your current one."
          : "Could not reset your password. Request a new reset link and try again.",
      );
      return;
    }

    // Invalidate the recovery session so the link cannot be reused.
    await supabase.auth.signOut();
    setLoading(false);
    toast.success("Password reset successfully. Please log in with your new password.");
    navigate({ to: "/login", replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center gradient-hero px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <BrandMark showTagline />
        </div>
        <Card className="mt-8 shadow-glow">
          <CardContent className="p-6 sm:p-8">
            <h1 className="text-2xl font-bold">Create a new password</h1>

            {ready === "checking" ? (
              <p className="mt-4 text-sm text-muted-foreground">Verifying your reset link…</p>
            ) : ready === "invalid" ? (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  This password reset link is invalid or has expired. Request a new one to continue.
                </p>
                <Button asChild className="w-full gradient-brand border-0">
                  <Link to="/forgot-password">Request a new link</Link>
                </Button>
              </div>
            ) : (
              <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="password">New password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(ev) => setPassword(ev.target.value)}
                    aria-invalid={Boolean(errors['password'])}
                    required
                  />
                  {password ? (
                    <div className="space-y-1 pt-1">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className={`h-full rounded-full transition-all ${strength.tone}`}
                          style={{ width: `${strength.pct}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">Strength: {strength.label}</p>
                    </div>
                  ) : null}
                  {errors['password'] ? (
                    <p className="text-xs text-destructive">{errors['password']}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirm">Confirm new password</Label>
                  <Input
                    id="confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(ev) => setConfirm(ev.target.value)}
                    aria-invalid={Boolean(errors['confirm'])}
                    required
                  />
                  {errors['confirm'] ? (
                    <p className="text-xs text-destructive">{errors['confirm']}</p>
                  ) : null}
                </div>

                <ul className="space-y-1 text-xs text-muted-foreground">
                  {RULES.map((r) => (
                    <li key={r.label} className={r.test(password) ? "text-success" : undefined}>
                      {r.test(password) ? "✓" : "•"} {r.label}
                    </li>
                  ))}
                </ul>

                <Button type="submit" className="w-full gradient-brand border-0" disabled={loading}>
                  {loading ? "Resetting…" : "Reset Password"}
                </Button>
              </form>
            )}

            <p className="mt-6 text-center text-sm text-muted-foreground">
              <Link to="/login" className="font-semibold text-primary hover:underline">
                ← Back to Login
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
