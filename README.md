# Hormuz Tracker

A live dashboard for shipping traffic through the Strait of Hormuz, with oil and shipping stock prices and the latest news beside the map.

**Live demo:** https://mug212.github.io/Portfolio/demos/hormuz-tracker/ (static build with simulated ships; stock quotes need the server)

## What it shows

- **Ships on a map:** 150 tankers, container ships, LNG carriers and bulk carriers moving along the real inbound and outbound lanes, colour coded by type. The positions come from a simulator so the demo works without paid data. `server/ais.js` shows how the same boxes are read from AISStream's live feed.
- **Stocks:** live quotes for oil and shipping companies from Finnhub
- **News:** recent articles about the strait from GDELT

## Built with

- **Client:** React, Vite, Leaflet (react-leaflet)
- **Server:** Node.js, Express, WebSockets

## Run it locally

You need [Node.js](https://nodejs.org) 18 or newer and a free [Finnhub](https://finnhub.io) key for the stock panel.

```sh
git clone https://github.com/Mug212/hormuz-tracker.git
cd hormuz-tracker/server
npm install
echo "FINNHUB_KEY=your_key_here" > .env
node index.js
```

In a second terminal:

```sh
cd hormuz-tracker/client
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).
