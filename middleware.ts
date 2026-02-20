import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  // Only protect /bookmarks route
  if (request.nextUrl.pathname.startsWith("/bookmarks")) {
    return await updateSession(request);
  }
}

export const config = {
  matcher: ["/bookmarks/:path*"],
};
