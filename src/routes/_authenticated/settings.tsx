import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — ResumeAI" },
      { name: "description", content: "Manage your ResumeAI account, privacy and session settings." },
      { property: "og:title", content: "Settings — ResumeAI" },
      { property: "og:description", content: "Account and privacy settings for ResumeAI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold sm:text-3xl">Settings</h1>
      <Card>
        <CardContent className="space-y-4 p-6">
          <div>
            <h2 className="text-sm font-semibold">Privacy</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Resume files are stored in a private bucket and are only readable by your account.
              Analyses are never shared or used to train models.
            </p>
          </div>
          <div className="border-t border-border pt-4">
            <h2 className="text-sm font-semibold">Session</h2>
            <Button
              variant="outline"
              className="mt-3"
              onClick={async () => {
                await signOut();
                navigate({ to: "/" });
              }}
            >
              Log out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
