# Reverse Engineering Helper

A powerful Chrome Extension for developers to analyze the technology stack, performance metrics, SEO metadata, and API calls of any webpage in real-time.

![Extension Preview](public/icons/icon128.png)

## Features

-   **🕵️ Framework Detection**: Automatically detects frontend frameworks (React, Vue, Angular, Svelte, etc.) and CMS platforms.
-   **⚡ Performance Metrics**: Real-time Core Web Vitals (LCP, CLS, FID) and TTFB monitoring.
-   **🔍 SEO Analysis**: Inspects meta tags, Open Graph data, heading hierarchy, and image alt attributes.
-   **📡 API Monitoring**: Captures and lists `fetch` and `XHR` network requests initiated by the page.
-   **🧩 Component Analysis**: Counts common UI elements like buttons, forms, modals, and inputs.
-   **🎨 Premium UI**: Modern, dark-mode interface built with React and Vite.

## Installation

### From Source

1.  Clone this repository:
    ```bash
    git clone https://github.com/Plasmaa/Reverse-Engineering-Helper.git
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Build the extension:
    ```bash
    npm run build
    ```
4.  Load into Chrome:
    -   Open `chrome://extensions`
    -   Enable **Developer mode** (top right).
    -   Click **Load unpacked**.
    -   Select the `dist` folder created in the project directory.

## Development

This project is built with:
-   [React](https://reactjs.org/)
-   [Vite](https://vitejs.dev/)
-   [Manifest V3](https://developer.chrome.com/docs/extensions/mv3/intro/)

### Project Structure

-   `src/popup`: The React application for the extension popup.
-   `src/content`: Content scripts that run in the context of web pages.
-   `src/inject`: Scripts injected into the main page context (for accessing global variables and network hooks).

### Commands

-   `npm run dev`: Start the dev server (for UI development).
-   `npm run build`: Build the extension for production.

## License

MIT
