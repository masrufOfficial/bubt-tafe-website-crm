import { NextRequest, NextResponse } from "next/server";

interface RateRecord {
  count: number;
  writeCount: number;
  windowStart: number;
}

const rateLimitStore = new Map<string, RateRecord>();
const WINDOW_MS = 60 * 1000; // 1 minute window
<<<<<<< HEAD
const MAX_REQUESTS_PER_WINDOW = 2000;
const MAX_WRITES_PER_WINDOW = 600;
=======
const MAX_REQUESTS_PER_WINDOW = 3000;
const MAX_WRITES_PER_WINDOW = 1200;
>>>>>>> cde4b65 (fix(ielts): exempt speaking sync from rate limiter, slim session payloads and reconcile all candidate attempts with audio)
const MAX_TRACKED_IPS = 5000;

const BLOCKED_USER_AGENTS = /(sqlmap|nikto|acunetix|nmap|masscan|dirbuster|gobuster|nuclei|havij|zmeu)/i;
const MALICIOUS_PATH_PATTERN = /(\.\.\/|\.\.\\|%2e%2e|%00|\/\.env|\/\.git|\/wp-admin|\/wp-login|\/phpmyadmin|\/xmlrpc\.php)/i;
const MALICIOUS_QUERY_PATTERN = /(<script|javascript:|onerror=|onload=|union\s+all\s+select|union\s+select|drop\s+table|information_schema)/i;

function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    return xff.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

function pruneRateLimitStore(now: number) {
  if (rateLimitStore.size < MAX_TRACKED_IPS) return;
  for (const [ip, record] of rateLimitStore.entries()) {
    if (now - record.windowStart > WINDOW_MS) {
      rateLimitStore.delete(ip);
    }
  }
  if (rateLimitStore.size >= MAX_TRACKED_IPS) {
    rateLimitStore.clear();
  }
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const userAgent = req.headers.get("user-agent") || "";

  // 1. WAF: Block vulnerability scanners & exploit bots
  if (userAgent && BLOCKED_USER_AGENTS.test(userAgent)) {
    return new NextResponse(
      JSON.stringify({ error: "Access denied by BUBT TAFE Web Application Firewall." }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  // 2. WAF: Block path traversal, dotfile probing, and malicious query payloads
  const decodedUrl = (() => {
    try {
      return decodeURIComponent(pathname + search);
    } catch {
      return pathname + search;
    }
  })();

  if (MALICIOUS_PATH_PATTERN.test(decodedUrl) || MALICIOUS_QUERY_PATTERN.test(decodedUrl)) {
    return new NextResponse(
      JSON.stringify({ error: "Blocked by BUBT TAFE Web Application Firewall." }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  // 3. Rate Limiting for API mutations, Authentication, and extreme floods
  // Exempt idempotent GET reads, mobile speaking/listening sync audio uploads, and IELTS portal autosaves/submissions behind campus NAT
  const isReadMethod = req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS";
  const isExemptSyncRoute =
    pathname.startsWith("/api/speaking-sync") ||
    pathname.startsWith("/api/listening-sync");
  const isIeltsPortalApi = pathname.startsWith("/api/db") && (
    req.headers.get("x-ielts-client") === "true" ||
    (req.headers.get("referer") || "").includes("ielts-portal")
  );
  const isExempt = isExemptSyncRoute || isIeltsPortalApi || (isReadMethod && (
    pathname.startsWith("/api/db") ||
    pathname.startsWith("/api/cms") ||
    pathname.startsWith("/api/analytics")
  ));
  if ((pathname.startsWith("/api/") || pathname.startsWith("/login")) && !isExempt) {
    const now = Date.now();
    pruneRateLimitStore(now);

    const ip = getClientIp(req);
    const isWrite = !isReadMethod;
    const existing = rateLimitStore.get(ip);

    if (!existing || now - existing.windowStart > WINDOW_MS) {
      rateLimitStore.set(ip, {
        count: 1,
        writeCount: isWrite ? 1 : 0,
        windowStart: now,
      });
    } else {
      existing.count += 1;
      if (isWrite) existing.writeCount += 1;

      if (existing.count > MAX_REQUESTS_PER_WINDOW || existing.writeCount > MAX_WRITES_PER_WINDOW) {
        return new NextResponse(
          JSON.stringify({
            error: "Rate limit exceeded. Please wait 60 seconds before retrying.",
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": "60",
            },
          }
        );
      }
    }
  }

  // 4. Attach Enterprise Security Headers
  const response = NextResponse.next();
  response.headers.set("X-DNS-Prefetch-Control", "on");
  response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), geolocation=(), microphone=(self)");

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logo.png|bubt-tafe-logo.png|students-real.jpg|hero-library.jpg).*)",
  ],
};

