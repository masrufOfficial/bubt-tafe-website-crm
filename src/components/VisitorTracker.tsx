"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

function getOrCreateVisitorSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    const key = "bubt_tafe_visitor_sid";
    let sid = localStorage.getItem(key);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(key, sid);
    }
    return sid;
  } catch {
    return `v-${Date.now().toString(36)}`;
  }
}

export default function VisitorTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<{ path: string; ts: number } | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/ielts-portal/admin") ||
      pathname.startsWith("/loader-preview")
    ) {
      return;
    }

    const now = Date.now();
    if (
      lastTrackedRef.current &&
      lastTrackedRef.current.path === pathname &&
      now - lastTrackedRef.current.ts < 60000
    ) {
      return;
    }
    lastTrackedRef.current = { path: pathname, ts: now };

    const sessionId = getOrCreateVisitorSessionId();
    const payload = JSON.stringify({
      path: pathname,
      sessionId,
      referrer: typeof document !== "undefined" ? document.referrer || "" : "",
    });

    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}

