import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check, RefreshCw, Sparkles, MessageSquare, Code2, Link2, Globe } from 'lucide-react';

const CLIENT_TABS = [
  { id: 'claude', label: 'Claude', icon: Sparkles },
  { id: 'chatgpt', label: 'ChatGPT', icon: MessageSquare },
  { id: 'cursor', label: 'Cursor', icon: Code2 },
  { id: 'custom', label: 'Custom', icon: Link2 },
];

const STEP_SECTIONS = {
  claude: [
    'Open Claude and click your profile menu (top-left).',
    'Go to Settings → Connectors.',
    'Click "Add custom connector".',
    'Give it a name (e.g. "CosmosZoom"), paste the server URL above, and click Add.',
  ],
  chatgpt: [
    'Open ChatGPT and go to Apps.',
    'Enable Developer mode (ChatGPT will warn about risks — confirm to proceed).',
    'Click "Create app", give it a name, paste the server URL above, and click Create.',
    'Enable the app from the chat composer before prompting it.',
  ],
  cursor: [
    'Open Cursor and go to Settings → Tools & Integrations.',
    'Click "New MCP Server" — this opens your mcp.json file.',
    'Add an entry whose "url" is the server URL above, then save.',
    'Toggle the server on.',
  ],
  custom: [
    'Copy the server URL above.',
    'In your MCP-compatible client, add it as a streamable HTTP MCP server.',
    'A name and the URL is all most clients need — then reload the client.',
  ],
};

export default function Connect() {
  const [activeTab, setActiveTab] = useState('claude');
  const [copied, setCopied] = useState(false);
  const serverUrl = new URL('/api/mcp', window.location.origin).toString();

  const handleCopy = () => {
    navigator.clipboard.writeText(serverUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#050508]">
      {/* Subtle starfield background */}
      <div className="fixed inset-0 pointer-events-none opacity-40"
        style={{
          background: `
            radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.4), transparent),
            radial-gradient(1px 1px at 60% 70%, rgba(200,220,255,0.3), transparent),
            radial-gradient(1.5px 1.5px at 80% 20%, rgba(255,255,255,0.3), transparent),
            radial-gradient(1px 1px at 40% 80%, rgba(200,220,255,0.2), transparent),
            radial-gradient(1px 1px at 90% 50%, rgba(255,255,255,0.25), transparent)
          `,
        }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-5 py-10 min-h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link to="/"
            className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors flex-shrink-0"
            title="Back to universe"
          >
            <ArrowLeft className="w-5 h-5 text-slate-300" />
          </Link>
          <div>
            <h1 className="text-white font-heading font-bold text-xl tracking-wide">CONNECT AI ASSISTANTS</h1>
            <p className="text-slate-400 text-sm font-body mt-0.5">
              Let ChatGPT, Claude, Cursor and other AI clients read your app's data
            </p>
          </div>
        </div>

        {/* Server URL card */}
        <div className="glass-panel rounded-2xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-blue-400" />
            <h2 className="text-slate-300 text-xs font-heading font-semibold uppercase tracking-widest">
              MCP Server URL
            </h2>
          </div>
          <div className="flex items-center gap-2 bg-black/40 rounded-xl px-4 py-3 border border-white/5">
            <code className="text-blue-300 text-sm font-mono flex-1 truncate">{serverUrl}</code>
            <button onClick={handleCopy}
              className="flex items-center gap-1.5 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-lg px-3 py-1.5 transition-colors flex-shrink-0"
            >
              {copied ? (
                <><Check className="w-4 h-4 text-green-400" /><span className="text-green-400 text-xs font-medium">Copied</span></>
              ) : (
                <><Copy className="w-4 h-4 text-blue-300" /><span className="text-blue-300 text-xs font-medium">Copy</span></>
              )}
            </button>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <span className="inline-flex items-center gap-1.5 bg-green-500/10 border border-green-500/30 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              <span className="text-green-400 text-xs font-heading font-bold tracking-wider">PUBLIC</span>
            </span>
            <span className="text-slate-500 text-xs font-body">
              Read-only · no sign-in needed · anyone can connect
            </span>
          </div>
        </div>

        {/* Client tabs */}
        <div className="flex gap-1 mb-4 glass-panel rounded-xl p-1.5">
          {CLIENT_TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg transition-all ${
                  active ? 'bg-blue-500/20 text-blue-300' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-xs font-heading font-bold tracking-wider">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active client steps */}
        <div className="glass-panel rounded-2xl p-5 mb-6 flex-1">
          <h3 className="text-white font-heading font-bold text-base mb-4">
            Connect to {CLIENT_TABS.find(t => t.id === activeTab)?.label}
          </h3>
          <ol className="space-y-3">
            {STEP_SECTIONS[activeTab].map((step, idx) => (
              <li key={idx} className="flex gap-3">
                <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold"
                  style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', color: '#60A5FA' }}>
                  {idx + 1}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed pt-0.5">{step}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Refresh note */}
        <div className="flex items-start gap-3 bg-amber-500/5 border border-amber-500/20 rounded-xl px-4 py-3">
          <RefreshCw className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-400 text-xs font-heading font-bold uppercase tracking-widest mb-0.5">
              Refresh after updates
            </p>
            <p className="text-slate-400 text-xs leading-relaxed">
              AI assistants cache the tool list. If we add or change tools, refresh or
              re-add the connector in your client so it picks up the new tools.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}