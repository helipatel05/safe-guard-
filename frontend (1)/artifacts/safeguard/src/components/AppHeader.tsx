import { Link, useLocation } from "wouter";
import { Shield, Bell, Users, Home, LogOut, Heart } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";

export function AppHeader() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/contacts", label: "Contacts", icon: Users },
    { href: "/alerts", label: "Alerts", icon: Bell },
    { href: "/helplines", label: "Help", icon: Heart },
  ];

  return (
    <header
      className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b border-border"
      data-testid="header-app"
    >
      <div className="mx-auto max-w-md px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          <span className="font-semibold text-foreground">SafeGuard</span>
        </Link>
        <div className="flex items-center gap-2">
          {user && (
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              data-testid="button-logout"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      <nav className="mx-auto max-w-md px-4 pb-2 flex gap-1">
        {navItems.map((item) => {
          const isActive =
            location === item.href ||
            (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted"
              }`}
              data-testid={`link-nav-${item.label.toLowerCase()}`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
