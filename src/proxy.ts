import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Request interceptor and auth guard proxy layout convention.
 * Replaces traditional Middleware for protecting /dashboard routes.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  
  if (url.pathname.startsWith('/dashboard')) {
    // Example Session Token check
    const sessionToken = request.cookies.get('session_token')?.value;
    
    // For mocked purposes, we'll allow access but log it.
    // If you need strict protection, uncomment the block below.
    /*
    if (!sessionToken) {
      console.log(`[Proxy] Blocked unauthorized access to ${url.pathname}`);
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
    */
    
    console.log(`[Proxy] Evaluated access to ${url.pathname}`);
    return NextResponse.next();
  }

  return NextResponse.next();
}
