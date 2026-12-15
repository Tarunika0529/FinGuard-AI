import { RefreshCcw, Search, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { fetchOrgGraph } from '../../services/api/analystApi';
import type { GraphNode } from '../../types';

const GraphExplorerPage = () => {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState('');
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetchOrgGraph()
      .then((res) => {
        setNodes(res.nodes);
        if (res.nodes.length > 0) {
          setSelectedNodeId(res.nodes[0].id);
        }
      })
      .catch(() => setNodes([]));
  }, []);

  const visibleNodes = useMemo(() => {
    return nodes.filter((node) => {
      const matchesType = filter === 'All' || node.type === filter;
      const matchesQuery = !query.trim() || node.label.toLowerCase().includes(query.toLowerCase()) || node.id.toLowerCase().includes(query.toLowerCase());
      return matchesType && matchesQuery;
    });
  }, [nodes, filter, query]);

  const selectedNode = visibleNodes.find((node) => node.id === selectedNodeId) ?? visibleNodes[0] ?? nodes[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.22em] text-blue-500">Graph intelligence</div>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">Graph Explorer</h1>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><ZoomIn className="h-4 w-4" /></button>
          <button type="button" className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><ZoomOut className="h-4 w-4" /></button>
          <button type="button" onClick={() => void fetchOrgGraph().then((res) => setNodes(res.nodes))} className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><RefreshCcw className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_0.8fr]">
        <div className="card-surface p-5">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
              <Search className="h-4 w-4 text-slate-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search node" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" />
            </div>
            <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
              <option>All</option>
              <option>Customer</option>
              <option>Account</option>
              <option>Transaction</option>
              <option>Merchant</option>
              <option>Device</option>
              <option>IP Address</option>
            </select>
          </div>

          <div className="grid-pattern relative min-h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950/60">
            {visibleNodes.map((node, index) => (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNodeId(node.id)}
                className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border px-3 py-1.5 text-xs font-medium shadow-lg transition ${
                  selectedNode?.id === node.id
                    ? 'border-red-400 bg-red-500/15 text-red-200'
                    : 'border-blue-400/35 bg-slate-900 text-slate-200'
                }`}
                style={{
                  left: `${18 + (index % 3) * 28}%`,
                  top: `${28 + Math.floor(index / 3) * 28}%`,
                }}
              >
                {node.label}
              </button>
            ))}

            <div className="absolute left-[36%] top-[28%] h-32 w-32 rounded-full border border-dashed border-cyan-500/40" />
            <div className="absolute left-[56%] top-[42%] h-32 w-32 rounded-full border border-dashed border-red-500/40" />
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Node details</h3>
          {selectedNode ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/60">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Entity</div>
                <div className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{selectedNode.label}</div>
                <div className="mt-1 text-sm text-blue-500">{selectedNode.type}</div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Risk score</div><div className="mt-1 font-medium">{selectedNode.riskScore}</div></div>
                <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Connections</div><div className="mt-1 font-medium">{selectedNode.connections}</div></div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Entity ID</div>
                <div className="mt-2 text-sm text-slate-700 dark:text-slate-200">{selectedNode.id}</div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Fraud history</div>
                <div className="mt-2 text-sm text-slate-700 dark:text-slate-200">{selectedNode.fraudHistory} prior indicators</div>
              </div>
            </div>
          ) : (
            <div className="mt-4 text-sm text-slate-400">No graph entities available for your organization.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GraphExplorerPage;
