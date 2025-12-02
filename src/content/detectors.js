/**
 * Detects frameworks and libraries used on the page.
 */
export const detectFrameworks = () => {
    const frameworks = [];

    // Helper to add unique frameworks
    const add = (name, version = null) => {
        if (!frameworks.find(f => f.name === name)) {
            frameworks.push({ name, version });
        }
    };

    // 1. Global Variable Checks
    if (window.React || (window._REACT_DEVTOOLS_GLOBAL_HOOK_ && window._REACT_DEVTOOLS_GLOBAL_HOOK_.renderers.size > 0)) {
        add('React');
    }
    if (window.angular || document.querySelector('.ng-binding, [ng-app], [data-ng-app]')) {
        add('Angular');
    }
    if (window.Vue || document.querySelector('[data-v-app]')) {
        add('Vue.js');
    }
    if (window.jQuery || window.$) {
        add('jQuery', window.jQuery ? window.jQuery.fn.jquery : null);
    }
    if (window.Backbone) add('Backbone.js');
    if (window.Ember) add('Ember.js');
    if (window.Meteor) add('Meteor');
    if (window.Zepto) add('Zepto');

    // 2. DOM Attribute Checks
    if (document.querySelector('[data-reactroot]')) add('React');
    if (document.querySelector('[id="__next"]')) add('Next.js');
    if (document.querySelector('[id="gatsby-focus-wrapper"]')) add('Gatsby');
    if (document.querySelector('script[src*="livewire"]')) add('Laravel Livewire');

    // 3. Meta Tags & Scripts
    const scripts = Array.from(document.scripts).map(s => s.src);
    if (scripts.some(s => s.includes('wp-content') || s.includes('wp-includes'))) add('WordPress');
    if (scripts.some(s => s.includes('shopify'))) add('Shopify');

    const metaGenerator = document.querySelector('meta[name="generator"]');
    if (metaGenerator) {
        const content = metaGenerator.getAttribute('content');
        if (content.includes('WordPress')) add('WordPress');
        if (content.includes('Drupal')) add('Drupal');
        if (content.includes('Joomla')) add('Joomla');
        if (content.includes('Wix')) add('Wix');
        if (content.includes('Squarespace')) add('Squarespace');
    }

    return frameworks;
};
