import { useEffect, useState } from "react";

// GDELT dates look like 20261111T160000Z, so convert to something JS understands
const toDate = (s) =>
  new Date(`${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}T${s.slice(9, 11)}:${s.slice(11, 13)}:${s.slice(13, 15)}Z`);

const timeAgo = (s) => {
  const mins = Math.round((Date.now() - toDate(s)) / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
};

export default function NewsPanel() {
  const [news, setNews] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/news");
        setNews(await res.json());
      } catch (err) {
        console.error("News failed:", err);
      }
    };
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="panel news">
      <h3>Latest News</h3>
      {news.length === 0 && <p>Loading...</p>}
      {news.map((n) => (
        <a className="item" key={n.url} href={n.url} target="_blank" rel="noopener noreferrer">
          <span className="title">{n.title}</span>
          <span className="meta">{n.domain} · {timeAgo(n.seen)}</span>
        </a>
      ))}
    </div>
  );
}