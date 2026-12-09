import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Flag,
  Layers,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { Scenario } from '../../types/soc';

interface ConfigAuditPanelProps {
  scenario: Scenario;
  fixedConfigIds: Set<string>;
  flaggedIocs: Set<string>;
  onApplyFix: (itemId: string, iocId?: string) => void;
  onFlagIoc: (iocId: string) => void;
  onJumpToTool: (tool: 'intel' | 'endpoint' | 'siem') => void;
}

export const ConfigAuditPanel: React.FC<ConfigAuditPanelProps> = ({
  scenario,
  fixedConfigIds,
  flaggedIocs,
  onApplyFix,
  onFlagIoc,
  onJumpToTool,
}) => {
  return (
    <div className="space-y-6">
      {/* Lab Context & Mission Briefing */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
            <Layers className="h-4 w-4" />
            <span>{scenario.pillar} · {scenario.domain}</span>
          </div>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            Source: {scenario.alertSource}
          </span>
        </div>

        <p className="text-sm text-slate-200 leading-relaxed">
          {scenario.labScenarioContext}
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onJumpToTool('endpoint')}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Open Host Console ({scenario.endpoint.hostname})
          </button>
          <button
            type="button"
            onClick={() => onJumpToTool('siem')}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Open Telemetry &amp; SIEM Logs
          </button>
          <button
            type="button"
            onClick={() => onJumpToTool('intel')}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Open Threat Intel
          </button>
        </div>
      </div>

      {/* System, Cloud, Code & Policy Config Audits */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-50">
            System, Infrastructure &amp; Policy Audit
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Inspect active firewall, code, encryption, OT, compliance, and AI/PQC configurations. Apply fixes to remediate weaknesses.
          </p>
        </div>

        <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0B1120] overflow-hidden">
          {scenario.configAudits.map((item) => {
            const isFixed = fixedConfigIds.has(item.id);
            const isFlagged = item.iocId ? flaggedIocs.has(item.iocId) : false;

            return (
              <div key={item.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-sky-400">{item.category}</span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      {!item.isMisconfigured || isFixed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {isFixed ? 'Remediated & Hardened' : 'Compliant'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Misconfigured / Exposed
                        </span>
                      )}
                    </div>

                    <p className="font-mono text-xs text-slate-100 break-all">{item.target}</p>

                    <div className="rounded-md border border-slate-800 bg-[#111827] p-3 space-y-1.5 text-xs">
                      <p>
                        <span className="text-slate-400">Current State: </span>
                        <span
                          className={`font-mono ${
                            isFixed || !item.isMisconfigured
                              ? 'text-emerald-300'
                              : 'text-rose-400'
                          }`}
                        >
                          {isFixed ? item.recommendedFix : item.currentState}
                        </span>
                      </p>
                      {item.isMisconfigured && !isFixed && (
                        <p>
                          <span className="text-slate-400">Recommended Fix: </span>
                          <span className="font-mono text-sky-300">{item.recommendedFix}</span>
                        </p>
                      )}
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">{item.riskNote}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.iocId && (
                      <button
                        type="button"
                        onClick={() => onFlagIoc(item.iocId!)}
                        disabled={isFlagged}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isFlagged
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        {isFlagged ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Flagged</span>
                          </>
                        ) : (
                          <>
                            <Flag className="h-3.5 w-3.5" />
                            <span>Flag Finding</span>
                          </>
                        )}
                      </button>
                    )}

                    {item.isMisconfigured && !isFixed && (
                      <button
                        type="button"
                        onClick={() => onApplyFix(item.id, item.iocId)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap"
                      >
                        <Wrench className="h-3.5 w-3.5" />
                        <span>Apply Fix &amp; Harden</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
