import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Extract essential request info for logging/debugging cross-device access
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host');
  
  // Use headers as fallback if .ip is not available on the type
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';

  // Only log meaningful requests — skip noisy status polling
  const isPolling = pathname.startsWith('/status/');
  if (!isPolling) {
    console.log(`[Middleware] Request from ${ip} to ${host}${pathname}`);
  }

  // We can add logic here to restrict access to specific local IP ranges if needed.
  const response = NextResponse.next();

  // Explicitly add CORS headers in the middleware for extra cross-origin safety
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  return response;
}

// Only run middleware on API proxy paths
export const config = {
  matcher: '/api/:path*',
};
