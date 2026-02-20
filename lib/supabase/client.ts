import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    "https://nfumxmiaztpwfwuszkhi.supabase.co",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5mdW14bWlhenRwd2Z3dXN6a2hpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5NjY1OTksImV4cCI6MjA4NjU0MjU5OX0.EN7blQR-W_C4qpcBjDzCPuepotRZ5BvtgFj9syC5omg"
  );
}
