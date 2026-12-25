import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import StocksPanel from "./StocksPanel";
import NewsPanel from "./NewsPanel";
import { API, DEMO } from "./config";
import { createFleet, tick } from "./simulator";

const COLORS = {
  "Crude Tanker": "#e63946",
  "Container Ship": "#457b9d",
  "LNG Carrier": "#2a9d8f",
  "Bulk Carrier": "#f4a261",
};

export default function App() {
  const [ships, setShips] = useState([]);

  useEffect(() => {
    if (DEMO) {
      const fleet = createFleet(150);
      setShips(fleet.map((s) => ({ ...s })));
      const id = setInterval(() => {
        tick(fleet, 1);
        setShips(fleet.map((s) => ({ ...s })));
      }, 1000);
      return () => clearInterval(id);
    }
    const load = async () => {
      try {
        const res = await fetch(`${API}/api/ships`);
        setShips(await res.json());
      } catch (err) {
        console.error("Could not reach server:", err);
      }
    };
    load();
    const id = setInterval(load, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <StocksPanel />
      <NewsPanel />
      <MapContainer
        center={[26.2, 56.0]}
        zoom={8}
        style={{ height: "100vh", width: "100%" }}
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles &copy; Esri"
        />
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
        />
        {ships.map((s) => (
          <CircleMarker
            key={s.mmsi}
            center={[s.lat, s.lon]}
            radius={5}
            pathOptions={{ color: COLORS[s.type], fillOpacity: 0.85 }}
          >
            <Popup>
              <b>{s.name}</b><br />
              {s.type}<br />
              {s.speed} kn, heading {s.heading}°
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </>
  );
}