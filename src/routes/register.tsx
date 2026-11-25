import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { BrandMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create your account — ResumeAI" },
      { name: "description", content: "Create a free ResumeAI account to analyze your resume against any job description." },
      { property: "og:title", content: "Create your account — ResumeAI" },
      { property: "og:description", content: "Free AI resume analysis, ATS scoring and career guidance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const normalizedEmail = form.email.trim().toLowerCase();
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 2) next['fullName'] = "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) next['email'] = "Enter a valid email address.";
    if (form.password.length < 8) next['password'] = "Password must be at least 8 characters.";
    if (form.password !== form.confirm) next['confirm'] = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: form.password,
      options: {
        data: { full_name: form.fullName.trim() },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });
    setLoading(false);
    if (error) {
      console.error("[auth] signUp failed", {
        code: error.code,
        status: error.status,
        message: error.message,
      });
      toast.error(error.message.includes("registered") ? "That email is already registered." : error.message);
      return;
    }

    if (!data.session) {
      // Email confirmation is required for this project's auth settings.
      toast.success("Account created. Check your email to confirm, then log in.");
      navigate({ to: "/login" });
      return;
    }

    toast.success("Account created. Welcome to ResumeAI!");
    navigate({ to: "/dashboard" });
  }


  const fields = [
    { id: "fullName", label: "Full name", type: "text", autoComplete: "name" },
    { id: "email", label: "Email", type: "email", autoComplete: "email" },
    { id: "password", label: "Password", type: "password", autoComplete: "new-password" },
    { id: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" },
  ] as const;

  return (
    <div className="flex min-h-screen items-center justify-center gradient-hero px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <BrandMark showTagline />
        </div>
        <Card className="mt-8 shadow-glow">
          <CardContent className="p-6 sm:p-8">
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Free forever for your first analyses.
            </p>
            <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
              {fields.map((f) => (
                <div key={f.id} className="space-y-1.5">
                  <Label htmlFor={f.id}>{f.label}</Label>
                  <Input
                    id={f.id}
                    type={f.type}
                    autoComplete={f.autoComplete}
                    value={form[f.id]}
                    onChange={set(f.id)}
                    aria-invalid={Boolean(errors[f.id])}
                    required
                  />
                  {errors[f.id] ? <p className="text-xs text-destructive">{errors[f.id]}</p> : null}
                </div>
              ))}
              <Button type="submit" className="w-full gradient-brand border-0" disabled={loading}>
                {loading ? "Creating account…" : "Create account"}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-primary hover:underline">
                Log in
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
