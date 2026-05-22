import { MapPin, Crosshair } from "lucide-react";
import { useGeolocation } from "@/hooks/useGeolocation";
import { Card, CardContent } from "@/components/ui/card";

export function LocationCard() {
  const { position, error } = useGeolocation(true);

  return (
    <Card data-testid="card-location">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-2 mt-0.5">
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Current location
            </p>
            {position ? (
              <>
                <p
                  className="font-medium text-foreground tabular-nums truncate"
                  data-testid="text-coords"
                >
                  {position.latitude.toFixed(5)},{" "}
                  {position.longitude.toFixed(5)}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Crosshair className="h-3 w-3" />
                  Accuracy ~{Math.round(position.accuracy)}m
                </p>
              </>
            ) : error ? (
              <p
                className="text-sm text-destructive"
                data-testid="text-location-error"
              >
                {error}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Locating you...
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
