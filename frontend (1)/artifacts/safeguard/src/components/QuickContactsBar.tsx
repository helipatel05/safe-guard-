import { Link } from "wouter";
import { Phone, MessageSquare, Plus } from "lucide-react";
import { useListContacts } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGeolocation } from "@/hooks/useGeolocation";

export function QuickContactsBar() {
  const { data: contacts, isLoading } = useListContacts();
  const { position } = useGeolocation(true);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">
          Loading contacts...
        </CardContent>
      </Card>
    );
  }

  if (!contacts || contacts.length === 0) {
    return (
      <Card data-testid="card-no-contacts">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-muted-foreground mb-3">
            No emergency contacts yet
          </p>
          <Link href="/contacts">
            <Button size="sm" data-testid="button-add-first-contact">
              <Plus className="h-4 w-4 mr-1" />
              Add a contact
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  function buildSmsHref(phone: string) {
    if (position) {
      const mapsUrl = `https://maps.google.com/?q=${position.latitude},${position.longitude}`;
      return `sms:${phone}?body=${encodeURIComponent(`I need help. My location: ${mapsUrl}`)}`;
    }
    return `sms:${phone}?body=${encodeURIComponent("I need help.")}`;
  }

  return (
    <div className="space-y-2" data-testid="list-quick-contacts">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground px-1">
        Quick reach
      </p>
      {contacts.slice(0, 3).map((c) => (
        <Card key={c.id} data-testid={`card-quick-contact-${c.id}`}>
          <CardContent className="p-3 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
              {c.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">
                {c.name}
                {c.isPrimary && (
                  <span className="ml-2 text-xs font-normal text-primary">
                    Primary
                  </span>
                )}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {c.relation} • {c.phone}
              </p>
            </div>
            <a
              href={`tel:${c.phone}`}
              className="rounded-lg bg-primary text-primary-foreground p-2 hover-elevate"
              data-testid={`button-call-${c.id}`}
              aria-label={`Call ${c.name}`}
            >
              <Phone className="h-4 w-4" />
            </a>
            <a
              href={buildSmsHref(c.phone)}
              className="rounded-lg bg-muted text-foreground p-2 hover-elevate"
              data-testid={`button-sms-${c.id}`}
              aria-label={`Message ${c.name}`}
            >
              <MessageSquare className="h-4 w-4" />
            </a>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
