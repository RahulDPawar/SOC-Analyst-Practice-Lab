import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Flag, Info, Search, ShieldAlert } from 'lucide-react';
import { Scenario } from '../../types/soc';

interface SiemLogsPanelProps {
  scenario: Scenario;
  flaggedIocs: Set<string>;
  onFlagIoc: (iocId: string) => void;
}

export const SiemLogsPanel: React.FC<SiemLogsPanelProps> = ({
  scenario,
  flaggedIocs,
  onFlagIoc,
}) => {
  const [severityFilter, setSeverityFilter] = useState<'all' | 'Critical' | 'Warning' | 'Info'>('all');
  const [search, setSearch] = useState('');

  const filteredLogs = useMemo(() => {
    return scenario.siemLogs.filter((log) => {
      if (severityFilter !== 'all' && log.severity !== severityFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          log.message.toLowerCase().includes(q) ||
          log.eventId.toLowerCase().includes(q) ||
          log.sourceIp.toLowerCase().includes(q) ||
          log.user.toLowerCase().includes(q) ||
          log.source.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [scenario.siemLogs, severityFilter, search]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-50">
              SIEM, Identity &amp; Cloud Telemetry Explorer
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Correlate authentication, Sysmon, firewall, and cloud logs. Flag key evidence events.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1">
            {(['all', 'Critical', 'Warning', 'Info'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSeverityFilter(level)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  severityFilter === level
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {level === 'all' ? 'All Events' : level}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Event ID, user, IP, or log message (e.g., 4769, CloudTrail, Impossible Travel)..."
            aria-label="Filter SIEM logs"
            className="w-full rounded-lg border border-slate-800 bg-[#0B1120] py-2 pl-9 pr-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No log events match your search criteria.
          </div>
        ) : (
          filteredLogs.map((log) => {
            const isFlagged = log.iocId ? flaggedIocs.has(log.iocId) : false;
            return (
              <div
                key={log.id}
                className="p-4 hover:bg-slate-900/50 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      {log.severity === 'Critical' ? (
                        <>
                          <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                          <span className="text-rose-400">Critical</span>
                        </>
                      ) : log.severity === 'Warning' ? (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                          <span className="text-amber-400">Warning</span>
                        </>
                      ) : (
                        <>
                          <Info className="h-3.5 w-3.5 text-sky-400" />
                          <span className="text-sky-400">Info</span>
                        </>
                      )}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="font-mono text-slate-300">{log.timestamp}</span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="font-mono text-slate-200">{log.source}</span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="font-mono text-sky-400">{log.eventId}</span>
                  </div>

                  <p className="text-sm text-slate-100 leading-relaxed">{log.message}</p>

                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-400">
                    <span>User: {log.user}</span>
                    <span>Host: {log.host}</span>
                    <span>Src IP: {log.sourceIp}</span>
                    <span>Geo: {log.location}</span>
                  </div>
                </div>

                {log.iocId && (
                  <button
                    type="button"
                    onClick={() => onFlagIoc(log.iocId!)}
                    disabled={isFlagged}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isFlagged
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-sky-600 text-white hover:bg-sky-500'
                    }`}
                  >
                    {isFlagged ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Evidence Flagged</span>
                      </>
                    ) : (
                      <>
                        <Flag className="h-3.5 w-3.5" />
                        <span>Flag Log Evidence</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
