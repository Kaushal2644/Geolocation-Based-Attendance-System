import { useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, Circle, useMap, useMapEvents } from "react-leaflet";
import { ensureLeafletIcons } from "./mapIconSetup";

ensureLeafletIcons();

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({ latitude: e.latlng.lat, longitude: e.latlng.lng });
    },
  });
  return null;
}

function CenterUpdater({ center }) {
  const map = useMap();
  map.setView(center);
  return null;
}

const redIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export function GeofenceEditorMap({ latitude, longitude, radius, onPick }) {
  const center = useMemo(() => [latitude || 20.5937, longitude || 78.9629], [latitude, longitude]);

  return (
    <div className="h-[70vh] w-full overflow-hidden rounded-2xl ring-1 ring-indigo-100">
      <MapContainer center={center} zoom={20} className="h-full w-full">
        <TileLayer
          attribution="Tiles &copy; Esri"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
        <TileLayer
          attribution="Labels &copy; Esri"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
        />
        <CenterUpdater center={center} />
        <ClickHandler onPick={onPick} />
        {latitude && longitude ? (
          <>
            <Marker position={[latitude, longitude]} icon={redIcon} />
            <Circle
              center={[latitude, longitude]}
              radius={radius}
              pathOptions={{ color: "#4f46e5", fillColor: "#818cf8", fillOpacity: 0.22 }}
            />
          </>
        ) : null}
      </MapContainer>
    </div>
  );
}

