// Same simulator as server/simulator.js, used by the static demo build (npm run build:demo).
// Lane = list of [lat, lon] waypoints (approximate)
const LANE_IN = [
  [24.9, 57.2], [25.9, 56.7], [26.45, 56.35],
  [26.5, 55.5], [26.35, 54.6], [26.0, 53.8],
];
// Outbound = same path reversed, shifted north so the lanes don't overlap
const LANE_OUT = [...LANE_IN].reverse().map(([lat, lon]) => [lat + 0.08, lon]);
const LANES = { inbound: LANE_IN, outbound: LANE_OUT };

const NAMES = ["AURORA", "BASRA STAR", "FALCON", "GULF PRIDE", "NOOR", "ORION", "PEARL", "TITAN"];
const TYPES = ["Crude Tanker", "Container Ship", "LNG Carrier", "Bulk Carrier"];
const TIME_SCALE = 120; // 1 real second = 2 simulated minutes, so ships visibly move

const rand = (a, b) => a + Math.random() * (b - a);

// distance in nautical miles between two points (flat-earth approximation, fine for short hops)
const nm = ([lat1, lon1], [lat2, lon2]) =>
  Math.hypot((lat2 - lat1) * 60, (lon2 - lon1) * 60 * Math.cos((lat1 * Math.PI) / 180));

// work out lat/lon/heading from which segment the ship is on + how far along (t: 0 to 1)
function place(ship) {
  const lane = LANES[ship.lane];
  const a = lane[ship.seg];
  const b = lane[ship.seg + 1];
  ship.lat = a[0] + (b[0] - a[0]) * ship.t;
  ship.lon = a[1] + (b[1] - a[1]) * ship.t;
  const dLat = b[0] - a[0];
  const dLon = (b[1] - a[1]) * Math.cos((a[0] * Math.PI) / 180);
  ship.heading = Math.round(((Math.atan2(dLon, dLat) * 180) / Math.PI + 360) % 360);
}

export function createFleet(count = 25) {
  return Array.from({ length: count }, (_, i) => {
    const laneName = i % 2 === 0 ? "inbound" : "outbound";
    const ship = {
      mmsi: 900000000 + i, // fake ID
      name: `SIM ${NAMES[i % NAMES.length]} ${i}`,
      type: TYPES[i % TYPES.length],
      lane: laneName,
      speed: Number(rand(10, 16).toFixed(1)), // knots
      seg: Math.floor(Math.random() * (LANES[laneName].length - 1)),
      t: Math.random(),
    };
    place(ship);
    return ship;
  });
}

export function tick(fleet, dtSeconds) {
  for (const ship of fleet) {
    const lane = LANES[ship.lane];
    // knots = nautical miles per hour
    let dist = ship.speed * (dtSeconds / 3600) * TIME_SCALE;
    while (dist > 0) {
      const a = lane[ship.seg], b = lane[ship.seg + 1];
      const segLen = nm(a, b);
      const remaining = segLen * (1 - ship.t);
      if (dist < remaining) {
        ship.t += dist / segLen;
        dist = 0;
      } else {
        dist -= remaining;
        ship.seg++;
        ship.t = 0;
        if (ship.seg >= lane.length - 1) ship.seg = 0; // reached the end, respawn at start
      }
    }
    place(ship);
  }
}