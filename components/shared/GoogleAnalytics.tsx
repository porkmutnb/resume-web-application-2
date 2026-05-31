"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

export default function GoogleAnalytics({ gaId }: { gaId?: string }) {
  const [consent, setConsent] = useState<string | null>(null);

  useEffect(() => {
    // Read stored consent choice on mount
    const storedConsent = localStorage.getItem("cookie-consent");
    setConsent(storedConsent || "denied");

    // Listen for consent updates from the consent banner
    const handleConsentChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      const newStatus = customEvent.detail || "denied";
      setConsent(newStatus);
      
      if (typeof window !== "undefined" && (window as any).gtag) {
        (window as any).gtag("consent", "update", {
          analytics_storage: newStatus === "accepted" ? "granted" : "denied",
        });
      }
    };

    window.addEventListener("cookie-consent-change", handleConsentChange);
    return () => {
      window.removeEventListener("cookie-consent-change", handleConsentChange);
    };
  }, []);

  if (!gaId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());

          // Set default consent on load
          gtag('consent', 'default', {
            'analytics_storage': '${consent === "accepted" ? "granted" : "denied"}'
          });

          gtag('config', '${gaId}', {
            page_path: window.location.pathname,
          });
        `}
      </Script>
    </>
  );
}
