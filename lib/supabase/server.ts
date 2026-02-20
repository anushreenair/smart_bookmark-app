import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    "https://nfumxmiaztpwfwuszkhi.supabase.co",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5mdW14bWlhenRwd2Z3dXN6a2hpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5NjY1OTksImV4cCI6MjA4NjU0MjU5OX0.EN7blQR-W_C4qpcBjDzCPuepotRZ5BvtgFj9syC5omg",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server component - cookies can't be set
          }
        },
      },
    }
  );
}
