"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { toolIcons } from "@/components/toolIcons";
import { toolCategories, tools } from "@/lib/tools";
import styles from "./page.module.css";

const categories = ["All", ...toolCategories] as const;
type Category = (typeof categories)[number];

function subscribeToHistory(callback: () => void): () => void {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function readUrlQuery(): string {
  return new URLSearchParams(window.location.search).get("q") ?? "";
}

export default function Home() {
  // The site advertises /?q=... as its search URL. Reading it through useSyncExternalStore rather
  // than useSearchParams keeps the full tool list in the prerendered HTML.
  const urlQuery = useSyncExternalStore(subscribeToHistory, readUrlQuery, () => "");
  const [typedQuery, setTypedQuery] = useState<string | null>(null);
  const query = typedQuery ?? urlQuery;
  const [activeCategory, setActiveCategory] = useState<Category>("All");

  const visibleTools = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tools.filter((tool) => {
      const inCategory = activeCategory === "All" || tool.category === activeCategory;
      const inQuery =
        normalizedQuery.length === 0 ||
        `${tool.name} ${tool.description} ${tool.highlights.join(" ")}`.toLowerCase().includes(normalizedQuery);

      return inCategory && inQuery;
    });
  }, [activeCategory, query]);

  return (
    <div className={styles.container}>
      <header className={`${styles.hero} animate-enter`}>
        <div>
          <p className={styles.eyebrow}>Browser-first developer toolkit</p>
          <h1 className={styles.title}>Ship faster with tools that live one click away.</h1>
          <p className={styles.subtitle}>
            No installs. No account wall. Everything runs locally in your browser and keeps your workflow moving.
          </p>
        </div>

        <label className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Search tools"
            value={query}
            onChange={(event) => setTypedQuery(event.target.value)}
            aria-label="Search tools"
          />
        </label>
      </header>

      <div className={styles.filterRow}>
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            aria-pressed={activeCategory === category}
            className={`${styles.filterChip} ${activeCategory === category ? styles.filterChipActive : ""}`}
          >
            {category}
          </button>
        ))}
      </div>

      {visibleTools.length === 0 && (
        <div className={`${styles.emptyState} panel`}>
          <p>No tools matched that search. Try another keyword or category.</p>
        </div>
      )}

      <div className={styles.grid}>
        {visibleTools.map((tool, index) => {
          const Icon = toolIcons[tool.path];

          return (
            <Link
              key={tool.path}
              href={tool.path}
              className={`${styles.card} animate-enter`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className={styles.cardHead}>
                <span className={styles.iconWrap}>
                  <Icon size={22} />
                </span>
                <span className={styles.cardCategory}>{tool.category}</span>
              </div>

              <h2 className={styles.cardTitle}>{tool.name}</h2>
              <p className={styles.cardDescription}>{tool.description}</p>

              <div className={styles.highlights}>
                {tool.highlights.map((highlight) => (
                  <span key={highlight} className={styles.highlightPill}>
                    {highlight}
                  </span>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
