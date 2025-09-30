"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "monokai", label: "Monokai" },
  { value: "apple", label: "Apple" },
  { value: "purple-dark", label: "Purple Dark" },
  { value: "cyan", label: "Cyan" }
];

function getInitialTheme() {
  try { return localStorage.getItem("theme") || document.documentElement.getAttribute("data-theme") || "light"; } catch { return "light"; }
}

export default function Header() {
  const [theme, setTheme] = useState(getInitialTheme);
  useEffect(() => { try { document.documentElement.setAttribute("data-theme", theme); localStorage.setItem("theme", theme); } catch {} }, [theme]);

  return (
    <header className="site-header" role="banner" aria-label="Header">
      <div className="brand">
        <div className="logo" aria-hidden="true">Z</div>
        <span className="brand-name">Tasks</span>
      </div>
      <div className="header-controls">
        <nav className="nav" aria-label="Primary">
          <Link href="/">Board</Link>
          <Link href="/calendar">Calendar</Link>
          <Link href="/focus">Focus</Link>
          <Link href="/notes">Notes</Link>
        </nav>
        <label className="theme-picker">
          <span className="theme-label">Theme</span>
          <select aria-label="Select theme" value={theme} onChange={(e) => setTheme(e.target.value)}>
            {themes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
      </div>
    </header>
  );
}