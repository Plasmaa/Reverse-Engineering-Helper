/**
 * Analyzes the page for SEO and Metadata.
 */
export const analyzeSEO = () => {
    const data = {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.getAttribute('content') || 'Missing',
        keywords: document.querySelector('meta[name="keywords"]')?.getAttribute('content') || 'Missing',
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || 'Missing',
        viewport: document.querySelector('meta[name="viewport"]')?.getAttribute('content') || 'Missing',
        robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') || 'Missing',
        headings: {
            h1: document.querySelectorAll('h1').length,
            h2: document.querySelectorAll('h2').length,
            h3: document.querySelectorAll('h3').length,
            h4: document.querySelectorAll('h4').length,
            h5: document.querySelectorAll('h5').length,
            h6: document.querySelectorAll('h6').length,
        },
        images: {
            total: document.querySelectorAll('img').length,
            missingAlt: Array.from(document.querySelectorAll('img')).filter(img => !img.alt).length
        },
        structuredData: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).length > 0,
        openGraph: {
            title: document.querySelector('meta[property="og:title"]')?.getAttribute('content'),
            image: document.querySelector('meta[property="og:image"]')?.getAttribute('content'),
            url: document.querySelector('meta[property="og:url"]')?.getAttribute('content'),
        }
    };
    return data;
};
