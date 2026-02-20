"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState, useCallback } from "react";

interface Bookmark {
  id: string;
  title: string;
  url: string;
  user_id: string;
  created_at: string;
}

interface User {
  id: string;
  email: string;
  name: string;
}

interface Props {
  initialBookmarks: Bookmark[];
  user: User;
}

function getFavicon(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?sz=32&domain=${domain}`;
  } catch {
    return "";
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

export default function BookmarksClient({ initialBookmarks, user }: Props) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const supabase = createClient();

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("bookmarks-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setBookmarks((prev) => {
              const exists = prev.some((b) => b.id === (payload.new as Bookmark).id);
              if (exists) return prev;
              return [payload.new as Bookmark, ...prev];
            });
          } else if (payload.eventType === "DELETE") {
            setBookmarks((prev) =>
              prev.filter((b) => b.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user.id, supabase]);

  const handleAdd = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !url.trim()) {
      setError("Both title and URL are required.");
      return;
    }

    let normalizedUrl = url.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = "https://" + normalizedUrl;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      setError("Please enter a valid URL.");
      return;
    }

    setAdding(true);
    const { error: insertError } = await supabase.from("bookmarks").insert({
      title: title.trim(),
      url: normalizedUrl,
      user_id: user.id,
    });

    if (insertError) {
      setError("Failed to add bookmark. Please try again.");
    } else {
      setTitle("");
      setUrl("");
      setShowForm(false);
    }
    setAdding(false);
  }, [title, url, user.id, supabase]);

  const handleDelete = useCallback(async (id: string) => {
    setDeletingId(id);
    await supabase.from("bookmarks").delete().eq("id", id).eq("user_id", user.id);
    setDeletingId(null);
  }, [user.id, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen" style={{ background: "var(--ink)" }}>
      {/* Header */}
      <header
        className="sticky top-0 z-50 px-6 py-4"
        style={{
          background: "rgba(10,10,15,0.85)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "var(--gold-dim)", border: "1px solid rgba(245,200,66,0.3)" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 3H19C19.5523 3 20 3.44772 20 4V21L12 17L4 21V4C4 3.44772 4.44772 3 5 3Z"
                  fill="var(--gold)"
                />
              </svg>
            </div>
            <span
              className="font-bold text-lg tracking-tight"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Markd
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{
                  background: "var(--gold-dim)",
                  border: "1px solid rgba(245,200,66,0.3)",
                  color: "var(--gold)",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                {initials}
              </div>
              <span className="text-sm hidden sm:block" style={{ color: "#64748B" }}>
                {user.email}
              </span>
            </div>
            <button
              onClick={handleSignOut}
              className="text-xs px-3 py-1.5 rounded-lg transition-all"
              style={{
                color: "#64748B",
                border: "1px solid rgba(255,255,255,0.07)",
                fontFamily: "'DM Sans', sans-serif",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLButtonElement).style.color = "#E2E8F0";
                (e.target as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.15)";
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.color = "#64748B";
                (e.target as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.07)";
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-6 py-10">
        {/* Page title + add button */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1
              className="text-3xl font-bold mb-1"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Your Bookmarks
            </h1>
            <p className="text-sm" style={{ color: "#4A5568" }}>
              {bookmarks.length} {bookmarks.length === 1 ? "link" : "links"} saved
            </p>
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="gold-btn flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              style={{
                transform: showForm ? "rotate(45deg)" : "rotate(0)",
                transition: "transform 0.2s ease",
              }}
            >
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
            {showForm ? "Cancel" : "Add Bookmark"}
          </button>
        </div>

        {/* Add bookmark form */}
        {showForm && (
          <div
            className="rounded-2xl p-6 mb-6 animate-slide-up"
            style={{
              background: "var(--ink-800)",
              border: "1px solid rgba(245,200,66,0.2)",
            }}
          >
            <h2
              className="text-sm font-semibold mb-4 uppercase tracking-widest"
              style={{ color: "var(--gold)", fontFamily: "'DM Sans', sans-serif" }}
            >
              New Bookmark
            </h2>
            <form onSubmit={handleAdd} className="flex flex-col gap-4">
              <div>
                <label
                  className="block text-xs mb-1.5"
                  style={{ color: "#64748B", fontFamily: "'DM Sans', sans-serif" }}
                >
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="My awesome resource"
                  className="input-field w-full px-4 py-3 rounded-xl text-sm"
                  required
                />
              </div>
              <div>
                <label
                  className="block text-xs mb-1.5"
                  style={{ color: "#64748B", fontFamily: "'DM Sans', sans-serif" }}
                >
                  URL
                </label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="input-field w-full px-4 py-3 rounded-xl text-sm"
                  required
                />
              </div>
              {error && (
                <p
                  className="text-sm px-4 py-2 rounded-lg"
                  style={{
                    color: "#FC8181",
                    background: "rgba(252,129,129,0.08)",
                    border: "1px solid rgba(252,129,129,0.2)",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  {error}
                </p>
              )}
              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={adding}
                  className="gold-btn flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm disabled:opacity-60"
                >
                  {adding ? (
                    <>
                      <svg
                        className="animate-spin"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                      </svg>
                      Saving...
                    </>
                  ) : (
                    "Save Bookmark"
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Bookmark list */}
        {bookmarks.length === 0 ? (
          <div
            className="text-center py-20 rounded-2xl"
            style={{
              border: "1px dashed rgba(255,255,255,0.07)",
            }}
          >
            <div
              className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
              style={{ background: "var(--gold-dim)" }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 3H19C19.5523 3 20 3.44772 20 4V21L12 17L4 21V4C4 3.44772 4.44772 3 5 3Z"
                  stroke="var(--gold)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p
              className="text-base font-medium mb-1"
              style={{ color: "#4A5568", fontFamily: "'DM Sans', sans-serif" }}
            >
              No bookmarks yet
            </p>
            <p className="text-sm" style={{ color: "#2D3748" }}>
              Add your first link to get started.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {bookmarks.map((bookmark, i) => (
              <div
                key={bookmark.id}
                className="bookmark-card rounded-2xl px-5 py-4 flex items-center gap-4 animate-slide-up"
                style={{ animationDelay: `${i * 0.04}s`, animationFillMode: "both" }}
              >
                {/* Favicon */}
                <div
                  className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden"
                  style={{ background: "var(--ink-700)" }}
                >
                  <img
                    src={getFavicon(bookmark.url)}
                    alt=""
                    className="w-5 h-5"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-sm block truncate hover:text-yellow-400 transition-colors"
                    style={{ fontFamily: "'DM Sans', sans-serif" }}
                  >
                    {bookmark.title}
                  </a>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className="text-xs truncate"
                      style={{
                        color: "#4A5568",
                        fontFamily: "'JetBrains Mono', monospace",
                        maxWidth: "200px",
                      }}
                    >
                      {getDomain(bookmark.url)}
                    </span>
                    <span className="text-xs" style={{ color: "#2D3748" }}>
                      ·
                    </span>
                    <span className="text-xs" style={{ color: "#2D3748" }}>
                      {formatDate(bookmark.created_at)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                    style={{ color: "#4A5568", background: "transparent" }}
                    title="Open link"
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = "#E2E8F0";
                      (e.currentTarget as HTMLAnchorElement).style.background = "var(--ink-700)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = "#4A5568";
                      (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                  <button
                    onClick={() => handleDelete(bookmark.id)}
                    disabled={deletingId === bookmark.id}
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-all disabled:opacity-40"
                    style={{ color: "#4A5568", background: "transparent" }}
                    title="Delete bookmark"
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.color = "#FC8181";
                      (e.currentTarget as HTMLButtonElement).style.background =
                        "rgba(252,129,129,0.08)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.color = "#4A5568";
                      (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                    }}
                  >
                    {deletingId === bookmark.id ? (
                      <svg
                        className="animate-spin"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                      </svg>
                    ) : (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4h6v2" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
