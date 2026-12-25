import { useEffect, useState } from "react";
import { API, DEMO } from "./config";

export default function StocksPanel() {
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    if (DEMO) return; // live quotes need the server's Finnhub key
    const load = async () => {
      try {
        const res = await fetch(`${API}/api/stocks`);
        setStocks(await res.json());
      } catch (err) {
        console.error("Stocks failed:", err);
      }
    };
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="panel stocks">
      <h3>Oil & Shipping Stocks</h3>
      {stocks.length === 0 && (
        <p>{DEMO ? "Live quotes run with the Node server and a free Finnhub key." : "Loading..."}</p>
      )}
      {stocks.map((s) => (
        <div className="row" key={s.symbol}>
          <span>{s.symbol}</span>
          <span>${s.price?.toFixed(2)}</span>
          <span className={(s.percent ?? 0) >= 0 ? "up" : "down"}>
            {(s.percent ?? 0) >= 0 ? "▲" : "▼"} {Math.abs(s.percent ?? 0).toFixed(2)}%
          </span>
        </div>
      ))}
    </div>
  );
}