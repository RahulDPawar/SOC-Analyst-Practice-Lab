import React, { useState } from 'react';
import { CheckCircle2, Flag, Globe, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Scenario, ThreatIntelRecord } from '../../types/soc';

interface ThreatIntelPanelProps {
  scenario: Scenario;
  initialQuery?: string;
  lookedUpIndicators: Set<string>;
  flaggedIocs: Set<string>;
  onLookupIndicator: (indicator: string) => void;
  onFlagIoc: (iocId: string) => void;
}

export const ThreatIntelPanel: React.FC<ThreatIntelPanelProps> = ({
  scenario,
  initialQuery = '',
  lookedUpIndicators,
  flaggedIocs,
  onLookupIndicator,
  onFlagIoc,
}) => {
  const [query, setQuery] = useState(initialQuery || scenario.threatIntel[0]?.indicator || '');
  const [selectedRecord, setSelectedRecord] = useState<ThreatIntelRecord | null>(() => {
    if (initialQuery) {
      return (
        scenario.threatIntel.find((r) =>
          r.indicator.toLowerCase().includes(initialQuery.toLowerCase())
        ) ?? null
      );
    }
    return null;
  });
  const [notFoundQuery, setNotFoundQuery] = useState<string | null>(null);

  const handleSearch = (target?: string) => {
    const clean = (target ?? query).trim();
    if (!clean) return;
    setQuery(clean);

    const match = scenario.threatIntel.find(
      (r) => r.indicator.toLowerCase() === clean.toLowerCase() || r.indicator.toLowerCase().includes(clean.toLowerCase())
    );

    if (match) {
      setSelectedRecord(match);
      setNotFoundQuery(null);
      onLookupIndicator(match.indicator);
    } else {
      setSelectedRecord(null);
      setNotFoundQuery(clean);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-50">
            Threat Intelligence &amp; Reputation Lookup
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Query IP addresses, domains, or SHA-256 hashes extracted from emails, SIEM logs, or endpoints.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter IP, domain, or SHA-256 hash..."
              aria-label="Indicator to look up"
              className="w-full rounded-lg border border-slate-800 bg-[#0B1120] py-2.5 pl-9 pr-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
          >
            Query Intelligence
          </button>
        </form>

        {/* Quick Select Indicators Extracted from Case */}
        <div className="space-y-2">
          <p className="text-xs text-slate-400">Extracted Case Indicators:</p>
          <div className="flex flex-wrap gap-2">
            {scenario.threatIntel.map((item) => {
              const checked = lookedUpIndicators.has(item.indicator);
              return (
                <button
                  key={item.indicator}
                  type="button"
                  onClick={() => handleSearch(item.indicator)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
                    selectedRecord?.indicator === item.indicator
                      ? 'border-sky-500 bg-sky-500/10 text-sky-300'
                      : 'border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span>{item.type}:</span>
                  <span className="max-w-[200px] truncate">{item.indicator}</span>
                  {checked && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {selectedRecord && (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                {selectedRecord.verdict === 'Malicious' ? (
                  <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0" />
                ) : selectedRecord.verdict === 'Clean' ? (
                  <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
                ) : (
                  <Globe className="h-5 w-5 text-amber-400 shrink-0" />
                )}
                <span
                  className={`text-sm font-semibold ${
                    selectedRecord.verdict === 'Malicious'
                      ? 'text-rose-400'
                      : selectedRecord.verdict === 'Clean'
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                >
                  {selectedRecord.verdict} Reputation
                </span>
              </div>
              <p className="font-mono text-sm text-slate-100 break-all">
                {selectedRecord.indicator}
              </p>
            </div>

            {selectedRecord.iocId && (
              <button
                type="button"
                onClick={() => onFlagIoc(selectedRecord.iocId!)}
                disabled={flaggedIocs.has(selectedRecord.iocId)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  flaggedIocs.has(selectedRecord.iocId)
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-sky-600 text-white hover:bg-sky-500'
                }`}
              >
                {flaggedIocs.has(selectedRecord.iocId) ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Evidence Flagged</span>
                  </>
                ) : (
                  <>
                    <Flag className="h-3.5 w-3.5" />
                    <span>Flag Evidence</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3">
              <p className="text-slate-400">Engine Detections</p>
              <p className="mt-1 font-mono font-semibold text-slate-100 tabular-nums">
                {selectedRecord.detections}
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3">
              <p className="text-slate-400">ASN / Registrar</p>
              <p className="mt-1 font-mono text-slate-100">{selectedRecord.asnOrRegistrar}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3">
              <p className="text-slate-400">Origin / Age</p>
              <p className="mt-1 font-mono text-slate-100">
                {selectedRecord.country}
                {selectedRecord.domainAge ? ` · ${selectedRecord.domainAge}` : ''}
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{selectedRecord.summary}</p>

          <p className="text-xs text-slate-400">
            Threat Tags: <span className="text-slate-200">{selectedRecord.tags.join(' · ')}</span>
          </p>
        </div>
      )}

      {notFoundQuery && (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 text-sm text-slate-300">
          No intelligence record found for <span className="font-mono text-slate-100">{notFoundQuery}</span>. Try selecting one of the extracted case indicators above.
        </div>
      )}
    </div>
  );
};
