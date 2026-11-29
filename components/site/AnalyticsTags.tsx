"use client";

// Vendor analytics, injected at runtime on production builds only, exactly as
// recorded in memory (owner orq_r17ajkfx12): ids come from
// lib/site-config.json analyticsTags and reach this component as props; the
// tags are created with document.createElement, never inline script tags, so
// the served HTML carries no analytics scripts at all. Preview builds stay
// clean (no measurement, no requests to the vendor).

import { useEffect } from "react";

export type AnalyticsTags = { ga4?: string };

export function AnalyticsTags({ tags }: { tags?: AnalyticsTags | null }) {
  useEffect(() => {
    if (!tags?.ga4) return;
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const measurementId = tags.ga4;
    if (document.getElementById("shipsite-ga4")) return;

    const script = document.createElement("script");
    script.id = "shipsite-ga4";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);

    const w = window as unknown as {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    const dataLayer = (w.dataLayer = w.dataLayer || []);
    w.gtag =
      w.gtag ||
      ((...args: unknown[]) => {
        dataLayer.push(args);
      });
    w.gtag("js", new Date());
    w.gtag("config", measurementId);
  }, [tags]);

  return null;
}
