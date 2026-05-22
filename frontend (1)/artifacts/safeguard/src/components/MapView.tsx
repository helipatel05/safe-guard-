import { useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";
import { useListAlerts } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { useGeolocation } from "@/hooks/useGeolocation";

L.Marker.prototype.options.icon = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const activeIcon = L.divIcon({
  className: "",
  html: '<div style="width:18px;height:18px;border-radius:50%;background:hsl(0 84% 55%);border:3px solid white;box-shadow:0 0 0 2px hsl(0 84% 55% / .4)"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export function MapView() {
  const { position } = useGeolocation(true);
  const { data: alerts } = useListAlerts();

  const activeAlerts = useMemo(
    () =>
      (alerts ?? []).filter(
        (a) => a.status === "active" && a.latitude != null && a.longitude != null,
      ),
    [alerts],
  );

  if (!position) {
    return (
      <Card data-testid="card-map">
        <CardContent className="p-4 text-sm text-muted-foreground text-center">
          Waiting for location to load the map...
        </CardContent>
      </Card>
    );
  }

  const center: [number, number] = [position.latitude, position.longitude];

  return (
    <Card data-testid="card-map" className="overflow-hidden">
      <CardContent className="p-0">
        <div className="h-64 w-full">
          <MapContainer
            center={center}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
            scrollWheelZoom={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={center}>
              <Popup>You are here</Popup>
            </Marker>
            <Circle
              center={center}
              radius={position.accuracy}
              pathOptions={{
                color: "hsl(330 81% 55%)",
                fillColor: "hsl(330 81% 55%)",
                fillOpacity: 0.1,
                weight: 1,
              }}
            />
            {activeAlerts.map((a) => (
              <Marker
                key={a.id}
                position={[a.latitude as number, a.longitude as number]}
                icon={activeIcon}
              >
                <Popup>
                  Active alert
                  <br />
                  {new Date(a.createdAt).toLocaleString()}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </CardContent>
    </Card>
  );
}
