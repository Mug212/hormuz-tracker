import WebSocket from "ws";
import "dotenv/config";

const BOXES = {
  hormuz:    [[24.0, 54.0], [27.5, 58.5]],
  gulfWide:  [[22.0, 48.0], [30.5, 62.0]],  // Persian Gulf + Gulf of Oman
  rotterdam: [[51.5, 3.5],  [52.2, 4.8]],   // control: always busy
};

const tally = { hormuz: 0, gulfWide: 0, rotterdam: 0 };

const inBox = (b, lat, lon) =>
  lat >= b[0][0] && lat <= b[1][0] && lon >= b[0][1] && lon <= b[1][1];

const ws = new WebSocket("wss://stream.aisstream.io/v0/stream");

ws.on("open", () => {
  console.log("Connected");
  ws.send(JSON.stringify({
    APIKey: process.env.AIS_KEY,
    BoundingBoxes: Object.values(BOXES),
    FilterMessageTypes: ["PositionReport"],
  }));
});

ws.on("message", (data) => {
  const msg = JSON.parse(data);
  if (msg.MessageType !== "PositionReport") return;
  const { latitude: lat, longitude: lon } = msg.MetaData;
  for (const [name, b] of Object.entries(BOXES)) {
    if (inBox(b, lat, lon)) tally[name]++;
  }
});

ws.on("close", (code) => console.log("Closed", code));
ws.on("error", (e) => console.log("Error", e.message));

setInterval(() => console.log(new Date().toLocaleTimeString(), tally), 10000);