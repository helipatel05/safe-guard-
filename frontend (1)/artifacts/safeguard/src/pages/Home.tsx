import { useGetDashboardSummary } from "@workspace/api-client-react";
import { AppHeader } from "@/components/AppHeader";
import { SosButton } from "@/components/SosButton";
import { LocationCard } from "@/components/LocationCard";
import { MapView } from "@/components/MapView";
import { QuickContactsBar } from "@/components/QuickContactsBar";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  const { data: summary } = useGetDashboardSummary();

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/40 to-white pb-20">
      <AppHeader />
      <main className="mx-auto max-w-md px-4 pt-4 space-y-5">
        <div className="grid grid-cols-3 gap-2">
          <StatCard
            label="Alerts"
            value={summary?.totalAlerts ?? 0}
            testId="stat-total-alerts"
          />
          <StatCard
            label="Active"
            value={summary?.activeAlerts ?? 0}
            testId="stat-active-alerts"
          />
          <StatCard
            label="Contacts"
            value={summary?.contactsCount ?? 0}
            testId="stat-contacts"
          />
        </div>

        <div className="flex justify-center pt-4 pb-2">
          <SosButton />
        </div>

        <LocationCard />
        <MapView />
        <QuickContactsBar />
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  testId,
}: {
  label: string;
  value: number;
  testId: string;
}) {
  return (
    <Card>
      <CardContent className="p-3 text-center">
        <p
          className="text-2xl font-bold text-foreground tabular-nums"
          data-testid={testId}
        >
          {value}
        </p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}
