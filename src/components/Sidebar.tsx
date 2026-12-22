"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, House, Moon, Search, Sun, Wrench, type LucideIcon } from "lucide-react";
import { toolIcons } from "@/components/toolIcons";
import { setTheme, useTheme } from "@/lib/theme";
import { toolCategories, tools } from "@/lib/tools";
import { useLocalStorageState } from "@/lib/useLocalStorageState";
import styles from "./Sidebar.module.css";

type NavItem = {
  name: string;
  href: string;
  group: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  { name: "Dashboard", href: "/", group: "Explore", icon: House },
  ...toolCategories.flatMap((category) =>
    tools
      .filter((tool) => tool.category === category)
      .map((tool) => ({ name: tool.name, href: tool.path, group: category, icon: toolIcons[tool.path] })),
  ),
];

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.closest("input, textarea, select, [role='textbox']") !== null)
  );
}

const SIDEBAR_KEY = "devtools.sidebar.collapsed";

export default function Sidebar() {
  const pathname = usePathname();
  // useLocalStorageState resyncs the collapsed state via useSyncExternalStore's own pre-paint
  // consistency check, avoiding both a hydration mismatch and the flash of the expanded sidebar
  // that a plain useEffect restore would cause.
  const [isCollapsed, setIsCollapsed] = useLocalStorageState(SIDEBAR_KEY, false, (raw) => raw === "true");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const focusAfterExpandRef = useRef(false);
  const theme = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        document.fullscreenElement ||
        isTypingTarget(event.target)
      ) {
        return;
      }

      event.preventDefault();
      if (searchRef.current) {
        searchRef.current.focus();
      } else {
        focusAfterExpandRef.current = true;
        setIsCollapsed(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setIsCollapsed]);

  useEffect(() => {
    if (!isCollapsed && focusAfterExpandRef.current) {
      focusAfterExpandRef.current = false;
      searchRef.current?.focus();
    }
  }, [isCollapsed]);

  const groupedItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = normalizedQuery
      ? navItems.filter((item) => {
          const haystack = `${item.name} ${item.group}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        })
      : navItems;

    return filtered.reduce<Map<string, NavItem[]>>((acc, item) => {
      const current = acc.get(item.group) ?? [];
      current.push(item);
      acc.set(item.group, current);
      return acc;
    }, new Map());
  }, [query]);

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);

  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ""}`}>
      <div className={styles.brandRow}>
        <div className={styles.logoBadge}>
          <Wrench size={20} />
        </div>
        {!isCollapsed && (
          <div>
            <p className={styles.brandTitle}>DevTool Deck</p>
            <p className={styles.brandSubtitle}>Everyday tools for shipping faster</p>
          </div>
        )}
      </div>

      {!isCollapsed && (
        <label className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={styles.searchInput}
            placeholder="Find a tool"
            aria-label="Search tools"
          />
          <span className="kbd">/</span>
        </label>
      )}

      <nav className={styles.nav}>
        {Array.from(groupedItems.entries()).map(([group, items]) => (
          <section key={group} className={styles.groupBlock}>
            {!isCollapsed && <p className={styles.groupLabel}>{group}</p>}
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navItem} ${isActive ? styles.active : ""}`}
                  title={isCollapsed ? item.name : undefined}
                  aria-label={isCollapsed ? item.name : undefined}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon size={18} className={styles.navIcon} />
                  {!isCollapsed && <span className={styles.navText}>{item.name}</span>}
                </Link>
              );
            })}
          </section>
        ))}

        {groupedItems.size === 0 && !isCollapsed && (
          <div className={styles.emptyState}>No tools match your search.</div>
        )}
      </nav>

      {!isCollapsed && (
        <div className={styles.footer}>
          <p>Saved locally. Runs in your browser.</p>
        </div>
      )}

      <button
        className={styles.themeToggle}
        onClick={() => setTheme(nextTheme)}
        title={`Switch to ${nextTheme} theme`}
        aria-label={`Switch to ${nextTheme} theme`}
      >
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        {!isCollapsed && <span className={styles.themeLabel}>{theme === "dark" ? "Light theme" : "Dark theme"}</span>}
      </button>

      <button
        className={styles.collapseToggle}
        onClick={toggleSidebar}
        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  );
}
