"use client";

import { useEffect } from "react";
import { captureUtmFromLocation, type UtmParams } from "@/lib/utm";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function reportCampaignToGa(params: UtmParams) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  if (Object.keys(params).length === 0) return;

  window.gtag("event", "campaign_capture", {
    utm_source: params.utm_source ?? "(not set)",
    utm_medium: params.utm_medium ?? "(not set)",
    utm_campaign: params.utm_campaign ?? "(not set)",
    utm_content: params.utm_content ?? "(not set)",
    utm_term: params.utm_term ?? "(not set)",
  });
}

/** Persist UTM / click IDs for the tab and note them in GA4 when present. */
export function UtmCapture() {
  useEffect(() => {
    const params = captureUtmFromLocation();
    if (Object.keys(params).length === 0) return;

    // gtag may still be loading — retry briefly so the event lands in GA4.
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (typeof window.gtag === "function") {
        reportCampaignToGa(params);
        window.clearInterval(timer);
      } else if (attempts >= 20) {
        window.clearInterval(timer);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, []);

  return null;
}
