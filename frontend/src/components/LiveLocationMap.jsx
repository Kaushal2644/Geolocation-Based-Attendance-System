import { useMemo } from "react";
import { MapContainer, Marker, TileLayer, Circle, Popup } from "react-leaflet";
import { ensureLeafletIcons } from "./mapIconSetup";

ensureLeafletIcons();

export function LiveLocationMap({ geofence, location }) {
  const center = useMemo(() => {
    if (location) return [location.lat, location.lng];
    if (geofence) return [geofence.latitude, geofence.longitude];
    return [20.5937, 78.9629];
  }, [location, geofence]);

  return (
    <div className="h-80 overflow-hidden rounded-2xl ring-1 ring-indigo-100">
      <MapContainer center={center} zoom={15} className="h-full w-full">
        <TileLayer
          attribution="Tiles &copy; Esri"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
        <TileLayer
          attribution="Labels &copy; Esri"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
        />

        {geofence && (
          <>
            <Circle
              center={[geofence.latitude, geofence.longitude]}
              radius={geofence.radius}
              pathOptions={{ color: "#7c3aed", fillColor: "#c4b5fd", fillOpacity: 0.22 }}
            />
            <Marker position={[geofence.latitude, geofence.longitude]}>
              <Popup>Geofence center</Popup>
            </Marker>
          </>
        )}

        {location && (
          <Marker position={[location.lat, location.lng]}>
            <Popup>Your live location</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}

