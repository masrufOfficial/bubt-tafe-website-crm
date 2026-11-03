"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import TafeJourneyLoader from "./TafeJourneyLoader";

export default function GlobalPageLoader() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);
  const isFirstMount = useRef(true);

  // Trigger smooth loading display and guaranteed auto-dismissal
  useEffect(() => {
    // Don't show global overlay on the dedicated preview route
    if (pathname === "/loader-preview") {
      setIsVisible(false);
      return;
    }

    // Display loader
    setIsVisible(true);
    setIsFading(false);

    // Initial page load runs for 1200ms, route navigation runs for 900ms
    const activeTime = isFirstMount.current ? 1200 : 900;
    isFirstMount.current = false;

    // Start fade-out
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
      // Unmount after fade-out transition completes (300ms)
      const unmountTimer = setTimeout(() => {
        setIsVisible(false);
        setIsFading(false);
      }, 300);

      return () => clearTimeout(unmountTimer);
    }, activeTime);

    return () => clearTimeout(fadeTimer);
  }, [pathname]);

  // Don't render on preview route or once dismissed
  if (!isVisible || pathname === "/loader-preview") {
    return null;
  }

  return (
    <div
      aria-label="Loading BUBT TAFE Platform"
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-white transition-opacity duration-300 select-none ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto"
      }`}
    >
      <TafeJourneyLoader fullScreen={false} duration={1100} />
    </div>
  );
}

