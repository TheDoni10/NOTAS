import { NextRequest, NextResponse } from "next/server";

// Rutas que no requieren autenticación
const PUBLIC_ROUTES = ["/", "/login", "/api/auth/login", "/api/auth/logout"];

// Rutas protegidas
const PROTECTED_ROUTES = ["/student", "/teacher", "/admin"];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const portalBasePath = process.env.NEXT_PUBLIC_PORTAL_BASE_PATH || "/portal";

  // Ajustar rutas si se usa basePath
  const normalizedPath = pathname.replace(portalBasePath, "") || "/";

  // Obtener la sesión del token
  const sessionToken = request.cookies.get("session")?.value;
  const userRole = request.cookies.get("userRole")?.value;

  // Permitir rutas públicas
  if (PUBLIC_ROUTES.some((route) => normalizedPath.startsWith(route))) {
    return NextResponse.next();
  }

  // Proteger rutas de estudiante
  if (normalizedPath.startsWith("/student")) {
    if (!sessionToken || userRole !== "student") {
      return NextResponse.redirect(new URL(`${portalBasePath}/login`, request.url));
    }
  }

  // Proteger rutas de profesor
  if (normalizedPath.startsWith("/teacher")) {
    if (!sessionToken || userRole !== "teacher") {
      return NextResponse.redirect(new URL(`${portalBasePath}/login`, request.url));
    }
  }

  // Proteger rutas de admin
  if (normalizedPath.startsWith("/admin")) {
    if (!sessionToken || userRole !== "admin") {
      return NextResponse.redirect(new URL(`${portalBasePath}/login`, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Ejecutar middleware en todas las rutas excepto:
     * - api (excepto rutas específicas)
     * - _next/static (archivos estáticos)
     * - _next/image (optimización de imágenes)
     * - favicon.ico (favicon)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
