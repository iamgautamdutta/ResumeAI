import { createFileRoute } from "@tanstack/react-router";

import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile — ResumeAI" },
      { name: "description", content: "Your ResumeAI account details and career preferences." },
      { property: "og:title", content: "Profile — ResumeAI" },
      { property: "og:description", content: "Manage your ResumeAI account information." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const name = (user?.user_metadata?.['full_name'] as string) ?? "—";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold sm:text-3xl">Profile</h1>
      <Card>
        <CardContent className="space-y-4 p-6">
          <Row label="Full name" value={name} />
          <Row label="Email" value={user?.email ?? "—"} />
          <Row
            label="Member since"
            value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
