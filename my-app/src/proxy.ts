import { type NextRequest, NextResponse } from "next/server";

const AUTH_PAGES = ["/login", "/sign-up"];

export function proxy(request: NextRequest) {
  const signedIn = request.cookies.has("__Host-sid");
  const authPage = AUTH_PAGES.includes(request.nextUrl.pathname);

  if (authPage && signedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  if (!authPage && !signedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/practice/:path*", "/notebooks/:path*", "/schedule/:path*", "/login", "/sign-up"],
};
