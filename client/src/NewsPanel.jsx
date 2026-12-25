import { useEffect, useState } from "react";
import { API, DEMO } from "./config";

const GDELT_QUERY = encodeURIComponent('(Hormuz OR "oil tanker" OR "Persian Gulf") sourcelang:english');
const GDELT_URL = `https://api.gdeltproject.org/api/v2/doc/doc?query=${GDELT_QUERY}&mode=artlist&maxrecords=25&format=json&sort=datedesc&timespan=2d`;

// In the demo build there is no server, so ask GDELT directly
async function fetchNews() {
  if (!DEMO) return (await fetch(`${API}/api/news`)).json();
  const data = await (await fetch(GDELT_URL)).json();
  return (data.articles || []).map((a) => ({ title: a.title, url: a.url, domain: a.domain, seen: a.seendate }));
}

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
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setNews(await fetchNews());
        setFailed(false);
      } catch (err) {
        console.error("News failed:", err);
        setFailed(true);
      }
    };
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="panel news">
      <h3>Latest News</h3>
      {news.length === 0 && <p>{failed ? "News is unavailable right now." : "Loading..."}</p>}
      {news.map((n) => (
        <a className="item" key={n.url} href={n.url} target="_blank" rel="noopener noreferrer">
          <span className="title">{n.title}</span>
          <span className="meta">{n.domain} · {timeAgo(n.seen)}</span>
        </a>
      ))}
    </div>
  );
}