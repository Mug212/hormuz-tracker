import "dotenv/config";
import express from "express";
import cors from "cors";
import { createFleet, tick } from "./simulator.js";

const app = express();
app.use(cors());

// ---- Ships ----
const fleet = createFleet(150);
setInterval(() => tick(fleet, 1), 1000);
app.get("/api/ships", (req, res) => res.json(fleet));

// ---- Stocks ----
const TICKERS = ["XOM", "CVX", "BP", "FRO", "INSW", "STNG", "USO", "BNO"];
let stocks = [];

async function refreshStocks() {
  try {
    stocks = await Promise.all(
      TICKERS.map(async (symbol) => {
        const url = `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${process.env.FINNHUB_KEY}`;
        const q = await (await fetch(url)).json();
        return { symbol, price: q.c, change: q.d, percent: q.dp };
      })
    );
  } catch (err) {
    console.error("Stock fetch failed:", err.message);
  }
}
refreshStocks();
setInterval(refreshStocks, 30000);
app.get("/api/stocks", (req, res) => res.json(stocks));

// ---- News ----
let news = [];

async function refreshNews() {
  try {
    const q = encodeURIComponent('(Hormuz OR "oil tanker" OR "Persian Gulf") sourcelang:english');
    const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${q}&mode=artlist&maxrecords=25&format=json&sort=datedesc&timespan=2d`;
    const data = await (await fetch(url)).json();
    // keep only the fields we need
    news = (data.articles || []).map((a) => ({
      title: a.title,
      url: a.url,
      domain: a.domain,
      seen: a.seendate,
    }));
  } catch (err) {
    console.error("News fetch failed:", err.message); // keep the old news on failure
  }
}
refreshNews();
setInterval(refreshNews, 5 * 60 * 1000);
app.get("/api/news", (req, res) => res.json(news));

app.listen(5000, () => console.log("Server running on http://localhost:5000"));