import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Code2,
  Cpu,
  Flag,
  FolderLock,
  Monitor,
  Network,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  XCircle,
} from 'lucide-react';
import { EndpointProcess, Scenario } from '../../types/soc';

interface EndpointComputerPanelProps {
  scenario: Scenario;
  hostIsolated: boolean;
  onToggleIsolateHost: () => void;
  decodedPids: Set<number>;
  onDecodeProcess: (pid: number) => void;
  killedPids: Set<number>;
  onKillProcess: (proc: EndpointProcess) => void;
  removedPersistenceIds: Set<string>;
  onRemovePersistence: (id: string, iocId?: string) => void;
  flaggedIocs: Set<string>;
  onFlagIoc: (iocId: string) => void;
  terminalHistory: { cmd: string; output: string }[];
  onRunTerminalCommand: (cmd: string) => void;
  systemKillWarning: string | null;
}

export const EndpointComputerPanel: React.FC<EndpointComputerPanelProps> = ({
  scenario,
  hostIsolated,
  onToggleIsolateHost,
  decodedPids,
  onDecodeProcess,
  killedPids,
  onKillProcess,
  removedPersistenceIds,
  onRemovePersistence,
  flaggedIocs,
  onFlagIoc,
  terminalHistory,
  onRunTerminalCommand,
  systemKillWarning,
}) => {
  const [subTab, setSubTab] = useState<'processes' | 'network' | 'persistence' | 'terminal'>('processes');
  const [cmdInput, setCmdInput] = useState('');

  const { endpoint } = scenario;

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmdInput.trim()) return;
    onRunTerminalCommand(cmdInput.trim());
    setCmdInput('');
  };

  return (
    <div className="space-y-5">
      {/* Remote Endpoint Header */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-sky-400 shrink-0" />
              <h3 className="font-display text-base font-semibold text-slate-50">
                Remote Endpoint Console · <span className="font-mono">{endpoint.hostname}</span>
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
              <span>User: <span className="font-mono text-slate-200">{endpoint.assignedUser}</span></span>
              <span aria-hidden="true">·</span>
              <span>IP: <span className="font-mono text-slate-200">{endpoint.ipAddress}</span></span>
              <span aria-hidden="true">·</span>
              <span>{endpoint.os}</span>
              <span aria-hidden="true">·</span>
              <span>{endpoint.department}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-xs">
              {hostIsolated ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
                  <ShieldAlert className="h-4 w-4" />
                  Host Network-Isolated
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  {endpoint.edrAgentStatus}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleIsolateHost}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                hostIsolated
                  ? 'border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                  : 'bg-rose-600 text-white hover:bg-rose-500'
              }`}
            >
              {hostIsolated ? 'Release Host Isolation' : 'Isolate Host from Network'}
            </button>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1">
          {(
            [
              { id: 'processes', label: 'Processes & Decoder', icon: Cpu },
              { id: 'network', label: 'Network Sockets', icon: Network },
              { id: 'persistence', label: 'Persistence & Files', icon: FolderLock },
              { id: 'terminal', label: 'Live Terminal (CLI)', icon: Terminal },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  subTab === tab.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {systemKillWarning && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 flex items-start gap-3 text-xs text-rose-200">
          <AlertOctagon className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-rose-300">Critical System Process Protection Triggered</p>
            <p className="mt-0.5">{systemKillWarning}</p>
          </div>
        </div>
      )}

      {/* TAB 1: PROCESSES */}
      {subTab === 'processes' && (
        <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          {endpoint.processes.map((proc) => {
            const isKilled = killedPids.has(proc.pid);
            const isDecoded = decodedPids.has(proc.pid);
            const isFlagged = proc.iocId ? flaggedIocs.has(proc.iocId) : false;

            return (
              <div key={proc.pid} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                      <span className="font-mono font-semibold text-slate-100">
                        {proc.name}
                      </span>
                      <span className="font-mono text-slate-400">PID {proc.pid}</span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono text-slate-400">PPID {proc.ppid}</span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono text-slate-300">{proc.user}</span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono text-slate-400">{proc.startedAt}</span>
                      {isKilled && (
                        <>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-400">Terminated</span>
                        </>
                      )}
                    </div>

                    <div className="rounded-md border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-xs text-slate-200 break-all">
                      {proc.commandLine}
                    </div>

                    <p className="text-xs text-slate-400">{proc.note}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {proc.encodedPayload && !isDecoded && (
                      <button
                        type="button"
                        onClick={() => onDecodeProcess(proc.pid)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>Decode Base64</span>
                      </button>
                    )}

                    {proc.iocId && (
                      <button
                        type="button"
                        onClick={() => onFlagIoc(proc.iocId!)}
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
                            <span>Flag IOC</span>
                          </>
                        )}
                      </button>
                    )}

                    {!isKilled && (
                      <button
                        type="button"
                        onClick={() => onKillProcess(proc)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          proc.risk === 'Malicious'
                            ? 'bg-rose-600 text-white hover:bg-rose-500'
                            : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-rose-500/50 hover:text-rose-300'
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Terminate PID</span>
                      </button>
                    )}
                  </div>
                </div>

                {isDecoded && proc.decodedPayload && (
                  <div className="rounded-lg border border-sky-500/40 bg-sky-950/20 p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-sky-400">
                      Decoded Base64 PowerShell Payload:
                    </p>
                    <p className="font-mono text-xs text-slate-100 break-all">
                      {proc.decodedPayload}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: NETWORK SOCKETS */}
      {subTab === 'network' && (
        <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          {endpoint.networkConnections.map((conn) => {
            const isFlagged = conn.iocId ? flaggedIocs.has(conn.iocId) : false;
            return (
              <div
                key={conn.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
                    <span className="font-semibold text-slate-100">{conn.protocol}</span>
                    <span className="text-slate-300">{conn.localAddr}</span>
                    <span className="text-slate-500">-&gt;</span>
                    <span
                      className={
                        conn.risk === 'Malicious'
                          ? 'font-semibold text-rose-400'
                          : conn.risk === 'Suspicious'
                          ? 'font-semibold text-amber-400'
                          : 'text-slate-200'
                      }
                    >
                      {conn.remoteIp}:{conn.remotePort}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-slate-300">
                      {conn.processName} (PID {conn.pid})
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-slate-400">{conn.state}</span>
                  </div>
                  <p className="text-xs text-slate-400">{conn.note}</p>
                </div>

                {conn.iocId && (
                  <button
                    type="button"
                    onClick={() => onFlagIoc(conn.iocId!)}
                    disabled={isFlagged}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isFlagged
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-sky-600 text-white hover:bg-sky-500'
                    }`}
                  >
                    {isFlagged ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Flagged IOC</span>
                      </>
                    ) : (
                      <>
                        <Flag className="h-3.5 w-3.5" />
                        <span>Flag Connection</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: PERSISTENCE & FILES */}
      {subTab === 'persistence' && (
        <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          {endpoint.persistenceItems.map((item) => {
            const isRemoved = removedPersistenceIds.has(item.id);
            const isFlagged = item.iocId ? flaggedIocs.has(item.iocId) : false;

            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-sky-400">{item.type}</span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span
                      className={
                        item.risk === 'Malicious'
                          ? 'font-semibold text-rose-400'
                          : item.risk === 'Suspicious'
                          ? 'font-semibold text-amber-400'
                          : 'text-emerald-400'
                      }
                    >
                      {item.risk}
                    </span>
                    {isRemoved && (
                      <>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-400">Removed / Quarantined</span>
                      </>
                    )}
                  </div>

                  <p className="font-mono text-xs text-slate-100 break-all">{item.location}</p>
                  <p className="font-mono text-xs text-slate-300 break-all">{item.value}</p>
                  <p className="text-xs text-slate-400">{item.note}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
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
                      {isFlagged ? 'Flagged' : 'Flag IOC'}
                    </button>
                  )}

                  {item.risk !== 'Benign' && !isRemoved && (
                    <button
                      type="button"
                      onClick={() => onRemovePersistence(item.id, item.iocId)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove / Quarantine</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: LIVE TERMINAL CLI */}
      {subTab === 'terminal' && (
        <div className="rounded-xl border border-slate-800 bg-[#070B14] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <span className="font-mono text-xs text-slate-300">
              EDR Live Response Shell — {endpoint.hostname} ({endpoint.ipAddress})
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {endpoint.suggestedCommands.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => onRunTerminalCommand(cmd)}
                  className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-sky-300 hover:border-sky-500 hover:bg-slate-800 transition-colors"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-[220px] max-h-[340px] overflow-y-auto space-y-3 font-mono text-xs">
            {terminalHistory.length === 0 ? (
              <p className="text-slate-500">
                Connected to {endpoint.hostname}. Type &quot;help&quot; or click a quick-run command above (e.g., ps, netstat -ano, autoruns).
              </p>
            ) : (
              terminalHistory.map((entry, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="text-sky-400">
                    edr@{endpoint.hostname}:~$ {entry.cmd}
                  </p>
                  <pre className="whitespace-pre-wrap text-slate-200 leading-relaxed">
                    {entry.output}
                  </pre>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleTerminalSubmit} className="flex items-center gap-2 pt-2 border-t border-slate-800">
            <span className="font-mono text-xs text-sky-400 shrink-0">
              edr@{endpoint.hostname}:~$
            </span>
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="Enter command (ps, netstat -ano, autoruns, help)..."
              aria-label="Live response terminal command"
              className="flex-1 bg-transparent font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
            >
              Execute
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
