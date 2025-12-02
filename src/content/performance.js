/**
 * Captures performance metrics using PerformanceObserver.
 */
export const analyzePerformance = () => {
    return new Promise((resolve) => {
        const metrics = {
            lcp: 'N/A',
            fid: 'N/A',
            cls: 'N/A',
            ttfb: 'N/A'
        };

        // TTFB
        const navigationEntry = performance.getEntriesByType('navigation')[0];
        if (navigationEntry) {
            metrics.ttfb = Math.round(navigationEntry.responseStart);
        }

        // We can't wait indefinitely for LCP/FID/CLS in a one-shot scan, 
        // but we can try to get what's available or set up observers if this was a long-running script.
        // For a "snapshot" tool, we might only get what has already happened.

        const observer = new PerformanceObserver((list) => {
            list.getEntries().forEach((entry) => {
                if (entry.entryType === 'largest-contentful-paint') {
                    metrics.lcp = Math.round(entry.startTime);
                }
                if (entry.entryType === 'first-input') {
                    metrics.fid = Math.round(entry.processingStart - entry.startTime);
                }
                if (entry.entryType === 'layout-shift') {
                    if (!entry.hadRecentInput) {
                        metrics.cls = (parseFloat(metrics.cls === 'N/A' ? 0 : metrics.cls) + entry.value).toFixed(3);
                    }
                }
            });
        });

        try {
            observer.observe({ type: 'largest-contentful-paint', buffered: true });
            observer.observe({ type: 'first-input', buffered: true });
            observer.observe({ type: 'layout-shift', buffered: true });
        } catch (e) {
            console.error('PerformanceObserver not supported or error:', e);
        }

        // Resolve after a short timeout to allow buffered entries to be processed
        setTimeout(() => {
            observer.disconnect();
            resolve(metrics);
        }, 500);
    });
};
