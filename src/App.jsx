import React, { useState, useEffect } from 'react';
import { Activity, Code, Search, Database, Layers, ExternalLink, Copy, Check } from 'lucide-react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const scanPage = async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab) {
          setError('No active tab found.');
          setLoading(false);
          return;
        }

        // Check if we can inject script or if it's a restricted page
        if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://')) {
          setError('Cannot analyze browser system pages.');
          setLoading(false);
          return;
        }

        chrome.tabs.sendMessage(tab.id, { action: 'SCAN_PAGE' }, (response) => {
          if (chrome.runtime.lastError) {
            // Content script might not be loaded yet, try injecting it? 
            // Or just show error. For V3, it should be auto-injected if matches.
            // If user just installed, they might need to refresh.
            setError('Please refresh the page to analyze.');
          } else {
            setData(response);
          }
          setLoading(false);
        });
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    scanPage();
  }, []);

  const copyToClipboard = () => {
    if (data) {
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    }
  };

  if (loading) return <div className="loading">Scanning page...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!data) return <div className="error">No data received.</div>;

  return (
    <div className="app">
      <header>
        <h1>Reverse Engineering Helper</h1>
        <button className="icon-btn" onClick={copyToClipboard} title="Copy JSON">
          <Copy size={16} />
        </button>
      </header>

      <nav className="tabs">
        <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
          <Activity size={16} /> Overview
        </button>
        <button className={activeTab === 'tech' ? 'active' : ''} onClick={() => setActiveTab('tech')}>
          <Code size={16} /> Tech
        </button>
        <button className={activeTab === 'seo' ? 'active' : ''} onClick={() => setActiveTab('seo')}>
          <Search size={16} /> SEO
        </button>
        <button className={activeTab === 'perf' ? 'active' : ''} onClick={() => setActiveTab('perf')}>
          <Database size={16} /> Perf
        </button>
        <button className={activeTab === 'api' ? 'active' : ''} onClick={() => setActiveTab('api')}>
          <Layers size={16} /> API
        </button>
      </nav>

      <main className="content">
        {activeTab === 'overview' && <OverviewTab data={data} />}
        {activeTab === 'tech' && <TechTab data={data.frameworks} />}
        {activeTab === 'seo' && <SEOTab data={data.seo} />}
        {activeTab === 'perf' && <PerfTab data={data.performance} />}
        {activeTab === 'api' && <APITab data={data.apiCalls} />}
      </main>
    </div>
  );
}

const OverviewTab = ({ data }) => (
  <div className="tab-content">
    <div className="card">
      <h3>Tech Stack</h3>
      <div className="tags">
        {data.frameworks.map((f, i) => (
          <span key={i} className="tag">{f.name} {f.version && <small>v{f.version}</small>}</span>
        ))}
        {data.frameworks.length === 0 && <span className="text-muted">No frameworks detected</span>}
      </div>
    </div>
    <div className="card">
      <h3>Performance Score</h3>
      <div className="score-grid">
        <div className="score-item">
          <span className="label">LCP</span>
          <span className="value">{data.performance.lcp}ms</span>
        </div>
        <div className="score-item">
          <span className="label">CLS</span>
          <span className="value">{data.performance.cls}</span>
        </div>
        <div className="score-item">
          <span className="label">FID</span>
          <span className="value">{data.performance.fid}ms</span>
        </div>
      </div>
    </div>
    <div className="card">
      <h3>Components</h3>
      <ul className="stat-list">
        <li>Buttons: {data.components.buttons}</li>
        <li>Forms: {data.components.forms}</li>
        <li>Modals: {data.components.modals}</li>
        <li>Inputs: {data.components.inputs}</li>
      </ul>
    </div>
  </div>
);

const TechTab = ({ data }) => (
  <div className="tab-content">
    <h3>Detected Frameworks</h3>
    {data.length === 0 ? <p>None detected.</p> : (
      <ul className="list">
        {data.map((f, i) => (
          <li key={i}>
            <strong>{f.name}</strong>
            {f.version && <span className="version">v{f.version}</span>}
          </li>
        ))}
      </ul>
    )}
  </div>
);

const SEOTab = ({ data }) => (
  <div className="tab-content">
    <div className="item">
      <strong>Title:</strong> {data.title}
    </div>
    <div className="item">
      <strong>Description:</strong> {data.description}
    </div>
    <div className="item">
      <strong>Keywords:</strong> {data.keywords}
    </div>
    <div className="item">
      <strong>Canonical:</strong> {data.canonical}
    </div>
    <div className="item">
      <strong>Robots:</strong> {data.robots}
    </div>
    <hr />
    <h4>Headings</h4>
    <div className="grid-cols-3">
      {Object.entries(data.headings).map(([k, v]) => (
        <div key={k} className="stat-box">{k.toUpperCase()}: {v}</div>
      ))}
    </div>
    <hr />
    <h4>Open Graph</h4>
    <div className="item"><strong>Title:</strong> {data.openGraph.title || 'N/A'}</div>
    <div className="item"><strong>Image:</strong> {data.openGraph.image ? 'Present' : 'Missing'}</div>
  </div>
);

const PerfTab = ({ data }) => (
  <div className="tab-content">
    <div className="metric-card">
      <h4>Largest Contentful Paint (LCP)</h4>
      <div className="big-value">{data.lcp} ms</div>
      <p className="desc">Render time of the largest image or text block.</p>
    </div>
    <div className="metric-card">
      <h4>Cumulative Layout Shift (CLS)</h4>
      <div className="big-value">{data.cls}</div>
      <p className="desc">Measure of visual stability.</p>
    </div>
    <div className="metric-card">
      <h4>First Input Delay (FID)</h4>
      <div className="big-value">{data.fid} ms</div>
      <p className="desc">Time from first interaction to browser response.</p>
    </div>
    <div className="metric-card">
      <h4>Time to First Byte (TTFB)</h4>
      <div className="big-value">{data.ttfb} ms</div>
      <p className="desc">Server response time.</p>
    </div>
  </div>
);

const APITab = ({ data }) => (
  <div className="tab-content">
    <h3>Recent API Calls ({data.length})</h3>
    <div className="api-list">
      {data.slice().reverse().map((call, i) => (
        <div key={i} className="api-item">
          <div className="api-header">
            <span className={`method ${call.method}`}>{call.method}</span>
            <span className="status">{call.status}</span>
          </div>
          <div className="api-url" title={call.url}>{call.url}</div>
        </div>
      ))}
      {data.length === 0 && <p>No API calls captured yet.</p>}
    </div>
  </div>
);

export default App;
