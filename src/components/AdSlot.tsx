"use client";

import { useEffect, useRef } from "react";
import {
  ADSENSE_CLIENT,
  ADSENSE_SLOT_DISPLAY,
  ADSENSE_SLOT_IN_ARTICLE,
} from "@/lib/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export default function AdSlot({
  variant = "in-article",
  className = "",
}: {
  variant?: "in-article" | "display";
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const insRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);

  const isInArticle = variant === "in-article";
  const adSlot = isInArticle ? ADSENSE_SLOT_IN_ARTICLE : ADSENSE_SLOT_DISPLAY;

  useEffect(() => {
    if (pushedRef.current) return;

    const pushAd = () => {
      if (pushedRef.current) return;
      if (insRef.current?.getAttribute("data-adsbygoogle-status")) {
        pushedRef.current = true;
        return;
      }
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // AdSense script may be blocked by user extension or unavailable in dev
      }
    };

    if (
      typeof window !== "undefined" &&
      "IntersectionObserver" in window &&
      containerRef.current
    ) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              pushAd();
              observer.disconnect();
              break;
            }
          }
        },
        { rootMargin: "250px" }
      );
      observer.observe(containerRef.current);
      return () => observer.disconnect();
    }

    pushAd();
  }, []);

  return (
    <div ref={containerRef} className={`w-full overflow-hidden ${className}`}>
      {isInArticle ? (
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: "block", textAlign: "center" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={adSlot}
          data-ad-layout="in-article"
          data-ad-format="fluid"
        />
      ) : (
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={adSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      )}
    </div>
  );
}
