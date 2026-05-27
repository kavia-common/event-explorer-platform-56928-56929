import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { Box, Button, Typography } from "@mui/material";
import "leaflet/dist/leaflet.css";

// Fix default marker icon paths for bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function getLatLng(ev) {
  const lat =
    ev?.lat ??
    ev?.latitude ??
    ev?.location?.lat ??
    ev?.location?.latitude ??
    null;
  const lng =
    ev?.lng ??
    ev?.lon ??
    ev?.longitude ??
    ev?.location?.lng ??
    ev?.location?.lon ??
    ev?.location?.longitude ??
    null;
  if (typeof lat === "number" && typeof lng === "number") return [lat, lng];
  return null;
}

export function EventsMap({ events, onSelect }) {
  const points = (events || [])
    .map((e) => ({ e, ll: getLatLng(e) }))
    .filter((x) => x.ll);

  const center = points[0]?.ll || [37.7749, -122.4194]; // fallback

  return (
    <Box sx={{ width: "100%", height: "100%" }}>
      <MapContainer center={center} zoom={12} style={{ height: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {points.map(({ e, ll }) => {
          const id = e?.id || e?.event_id || e?.slug;
          const title = e?.title || "Event";
          return (
            <Marker key={id || `${ll[0]}-${ll[1]}`} position={ll}>
              <Popup>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {title}
                </Typography>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  {e?.location_name || e?.venue || ""}
                </Typography>
                <Box sx={{ mt: 1 }}>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => id && onSelect && onSelect(id)}
                    disabled={!id}
                  >
                    Open
                  </Button>
                </Box>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </Box>
  );
}
