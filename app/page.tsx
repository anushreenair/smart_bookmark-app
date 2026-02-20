import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import LoginButton from "@/components/LoginButton";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/bookmarks");
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4">
      {/* Background decorative elements */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(245,200,66,0.08) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background: "rgba(245,200,66,0.03)",
          filter: "blur(80px)",
        }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full pointer-events-none"
        style={{
          background: "rgba(100,80,200,0.04)",
          filter: "blur(80px)",
        }}
      />

      <div className="relative z-10 text-center max-w-lg mx-auto animate-fade-in">
        {/* Logo mark */}
        <div className="flex items-center justify-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: "var(--gold-dim)",
              border: "1px solid rgba(245,200,66,0.3)",
            }}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5 3H19C19.5523 3 20 3.44772 20 4V21L12 17L4 21V4C4 3.44772 4.44772 3 5 3Z"
                fill="var(--gold)"
                opacity="0.9"
              />
            </svg>
          </div>
        </div>

        <h1
          className="text-5xl font-bold mb-3 tracking-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Markd
        </h1>
        <p
          className="text-lg mb-2"
          style={{ color: "#94A3B8", fontFamily: "'DM Sans', sans-serif" }}
        >
          Your bookmarks. Beautifully kept.
        </p>
        <p
          className="text-sm mb-10"
          style={{ color: "#4A5568", fontFamily: "'DM Sans', sans-serif" }}
        >
          Real-time sync across all your tabs and devices.
        </p>

        <LoginButton />

        <p className="mt-8 text-xs" style={{ color: "#2D3748" }}>
          Private by design — your bookmarks are yours alone.
        </p>
      </div>

      {/* Corner decoration */}
      <div
        className="absolute bottom-8 left-0 right-0 text-center text-xs"
        style={{ color: "#1A1A28", fontFamily: "'JetBrains Mono', monospace" }}
      >
        ◈ MARKD v1.0
      </div>
    </main>
  );
}
