import { SITE } from "@/lib/brand";
import Script from "next/script";

/**
 * GA4 pageviews use a sanitized page_location / page_path so lookup query
 * params (username, q) never become analytics dimensions by default.
 */
export function GoogleAnalytics() {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${SITE.gaId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          (function () {
            function sanitizeAnalyticsUrl(href) {
              try {
                var url = new URL(href);
                ['username', 'q'].forEach(function (key) {
                  url.searchParams.delete(key);
                });
                var search = url.searchParams.toString();
                return url.origin + url.pathname + (search ? '?' + search : '') + url.hash;
              } catch (e) {
                return String(href).split('?')[0];
              }
            }
            function sanitizeAnalyticsPath(pathname, search) {
              try {
                var params = new URLSearchParams((search || '').replace(/^\\?/, ''));
                ['username', 'q'].forEach(function (key) {
                  params.delete(key);
                });
                var next = params.toString();
                return pathname + (next ? '?' + next : '');
              } catch (e) {
                return pathname;
              }
            }
            var pageLocation = sanitizeAnalyticsUrl(window.location.href);
            var pagePath = sanitizeAnalyticsPath(
              window.location.pathname,
              window.location.search
            );
            gtag('config', '${SITE.gaId}', {
              anonymize_ip: true,
              page_location: pageLocation,
              page_path: pagePath
            });
          })();
        `}
      </Script>
    </>
  );
}
