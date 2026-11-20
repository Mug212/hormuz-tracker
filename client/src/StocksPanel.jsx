import { useEffect, useState } from "react";

export default function StocksPanel() {
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/stocks");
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
      {stocks.length === 0 && <p>Loading...</p>}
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