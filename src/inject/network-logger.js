(function () {
    const XHR = XMLHttpRequest.prototype;
    const open = XHR.open;
    const send = XHR.send;
    const originalFetch = window.fetch;

    // Hook XMLHttpRequest
    XHR.open = function (method, url) {
        this._method = method;
        this._url = url;
        return open.apply(this, arguments);
    };

    XHR.send = function (postData) {
        this.addEventListener('load', function () {
            window.postMessage({
                type: 'RE_HELPER_API_CALL',
                payload: {
                    type: 'XHR',
                    method: this._method,
                    url: this._url,
                    status: this.status,
                    timestamp: Date.now()
                }
            }, '*');
        });
        return send.apply(this, arguments);
    };

    // Hook Fetch
    window.fetch = async function (...args) {
        const [resource, config] = args;
        const response = await originalFetch(...args);

        // Clone response to not disturb the original stream if we were to read body (we aren't yet)
        // But we just need status and url.

        let method = 'GET';
        if (config && config.method) {
            method = config.method;
        }

        let url = resource;
        if (resource instanceof Request) {
            url = resource.url;
            method = resource.method;
        }

        window.postMessage({
            type: 'RE_HELPER_API_CALL',
            payload: {
                type: 'Fetch',
                method: method.toUpperCase(),
                url: url.toString(),
                status: response.status,
                timestamp: Date.now()
            }
        }, '*');

        return response;
    };
    // Framework Detection
    const detectGlobalFrameworks = () => {
        const frameworks = [];
        const add = (name, version = null) => {
            if (!frameworks.find(f => f.name === name)) {
                frameworks.push({ name, version });
            }
        };

        if (window.React || (window._REACT_DEVTOOLS_GLOBAL_HOOK_ && window._REACT_DEVTOOLS_GLOBAL_HOOK_.renderers.size > 0)) add('React');
        if (window.angular) add('Angular');
        if (window.Vue || window.__VUE__) add('Vue.js');
        if (window.jQuery || window.$) add('jQuery', window.jQuery ? window.jQuery.fn.jquery : null);
        if (window.Backbone) add('Backbone.js');
        if (window.Ember) add('Ember.js');
        if (window.Meteor) add('Meteor');
        if (window.Zepto) add('Zepto');
        if (window.Next) add('Next.js'); // Sometimes exposed
        if (window.__NEXT_DATA__) add('Next.js');
        if (window.Nuxt || window.__NUXT__) add('Nuxt.js');

        // Deep check for Vue 3 (property on DOM elements)
        const allElements = document.querySelectorAll('*');
        for (let i = 0; i < Math.min(allElements.length, 500); i++) {
            if (allElements[i].__vue_app__) {
                add('Vue.js');
                break;
            }
        }

        if (frameworks.length > 0) {
            window.postMessage({
                type: 'RE_HELPER_FRAMEWORKS_DETECTED',
                payload: frameworks
            }, '*');
        }
    };

    // Run detection after a short delay to ensure scripts loaded
    setTimeout(detectGlobalFrameworks, 1000);
    // Also run immediately just in case
    detectGlobalFrameworks();

})();
