import { detectFrameworks } from './detectors';
import { analyzeSEO } from './seo';
import { analyzePerformance } from './performance';
import { analyzeComponents } from './components';

console.log('Reverse Engineering Helper: Content Script Active');

// Inject the network logger script
const injectScript = () => {
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('src/inject/network-logger.js');
    script.onload = function () {
        this.remove();
    };
    (document.head || document.documentElement).appendChild(script);
};

injectScript();

// Store captured API calls
const apiCalls = [];
let detectedGlobalFrameworks = [];

window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (event.data.type && event.data.type === 'RE_HELPER_API_CALL') {
        apiCalls.push(event.data.payload);
        // Keep only last 100 calls to avoid memory issues
        if (apiCalls.length > 100) apiCalls.shift();
    }
    if (event.data.type && event.data.type === 'RE_HELPER_FRAMEWORKS_DETECTED') {
        // Merge detected frameworks
        event.data.payload.forEach(f => {
            if (!detectedGlobalFrameworks.find(existing => existing.name === f.name)) {
                detectedGlobalFrameworks.push(f);
            }
        });
    }
});

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'SCAN_PAGE') {
        (async () => {
            try {
                const frameworks = [...detectFrameworks(), ...detectedGlobalFrameworks];
                // Deduplicate
                const uniqueFrameworks = frameworks.filter((v, i, a) => a.findIndex(t => t.name === v.name) === i);

                const seo = analyzeSEO();
                const components = analyzeComponents();
                const performanceMetrics = await analyzePerformance();

                sendResponse({
                    frameworks: uniqueFrameworks,
                    seo,
                    components,
                    performance: performanceMetrics,
                    apiCalls
                });
            } catch (error) {
                console.error('Reverse Engineering Helper Error:', error);
                sendResponse({ error: error.message });
            }
        })();
        return true; // Keep the message channel open for async response
    }
});
