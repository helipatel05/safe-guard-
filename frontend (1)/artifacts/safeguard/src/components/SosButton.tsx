import { useState, useCallback } from "react";
import { AlertTriangle, Loader2, Phone } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateAlert,
  useListContacts,
  getListAlertsQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { getCurrentPosition } from "@/hooks/useGeolocation";
import { useShakeDetector } from "@/hooks/useShakeDetector";
import {
  saveContactsOffline,
  saveLocationOffline,
  getOfflineContacts,
  getOfflineLocation,
} from "@/hooks/useOfflineCache";
import { useToast } from "@/hooks/use-toast";

export function SosButton() {
  const [pressing, setPressing] = useState(false);
  const { mutateAsync: createAlert, isPending } = useCreateAlert();
  const { data: contacts } = useListContacts();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Keep offline cache fresh whenever contacts are available
  if (contacts && contacts.length > 0) {
    saveContactsOffline(contacts);
  }

  const triggerSos = useCallback(
    async (fromShake = false) => {
      if (pressing || isPending) return;
      setPressing(true);

      let lat: number | null = null;
      let lng: number | null = null;

      // Try live GPS, fall back to last known offline location
      try {
        const pos = await getCurrentPosition();
        lat = pos.latitude;
        lng = pos.longitude;
        saveLocationOffline({ latitude: lat, longitude: lng, timestamp: Date.now() });
      } catch {
        const cached = getOfflineLocation();
        if (cached) {
          lat = cached.latitude;
          lng = cached.longitude;
        }
      }

      // Try API, fall back to offline SMS if network unavailable
      let apiOk = false;
      try {
        await createAlert({
          data: {
            triggerType: "sos_button",
            latitude: lat,
            longitude: lng,
            address: null,
            note: fromShake ? "Triggered by shake" : null,
          },
        });
        apiOk = true;
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() }),
          queryClient.invalidateQueries({
            queryKey: getGetDashboardSummaryQueryKey(),
          }),
        ]);
      } catch {
        // offline — we still proceed with SMS
      }

      toast({
        title: fromShake ? "Shake SOS sent" : "SOS sent",
        description: apiOk
          ? "Alert logged. Sending SMS to your contact."
          : "Offline mode — sending SMS with last known location.",
      });

      // SMS to primary (or first) contact — works offline
      const offlineContacts = contacts ?? getOfflineContacts();
      const primary =
        offlineContacts.find((c) => c.isPrimary) ?? offlineContacts[0] ?? null;
      if (primary && lat && lng) {
        const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
        const body = `EMERGENCY - I need help. My location: ${mapsUrl}`;
        window.location.href = `sms:${primary.phone}?body=${encodeURIComponent(body)}`;
      }

      setPressing(false);
    },
    [pressing, isPending, contacts, createAlert, queryClient, toast],
  );

  // Shake to trigger SOS
  useShakeDetector(
    useCallback(() => {
      void triggerSos(true);
    }, [triggerSos]),
    { enabled: !pressing && !isPending },
  );

  const busy = pressing || isPending;

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={() => void triggerSos(false)}
        disabled={busy}
        data-testid="button-sos"
        className={`relative w-56 h-56 rounded-full bg-destructive text-destructive-foreground font-bold text-2xl shadow-2xl flex flex-col items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-80 ${
          busy ? "" : "sos-pulse"
        }`}
        aria-label="Send SOS alert"
      >
        {busy ? (
          <Loader2 className="h-12 w-12 animate-spin" />
        ) : (
          <AlertTriangle className="h-14 w-14" strokeWidth={2.5} />
        )}
        <span className="tracking-wider">{busy ? "SENDING..." : "SOS"}</span>
        <span className="text-xs font-normal opacity-90">
          {busy ? "Hold on" : "Tap or shake"}
        </span>
      </button>

      {/* 112 India direct call */}
      <a
        href="tel:112"
        data-testid="button-call-112"
        className="flex items-center gap-2 px-5 py-2.5 rounded-full border-2 border-destructive text-destructive font-semibold text-sm hover:bg-destructive/5 transition-colors"
        aria-label="Call 112 emergency"
      >
        <Phone className="h-4 w-4" />
        Call 112 (Emergency)
      </a>
    </div>
  );
}
