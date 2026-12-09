import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  FileSearch,
  Flame,
  HelpCircle,
  Layers,
  ListChecks,
  Monitor,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  EndpointProcess,
  InvestigationStep,
  Scenario,
  ScenarioAttemptResult,
} from '../../types/soc';
import { AttackChainVisualizer } from './AttackChainVisualizer';
import { ConfigAuditPanel } from './ConfigAuditPanel';
import { EndpointComputerPanel } from './EndpointComputerPanel';
import { SiemLogsPanel } from './SiemLogsPanel';
import { ThreatIntelPanel } from './ThreatIntelPanel';
import { VerdictPanel } from './VerdictPanel';

export type WorkbenchToolTab = 'config' | 'intel' | 'endpoint' | 'siem' | 'verdict';

interface InvestigationWorkbenchProps {
  scenario: Scenario;
  previousResult?: ScenarioAttemptResult;
  onCompleteScenario: (result: ScenarioAttemptResult) => void;
  onBackToQueue: () => void;
}

export const InvestigationWorkbench: React.FC<InvestigationWorkbenchProps> = ({
  scenario,
  previousResult,
  onCompleteScenario,
  onBackToQueue,
}) => {
  const [activeTab, setActiveTab] = useState<WorkbenchToolTab>('config');
  const [intelPrefill, setIntelPrefill] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [fixedConfigIds, setFixedConfigIds] = useState<Set<string>>(() => new Set());
  const [flaggedIocs, setFlaggedIocs] = useState<Set<string>>(() => new Set());
  const [lookedUpIndicators, setLookedUpIndicators] = useState<Set<string>>(() => new Set());
  const [decodedPids, setDecodedPids] = useState<Set<number>>(() => new Set());
  const [killedPids, setKilledPids] = useState<Set<number>>(() => new Set());
  const [removedPersistenceIds, setRemovedPersistenceIds] = useState<Set<string>>(() => new Set());
  const [hostIsolated, setHostIsolated] = useState(false);
  const [terminalHistory, setTerminalHistory] = useState<{ cmd: string; output: string }[]>([]);
  const [attemptedSystemKill, setAttemptedSystemKill] = useState(false);
  const [systemKillWarning, setSystemKillWarning] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState<Set<string>>(() => new Set());
  const [attemptResult, setAttemptResult] = useState<ScenarioAttemptResult | null>(null);
  const [precisionStreak, setPrecisionStreak] = useState(0);
  const [replayCount, setReplayCount] = useState(0);
  const [actionToast, setActionToast] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setActiveTab('config');
    setIntelPrefill('');
    setElapsedSeconds(0);
    setFixedConfigIds(new Set());
    setFlaggedIocs(new Set());
    setLookedUpIndicators(new Set());
    setDecodedPids(new Set());
    setKilledPids(new Set());
    setRemovedPersistenceIds(new Set());
    setHostIsolated(false);
    setTerminalHistory([]);
    setAttemptedSystemKill(false);
    setSystemKillWarning(null);
    setRevealedHints(new Set());
    setAttemptResult(null);
    setPrecisionStreak(0);
    setReplayCount(0);
    setActionToast(null);
  }, [scenario.id]);

  useEffect(() => {
    if (attemptResult) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [attemptResult]);

  const recordHit = (text: string) => {
    setPrecisionStreak((prev) => prev + 1);
    setActionToast({ ok: true, text });
  };

  const recordMiss = (reason: string) => {
    setPrecisionStreak(0);
    setActionToast({ ok: false, text: reason });
  };

  const switchTool = (tab: WorkbenchToolTab, prefill?: string) => {
    if (prefill !== undefined) setIntelPrefill(prefill);
    setActiveTab(tab);
  };

  const handleFlagIoc = (iocId: string) => {
    if (!flaggedIocs.has(iocId)) {
      const iocLabel = scenario.expectedIocs.find((i) => i.id === iocId)?.label;
      recordHit(iocLabel ? `Evidence logged: ${iocLabel}` : 'Evidence logged to case file.');
    }
    setFlaggedIocs((prev) => new Set(prev).add(iocId));
  };

  const handleApplyConfigFix = (itemId: string, iocId?: string) => {
    if (!fixedConfigIds.has(itemId)) {
      const cfg = scenario.configAudits.find((c) => c.id === itemId);
      recordHit(cfg ? `Control hardened: ${cfg.target}` : 'Configuration control hardened.');
    }
    setFixedConfigIds((prev) => new Set(prev).add(itemId));
    if (iocId) {
      setFlaggedIocs((prev) => new Set(prev).add(iocId));
    }
  };

  const handleLookupIndicator = (indicator: string) => {
    if (!lookedUpIndicators.has(indicator)) {
      recordHit(`Threat intel verified for ${indicator}.`);
    }
    setLookedUpIndicators((prev) => new Set(prev).add(indicator));
    const rec = scenario.threatIntel.find((r) => r.indicator === indicator);
    if (rec?.iocId) {
      setFlaggedIocs((prev) => new Set(prev).add(rec.iocId!));
    }
  };

  const handleDecodeProcess = (pid: number) => {
    if (!decodedPids.has(pid)) {
      recordHit(`Decoded obfuscated payload for PID ${pid}.`);
    }
    setDecodedPids((prev) => new Set(prev).add(pid));
    const proc = scenario.endpoint.processes.find((p) => p.pid === pid);
    if (proc?.iocId) {
      setFlaggedIocs((prev) => new Set(prev).add(proc.iocId!));
    }
  };

  const handleKillProcess = (proc: EndpointProcess) => {
    if (proc.risk === 'SystemCritical') {
      setAttemptedSystemKill(true);
      const msg = `Blocked termination of ${proc.name} (PID ${proc.pid}): killing core system/safety daemons causes immediate service or safety failure.`;
      setSystemKillWarning(msg);
      recordMiss(msg);
      return;
    }
    setSystemKillWarning(null);
    if (!killedPids.has(proc.pid)) {
      if (proc.risk === 'Malicious') {
        recordHit(`Terminated malicious process ${proc.name} (PID ${proc.pid}).`);
      } else {
        recordMiss(`Terminated benign process ${proc.name} (PID ${proc.pid}) unnecessarily.`);
      }
    }
    setKilledPids((prev) => new Set(prev).add(proc.pid));
    if (proc.iocId) {
      setFlaggedIocs((prev) => new Set(prev).add(proc.iocId!));
    }
  };

  const handleRemovePersistence = (id: string, iocId?: string) => {
    if (!removedPersistenceIds.has(id)) {
      const item = scenario.endpoint.persistenceItems.find((p) => p.id === id);
      if (item?.risk === 'Benign') {
        recordMiss(
          `Removed legitimate item (${item.type}: ${item.location}). Review persistence risk carefully.`
        );
      } else {
        recordHit(
          item ? `Eradicated persistence: ${item.type} (${item.location})` : 'Removed persistence artifact.'
        );
      }
    }
    setRemovedPersistenceIds((prev) => new Set(prev).add(id));
    if (iocId) {
      setFlaggedIocs((prev) => new Set(prev).add(iocId));
    }
  };

  const handleToggleIsolateHost = () => {
    const next = !hostIsolated;
    setHostIsolated(next);
    if (next) {
      if (scenario.endpoint.shouldIsolate) {
        recordHit(`Network-isolated compromised host ${scenario.endpoint.hostname}.`);
      } else {
        recordMiss(scenario.endpoint.isolationRationale);
      }
    } else if (!scenario.endpoint.shouldIsolate) {
      recordHit(`Restored ${scenario.endpoint.hostname} online.`);
    }
  };

  const handleRunTerminalCommand = (rawCmd: string) => {
    const clean = rawCmd.trim().toLowerCase();
    if (clean === 'clear') {
      setTerminalHistory([]);
      return;
    }
    const responses = scenario.endpoint.terminalResponses;
    const matchedKey = Object.keys(responses).find((k) => k.toLowerCase() === clean);
    const output = matchedKey
      ? responses[matchedKey]
      : `Command "${rawCmd}" not recognized in restricted EDR shell. Type "help" for available commands.`;

    setTerminalHistory((prev) => [...prev, { cmd: rawCmd, output }]);
  };

  const isStepComplete = (step: InvestigationStep): boolean => {
    const cond = step.completionCondition;
    switch (cond.type) {
      case 'apply_fix':
        return fixedConfigIds.has(cond.itemId);
      case 'flag_ioc':
        return flaggedIocs.has(cond.iocId);
      case 'lookup_intel':
        return lookedUpIndicators.has(cond.indicator);
      case 'decode_process':
        return decodedPids.has(cond.pid);
      case 'kill_process':
        return killedPids.has(cond.pid);
      case 'remove_persistence':
        return removedPersistenceIds.has(cond.itemId);
      case 'isolate_host':
        return hostIsolated;
      case 'run_terminal':
        return terminalHistory.length > 0;
      case 'submit_verdict':
        return attemptResult !== null;
    }
  };

  const completedStepsCount = useMemo(
    () => scenario.playbookSteps.filter((s) => isStepComplete(s)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      scenario.playbookSteps,
      fixedConfigIds,
      flaggedIocs,
      lookedUpIndicators,
      decodedPids,
      killedPids,
      removedPersistenceIds,
      hostIsolated,
      terminalHistory,
      attemptResult,
    ]
  );

  const handleVerdictSubmit = ({
    classificationId,
    mitreId,
    containmentIds,
  }: {
    classificationId: string;
    mitreId: string;
    containmentIds: string[];
  }) => {
    const mistakes: string[] = [];
    const highlights: string[] = [];

    // 1. Evidence & IOC Discovery (max 30)
    const totalExpected = scenario.expectedIocs.length;
    const matchedExpected = scenario.expectedIocs.filter((e) => flaggedIocs.has(e.id)).length;
    const evidenceScore =
      totalExpected > 0 ? Math.round((matchedExpected / totalExpected) * 30) : 30;
    if (matchedExpected === totalExpected) {
      highlights.push(`Identified and flagged all ${totalExpected} key lab findings & IOCs.`);
    } else {
      mistakes.push(
        `Flagged ${matchedExpected} of ${totalExpected} key findings—check System Config, Threat Intel, and SIEM logs.`
      );
    }

    // 2. Hands-On Remediation & Host Actions (max 30)
    let endpointScore = 0;

    // 2a. Config Fixes (10 pts)
    const misconfigs = scenario.configAudits.filter((c) => c.isMisconfigured);
    if (misconfigs.length === 0) {
      endpointScore += 10;
    } else {
      const fixedCount = misconfigs.filter((c) => fixedConfigIds.has(c.id)).length;
      endpointScore += Math.round((fixedCount / misconfigs.length) * 10);
      if (fixedCount === misconfigs.length) {
        highlights.push('Remediated all system, cloud, policy, or cryptographic misconfigurations.');
      } else {
        mistakes.push(`Applied fixes to ${fixedCount} of ${misconfigs.length} misconfigurations.`);
      }
    }

    // 2b. Host Isolation Judgment (6 pts)
    if (scenario.endpoint.shouldIsolate) {
      if (hostIsolated) {
        endpointScore += 6;
        highlights.push(`Correctly isolated compromised host ${scenario.endpoint.hostname}.`);
      } else {
        mistakes.push(`Missed network isolation on compromised host ${scenario.endpoint.hostname}.`);
      }
    } else {
      if (!hostIsolated) {
        endpointScore += 6;
        highlights.push(
          `Correctly kept ${scenario.endpoint.hostname} online, avoiding unnecessary service disruption.`
        );
      } else {
        mistakes.push(scenario.endpoint.isolationRationale);
      }
    }

    // 2c. Process Termination (7 pts)
    const maliciousProcs = scenario.endpoint.processes.filter((p) => p.risk === 'Malicious');
    if (maliciousProcs.length === 0) {
      const killedBenign = Array.from(killedPids).length > 0;
      if (!killedBenign) {
        endpointScore += 7;
      } else {
        endpointScore += 2;
        mistakes.push('Terminated healthy processes unnecessarily.');
      }
    } else {
      const killedMalicious = maliciousProcs.filter((p) => killedPids.has(p.pid)).length;
      endpointScore += Math.round((killedMalicious / maliciousProcs.length) * 7);
      if (killedMalicious === maliciousProcs.length) {
        highlights.push('Terminated all malicious host processes.');
      } else {
        mistakes.push('Some malicious processes remained active on the host.');
      }
    }

    // 2d. Persistence / Artifact Removal (7 pts)
    const badPersistence = scenario.endpoint.persistenceItems.filter((p) => p.risk !== 'Benign');
    if (badPersistence.length === 0) {
      endpointScore += 7;
    } else {
      const removedBad = badPersistence.filter((p) => removedPersistenceIds.has(p.id)).length;
      endpointScore += Math.round((removedBad / badPersistence.length) * 7);
      if (removedBad === badPersistence.length) {
        highlights.push('Removed all malicious persistence / unauthorized grants.');
      } else {
        mistakes.push('Some persistence artifacts or unauthorized grants remained.');
      }
    }

    if (attemptedSystemKill) {
      endpointScore = Math.max(0, endpointScore - 10);
      mistakes.push('Attempted to terminate a critical system or safety daemon.');
    }

    // 3. Verdict & Containment Plan (max 30)
    let verdictScore = 0;
    const chosenClass = scenario.classificationOptions.find((c) => c.id === classificationId);
    if (chosenClass?.correct) {
      verdictScore += 10;
      highlights.push(`Accurate root-cause verdict: ${chosenClass.label}.`);
    } else {
      mistakes.push('Classification did not match lab telemetry.');
    }

    const chosenMitre = scenario.mitreOptions.find((m) => m.id === mitreId);
    if (chosenMitre?.correct) {
      verdictScore += 5;
    } else {
      mistakes.push('Framework / MITRE mapping was inaccurate.');
    }

    const correctContainments = scenario.containmentOptions.filter((o) => o.correct);
    const chosenSet = new Set(containmentIds);
    let containmentPts = 0;
    const perRight = correctContainments.length > 0 ? 15 / correctContainments.length : 15;

    for (const opt of scenario.containmentOptions) {
      if (opt.correct && chosenSet.has(opt.id)) {
        containmentPts += perRight;
      } else if (opt.correct && !chosenSet.has(opt.id)) {
        mistakes.push(`Missed remediation action: ${opt.label}`);
      } else if (!opt.correct && chosenSet.has(opt.id)) {
        containmentPts -= 6;
        mistakes.push(`Harmful/wrong action selected: ${opt.feedback}`);
      }
    }
    verdictScore += Math.max(0, Math.round(containmentPts));

    // 4. Methodology & Efficiency (max 10)
    const preSubmitSteps = scenario.playbookSteps.filter(
      (s) => s.completionCondition.type !== 'submit_verdict'
    );
    const donePreSubmit = preSubmitSteps.filter((s) => isStepComplete(s)).length;
    const stepRatio = preSubmitSteps.length > 0 ? donePreSubmit / preSubmitSteps.length : 1;
    const stepPts = Math.round(stepRatio * 6);
    const hintBonus = Math.max(0, 4 - revealedHints.size * 2);
    const efficiencyScore = Math.min(10, stepPts + hintBonus);

    const totalScore = Math.min(
      100,
      Math.max(0, evidenceScore + endpointScore + verdictScore + efficiencyScore)
    );
    const grade: 'S' | 'A' | 'B' | 'C' =
      totalScore >= 92 ? 'S' : totalScore >= 80 ? 'A' : totalScore >= 65 ? 'B' : 'C';
    const xpEarned = Math.round(scenario.maxXp * (totalScore / 100));

    const result: ScenarioAttemptResult = {
      scenarioId: scenario.id,
      completedAt: new Date().toISOString(),
      totalScore,
      grade,
      xpEarned,
      breakdown: {
        evidenceScore,
        endpointScore,
        verdictScore,
        efficiencyScore,
      },
      hintsUsed: revealedHints.size,
      elapsedSeconds,
      mistakes,
      correctHighlights: highlights,
    };

    setAttemptResult(result);
    onCompleteScenario(result);
  };

  const handleReplay = () => {
    setActiveTab('config');
    setElapsedSeconds(0);
    setFixedConfigIds(new Set());
    setFlaggedIocs(new Set());
    setLookedUpIndicators(new Set());
    setDecodedPids(new Set());
    setKilledPids(new Set());
    setRemovedPersistenceIds(new Set());
    setHostIsolated(false);
    setTerminalHistory([]);
    setAttemptedSystemKill(false);
    setSystemKillWarning(null);
    setRevealedHints(new Set());
    setAttemptResult(null);
    setPrecisionStreak(0);
    setActionToast(null);
    setReplayCount((prev) => prev + 1);
  };

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const toolTabs: {
    id: WorkbenchToolTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'config', label: 'System & Config Audit', icon: Layers },
    { id: 'intel', label: 'Threat Intel', icon: Search },
    { id: 'endpoint', label: `Host Console (${scenario.endpoint.hostname})`, icon: Monitor },
    { id: 'siem', label: 'Telemetry & SIEM Logs', icon: FileSearch },
    { id: 'verdict', label: 'Verify & Submit', icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6 space-y-6">
      {/* Contextual Lab Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
            <button
              type="button"
              onClick={onBackToQueue}
              className="inline-flex items-center gap-1 font-medium text-sky-400 hover:text-sky-300 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Hands-On Labs</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-mono font-semibold text-slate-200">{scenario.incidentCode}</span>
            <span aria-hidden="true">·</span>
            <span>{scenario.pillar}</span>
            <span aria-hidden="true">·</span>
            <span>{scenario.domain}</span>
            {previousResult && !attemptResult && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400">
                  Best Score: {previousResult.totalScore}/100 ({previousResult.grade})
                </span>
              </>
            )}
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-50">
            {scenario.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-5 shrink-0 tabular-nums">
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <Flame
              className={`h-4 w-4 ${precisionStreak > 0 ? 'text-amber-400' : 'text-slate-500'}`}
            />
            <span>Precision Streak:</span>
            <span
              className={`font-mono font-semibold ${
                precisionStreak > 0 ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              {precisionStreak}x
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>Elapsed:</span>
            <span className="font-mono font-semibold text-slate-100">
              {formatDuration(elapsedSeconds)}
            </span>
          </div>
          <div className="text-xs text-slate-300">
            Findings Flagged:{' '}
            <span className="font-mono font-semibold text-sky-400">
              {scenario.expectedIocs.filter((e) => flaggedIocs.has(e.id)).length} /{' '}
              {scenario.expectedIocs.length}
            </span>
          </div>
        </div>
      </div>

      {/* Live Action Feedback Toast */}
      {actionToast && (
        <div
          className={`rounded-lg border px-4 py-2.5 flex items-center justify-between gap-3 text-xs ${
            actionToast.ok
              ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-200'
              : 'border-rose-500/35 bg-rose-950/20 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionToast.ok ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
            )}
            <span>{actionToast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionToast(null)}
            aria-label="Dismiss feedback"
            className="text-slate-400 hover:text-slate-200 shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Live Kill-Chain Defense Status */}
      <AttackChainVisualizer
        scenario={scenario}
        fixedConfigIds={fixedConfigIds}
        hostIsolated={hostIsolated}
        killedPids={killedPids}
        removedPersistenceIds={removedPersistenceIds}
      />

      {/* Main Two-Zone Workbench Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Interactive Lab Tools */}
        <div className="xl:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#111827] p-1.5">
            {toolTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTool(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-slate-50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'config' && (
            <ConfigAuditPanel
              key={`config-${replayCount}`}
              scenario={scenario}
              fixedConfigIds={fixedConfigIds}
              flaggedIocs={flaggedIocs}
              onApplyFix={handleApplyConfigFix}
              onFlagIoc={handleFlagIoc}
              onJumpToTool={(tool) => switchTool(tool)}
              onMistake={recordMiss}
            />
          )}

          {activeTab === 'intel' && (
            <ThreatIntelPanel
              scenario={scenario}
              initialQuery={intelPrefill}
              lookedUpIndicators={lookedUpIndicators}
              flaggedIocs={flaggedIocs}
              onLookupIndicator={handleLookupIndicator}
              onFlagIoc={handleFlagIoc}
            />
          )}

          {activeTab === 'endpoint' && (
            <EndpointComputerPanel
              scenario={scenario}
              hostIsolated={hostIsolated}
              onToggleIsolateHost={handleToggleIsolateHost}
              decodedPids={decodedPids}
              onDecodeProcess={handleDecodeProcess}
              killedPids={killedPids}
              onKillProcess={handleKillProcess}
              removedPersistenceIds={removedPersistenceIds}
              onRemovePersistence={handleRemovePersistence}
              flaggedIocs={flaggedIocs}
              onFlagIoc={handleFlagIoc}
              terminalHistory={terminalHistory}
              onRunTerminalCommand={handleRunTerminalCommand}
              systemKillWarning={systemKillWarning}
            />
          )}

          {activeTab === 'siem' && (
            <SiemLogsPanel
              scenario={scenario}
              flaggedIocs={flaggedIocs}
              onFlagIoc={handleFlagIoc}
            />
          )}

          {activeTab === 'verdict' && (
            <VerdictPanel
              scenario={scenario}
              result={attemptResult}
              onSubmitVerdict={handleVerdictSubmit}
              onReplayCase={handleReplay}
              onBackToQueue={onBackToQueue}
            />
          )}
        </div>

        {/* Right Zone: Guided Lab Steps + Collected Findings */}
        <aside className="xl:col-span-4 space-y-5">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-sky-400" />
                <h2 className="font-display text-sm font-semibold text-slate-50">
                  Guided Lab Steps
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {completedStepsCount} / {scenario.playbookSteps.length}
              </span>
            </div>

            <div className="space-y-3">
              {scenario.playbookSteps.map((step) => {
                const done = isStepComplete(step);
                const hintOpen = revealedHints.has(step.id);

                return (
                  <div
                    key={step.id}
                    className={`rounded-lg border p-3.5 space-y-2 transition-colors ${
                      done
                        ? 'border-emerald-500/30 bg-emerald-950/10'
                        : 'border-slate-800 bg-[#0B1120]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p
                            className={`text-xs font-semibold ${
                              done ? 'text-emerald-300' : 'text-slate-100'
                            }`}
                          >
                            {step.order}. {step.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                            {step.objective}
                          </p>
                        </div>
                      </div>
                    </div>

                    {!done && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pl-6 pt-1">
                        <button
                          type="button"
                          onClick={() => switchTool(step.recommendedTool)}
                          className="text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors"
                        >
                          Open Tool -&gt;
                        </button>

                        {!hintOpen ? (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedHints((prev) => new Set(prev).add(step.id))
                            }
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                            <span>Hint (-2 pts)</span>
                          </button>
                        ) : null}
                      </div>
                    )}

                    {hintOpen && (
                      <p className="ml-6 rounded border border-slate-800 bg-slate-900/70 p-2.5 text-xs text-amber-300">
                        {step.hint}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-slate-50">
              Lab Evidence Checklist
            </h3>
            <p className="text-xs text-slate-400">
              Flag misconfigurations, threat intel, host artifacts, and logs to record them here.
            </p>
            <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0B1120]">
              {scenario.expectedIocs.map((ioc) => {
                const found = flaggedIocs.has(ioc.id);
                return (
                  <div key={ioc.id} className="p-3 flex items-start gap-2.5">
                    {found ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-medium ${
                          found ? 'text-slate-100' : 'text-slate-400'
                        }`}
                      >
                        {found ? ioc.label : 'Undiscovered Finding'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {found ? ioc.description : 'Inspect lab tools and flag evidence'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
