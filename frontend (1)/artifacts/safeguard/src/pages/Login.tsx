import { Shield, MapPin, Bell, Users } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";

export default function Login() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-pink-50 to-white">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="rounded-2xl bg-primary/10 p-5 mb-6">
          <Shield className="h-14 w-14 text-primary" strokeWidth={2} />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">SafeGuard</h1>
        <p className="text-muted-foreground mb-10 max-w-xs">
          Your personal safety companion. One tap sends help instantly.
        </p>

        <div className="grid grid-cols-1 gap-3 w-full max-w-xs mb-10">
          <FeatureRow
            icon={Bell}
            title="One-tap SOS"
            description="Trigger an alert in a single tap"
          />
          <FeatureRow
            icon={MapPin}
            title="Live location"
            description="Share GPS instantly with your contacts"
          />
          <FeatureRow
            icon={Users}
            title="Trusted circle"
            description="Manage your emergency contacts"
          />
        </div>

        <Button
          size="lg"
          className="w-full max-w-xs h-12 text-base"
          onClick={login}
          data-testid="button-login"
        >
          Sign in to continue
        </Button>
      </div>
      <footer className="text-center py-4 text-xs text-muted-foreground">
        Stay aware. Stay safe.
      </footer>
    </div>
  );
}

function FeatureRow({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Shield;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-white p-4 text-left">
      <div className="rounded-lg bg-primary/10 p-2">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="flex-1">
        <p className="font-medium text-foreground text-sm">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
