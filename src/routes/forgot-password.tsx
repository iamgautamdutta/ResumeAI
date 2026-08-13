import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { BrandMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — ResumeAI" },
      {
        name: "description",
        content: "Request a secure password reset link for your ResumeAI account.",
      },
      { property: "og:title", content: "Reset your password — ResumeAI" },
      {
        property: "og:description",
        content: "Enter your email and we'll send a secure link to reset your ResumeAI password.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  function startCooldown() {
    setCooldown(60);
    const timer = setInterval(() => {
      setCooldown((c) => {
        if (c <= 1) {
          clearInterval(timer);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);

    if (resetError) {
      // Safe diagnostics only — never tokens or passwords.
      console.error("[auth] resetPasswordForEmail failed", {
        code: resetError.code,
        status: resetError.status,
        message: resetError.message,
      });
      if (resetError.status === 429) {
        toast.error("Too many requests. Please wait a minute and try again.");
        return;
      }
    }

    // Always show a neutral result to prevent account enumeration.
    setSent(true);
    startCooldown();
    toast.success("If an account exists for this email, a reset link has been sent.");
  }

  return (
    <div className="flex min-h-screen items-center justify-center gradient-hero px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <BrandMark showTagline />
        </div>
        <Card className="mt-8 shadow-glow">
          <CardContent className="p-6 sm:p-8">
            <h1 className="text-2xl font-bold">Reset your password</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter the email address associated with your account and we&apos;ll send you a secure
              password reset link.
            </p>

            {sent ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-lg border border-border bg-secondary/40 p-4 text-sm">
                  If an account exists for this email, a reset link has been sent. Open the email and
                  follow the link to choose a new password. The link expires shortly for your security.
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={cooldown > 0 || loading}
                  onClick={(e) => onSubmit(e as unknown as React.FormEvent)}
                >
                  {cooldown > 0 ? `Resend available in ${cooldown} seconds` : "Resend email"}
                </Button>
              </div>
            ) : (
              <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email address</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(ev) => setEmail(ev.target.value)}
                    aria-invalid={Boolean(error)}
                    required
                  />
                  {error ? <p className="text-xs text-destructive">{error}</p> : null}
                </div>
                <Button type="submit" className="w-full gradient-brand border-0" disabled={loading}>
                  {loading ? "Sending…" : "Send reset link"}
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
