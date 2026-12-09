import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Lock,
  Monitor,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Scenario } from '../../types/soc';

interface AttackChainVisualizerProps {
  scenario: Scenario;
  fixedConfigIds: Set<string>;
  hostIsolated: boolean;
  killedPids: Set<number>;
  removedPersistenceIds: Set<string>;
}

export const AttackChainVisualizer: React.FC<AttackChainVisualizerProps> = ({
  scenario,
  fixedConfigIds,
  hostIsolated,
  killedPids,
  removedPersistenceIds,
}) => {
  const misconfigs = scenario.configAudits.filter((c) => c.isMisconfigured);
  const configsFixed =
    misconfigs.length === 0 || misconfigs.every((c) => fixedConfigIds.has(c.id));

  const maliciousProcs = scenario.endpoint.processes.filter((p) => p.risk === 'Malicious');
  const procsCleared =
    maliciousProcs.length === 0 || maliciousProcs.every((p) => killedPids.has(p.pid));

  const badPersistence = scenario.endpoint.persistenceItems.filter((p) => p.risk !== 'Benign');
  const persistenceCleared =
    badPersistence.length === 0 || badPersistence.every((p) => removedPersistenceIds.has(p.id));

  const isolationSatisfied = !scenario.endpoint.shouldIsolate || hostIsolated;
  const hostDefended = procsCleared && persistenceCleared && isolationSatisfied;
  const fullySecured = configsFixed && hostDefended;

  const defensesCount = [configsFixed, procsCleared, persistenceCleared, isolationSatisfied].filter(
    Boolean
  ).length;
  const defensePct = Math.round((defensesCount / 4) * 100);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-sky-400">Live Kill-Chain Defense Status</p>
          <p className="text-xs text-slate-400">
            Watch the attack path close in real time as you fix configs, isolate compromised hosts, and eradicate threats.
          </p>
        </div>

        <div className="flex items-center gap-3 tabular-nums">
          <span className="font-mono text-xs text-slate-300">
            Mitigation: <strong className="text-slate-50">{defensePct}%</strong>
          </span>
          {fullySecured ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              Kill Chain Blocked
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              <AlertTriangle className="h-4 w-4" />
              Active Exposure
            </span>
          )}
        </div>
      </div>

      {/* 3-Node Interactive Flow */}
      <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
        {/* Node 1: Threat Vector & Entry Control */}
        <div
          className={`md:col-span-3 rounded-lg border p-3.5 space-y-1.5 transition-colors ${
            configsFixed
              ? 'border-emerald-500/40 bg-emerald-950/15'
              : 'border-rose-500/40 bg-rose-950/15'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-200">1. Entry &amp; Config</span>
            {configsFixed ? (
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <Zap className="h-4 w-4 text-rose-400 shrink-0" />
            )}
          </div>
          <p className="text-xs text-slate-300 truncate">{scenario.domain}</p>
          <p
            className={`text-xs font-medium ${
              configsFixed ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {configsFixed
              ? 'Hardened & Patched'
              : `${misconfigs.filter((c) => !fixedConfigIds.has(c.id)).length} Gap(s) Open`}
          </p>
        </div>

        {/* Connector 1 -> 2 */}
        <div className="hidden md:flex md:col-span-1 items-center justify-center">
          <div
            className={`flex items-center justify-center rounded-full p-1.5 ${
              configsFixed ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
            }`}
          >
            {configsFixed ? <Lock className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
          </div>
        </div>

        {/* Node 2: Target Host / Execution */}
        <div
          className={`md:col-span-3 rounded-lg border p-3.5 space-y-1.5 transition-colors ${
            hostDefended
              ? 'border-emerald-500/40 bg-emerald-950/15'
              : 'border-amber-500/40 bg-amber-950/15'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-200">2. Target Host</span>
            <Monitor
              className={`h-4 w-4 shrink-0 ${
                hostDefended ? 'text-emerald-400' : 'text-amber-400'
              }`}
            />
          </div>
          <p className="font-mono text-xs text-slate-300 truncate">{scenario.endpoint.hostname}</p>
          <p
            className={`text-xs font-medium ${
              hostDefended ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {hostDefended
              ? hostIsolated
                ? 'Isolated & Clean'
                : 'Verified Clean'
              : 'Host Action Needed'}
          </p>
        </div>

        {/* Connector 2 -> 3 */}
        <div className="hidden md:flex md:col-span-1 items-center justify-center">
          <div
            className={`flex items-center justify-center rounded-full p-1.5 ${
              fullySecured ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
            }`}
          >
            {fullySecured ? <Lock className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
          </div>
        </div>

        {/* Node 3: Crown Jewels / Mission Impact */}
        <div
          className={`md:col-span-3 rounded-lg border p-3.5 space-y-1.5 transition-colors ${
            fullySecured
              ? 'border-emerald-500/40 bg-emerald-950/15'
              : 'border-slate-700 bg-[#0B1120]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-200">3. Critical Assets</span>
            {fullySecured ? (
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
            )}
          </div>
          <p className="text-xs text-slate-300 truncate">{scenario.endpoint.department}</p>
          <p
            className={`text-xs font-medium ${
              fullySecured ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {fullySecured ? 'Protected' : 'At Risk Until Remediated'}
          </p>
        </div>
      </div>
    </div>
  );
};
