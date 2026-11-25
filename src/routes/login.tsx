import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { BrandMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — ResumeAI" },
      { name: "description", content: "Log in to ResumeAI to analyze your resume and track your ATS scores." },
      { property: "og:title", content: "Log in — ResumeAI" },
      { property: "og:description", content: "Access your ResumeAI dashboard, analyses and career assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [resending, setResending] = useState(false);

  async function resendVerification() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      toast.error("Enter your email address first.");
      return;
    }
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: normalizedEmail,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    setResending(false);
    if (error) {
      console.error("[auth] resend verification failed", {
        code: error.code,
        status: error.status,
        message: error.message,
      });
    }
    toast.success("If a verification is pending for this email, a new link has been sent.");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    const next: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) next['email'] = "Enter a valid email address.";
    if (password.length < 8) next['password'] = "Password must be at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    setLoading(false);
    if (error) {
      // Never logs the password — only the provider's error code/message.
      console.error("[auth] signInWithPassword failed", {
        code: error.code,
        status: error.status,
        message: error.message,
      });
      if (error.code === "email_not_confirmed") {
        setUnconfirmed(true);
        toast.error("Please verify your email before logging in.");
        return;
      }
      setUnconfirmed(false);
      toast.error("Invalid email or password.");
      return;
    }
    if (!data.session) {
      toast.error("Could not start a session. Please try again.");
      return;
    }
    setUnconfirmed(false);
    toast.success("Welcome back!");
    navigate({ to: "/dashboard" });
  }



  return (
    <div className="flex min-h-screen items-center justify-center gradient-hero px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <BrandMark showTagline />
        </div>
        <Card className="mt-8 shadow-glow">
          <CardContent className="p-6 sm:p-8">
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="mt-1 text-sm text-muted-foreground">Log in to continue your analysis.</p>
            <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors['email'])}
                  required
                />
                {errors['email'] ? <p className="text-xs text-destructive">{errors['email']}</p> : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(errors['password'])}
                  required
                />
                {errors['password'] ? (
                  <p className="text-xs text-destructive">{errors['password']}</p>
                ) : null}
                <div className="pt-1 text-right">
                  <Link
                    to="/forgot-password"
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
              </div>
              {unconfirmed ? (
                <div className="rounded-lg border border-border bg-secondary/40 p-3 text-sm">
                  <p className="text-muted-foreground">Please verify your email before logging in.</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    disabled={resending}
                    onClick={resendVerification}
                  >
                    {resending ? "Sending…" : "Resend verification email"}
                  </Button>
                </div>
              ) : null}
              <Button type="submit" className="w-full gradient-brand border-0" disabled={loading}>
                {loading ? "Signing in…" : "Log in"}
              </Button>

            </form>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              No account?{" "}
              <Link to="/register" className="font-semibold text-primary hover:underline">
                Create one
              </Link>
            </p>
          </CardContent>
        </Card>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}
