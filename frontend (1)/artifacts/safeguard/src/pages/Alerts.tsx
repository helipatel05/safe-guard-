import { useMemo } from "react";
import { Bell, MapPin, CheckCircle2, AlertCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListAlerts,
  useResolveAlert,
  getListAlertsQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { AppHeader } from "@/components/AppHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

function fmtDate(d: string | Date): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString();
}

export default function Alerts() {
  const { data: alerts, isLoading } = useListAlerts();
  const resolve = useResolveAlert();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const sorted = useMemo(() => {
    if (!alerts) return [];
    return [...alerts].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [alerts]);

  async function handleResolve(id: number) {
    try {
      await resolve.mutateAsync({ id });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() }),
        queryClient.invalidateQueries({
          queryKey: getGetDashboardSummaryQueryKey(),
        }),
      ]);
      toast({ title: "Marked safe" });
    } catch (err) {
      toast({
        title: "Could not resolve",
        description: err instanceof Error ? err.message : "",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/40 to-white pb-20">
      <AppHeader />
      <main className="mx-auto max-w-md px-4 pt-4 space-y-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Alert log</h1>
          <p className="text-xs text-muted-foreground">
            History of every SOS triggered from your account
          </p>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : sorted.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No alerts yet. Stay safe.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2" data-testid="list-alerts">
            {sorted.map((a) => {
              const isActive = a.status === "active";
              return (
                <Card key={a.id} data-testid={`card-alert-${a.id}`}>
                  <CardContent className="p-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`rounded-lg p-2 ${
                          isActive
                            ? "bg-destructive/10 text-destructive"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isActive ? (
                          <AlertCircle className="h-5 w-5" />
                        ) : (
                          <CheckCircle2 className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium text-foreground capitalize">
                            {a.triggerType.replace(/_/g, " ")}
                          </p>
                          <Badge
                            variant={isActive ? "destructive" : "secondary"}
                            data-testid={`badge-status-${a.id}`}
                          >
                            {a.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {fmtDate(a.createdAt)}
                        </p>
                        {a.latitude != null && a.longitude != null && (
                          <a
                            href={`https://maps.google.com/?q=${a.latitude},${a.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-primary inline-flex items-center gap-1 mt-1 hover:underline"
                            data-testid={`link-map-${a.id}`}
                          >
                            <MapPin className="h-3 w-3" />
                            {a.latitude.toFixed(4)}, {a.longitude.toFixed(4)}
                          </a>
                        )}
                        {isActive && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-2"
                            onClick={() => handleResolve(a.id)}
                            disabled={resolve.isPending}
                            data-testid={`button-resolve-${a.id}`}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Mark safe
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
