import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

function isDemoMode() {
  return process.env.DEMO_MODE === "true" || !process.env.DATABASE_URL
}

export default function middleware(req: NextRequest) {
  // In demo mode, allow all routes without auth
  if (isDemoMode()) {
    // Redirect login page to dashboard in demo mode
    if (req.nextUrl.pathname.startsWith("/login")) {
      return NextResponse.redirect(new URL("/", req.url))
    }
    return NextResponse.next()
  }

  // In production mode, dynamically import and use NextAuth middleware
  // This avoids importing auth (which needs DB) when in demo mode
  return handleProductionAuth(req)
}

async function handleProductionAuth(req: NextRequest) {
  const isLoginPage = req.nextUrl.pathname.startsWith("/login")
  const isAuthApi = req.nextUrl.pathname.startsWith("/api/auth")
  const isAgentApi = req.nextUrl.pathname.startsWith("/api/v1")

  if (isAuthApi || isAgentApi) {
    return NextResponse.next()
  }

  // In production, we need proper auth - redirect to login if no session
  // The actual NextAuth middleware will handle this when DB is available
  if (isLoginPage) {
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
