import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Flag,
  Layers,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
  XCircle,
} from 'lucide-react';
import { ConfigAuditItem, Scenario } from '../../types/soc';

interface ConfigAuditPanelProps {
  scenario: Scenario;
  fixedConfigIds: Set<string>;
  flaggedIocs: Set<string>;
  onApplyFix: (itemId: string, iocId?: string) => void;
  onFlagIoc: (iocId: string) => void;
  onJumpToTool: (tool: 'intel' | 'endpoint' | 'siem') => void;
  onMistake?: (reason: string) => void;
}

export const ConfigAuditPanel: React.FC<ConfigAuditPanelProps> = ({
  scenario,
  fixedConfigIds,
  flaggedIocs,
  onApplyFix,
  onFlagIoc,
  onJumpToTool,
  onMistake,
}) => {
  // Interactive state per config item
  const [selectedChoice, setSelectedChoice] = useState<Record<string, string>>({});
  const [choiceFeedback, setChoiceFeedback] = useState<
    Record<string, { ok: boolean; text: string }>
  >({});
  const [sliderValues, setSliderValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const c of scenario.configAudits) {
      if (c.challenge?.type === 'slider') {
        init[c.id] = c.challenge.initialValue;
      }
    }
    return init;
  });
  const [simStep, setSimStep] = useState<Record<string, 'idle' | 'exploited' | 'hardened'>>({});

  const handleChoiceSelect = (item: ConfigAuditItem, optionId: string) => {
    if (item.challenge?.type !== 'choice') return;
    const chosen = item.challenge.options.find((o) => o.id === optionId);
    if (!chosen) return;

    setSelectedChoice((prev) => ({ ...prev, [item.id]: optionId }));
    setChoiceFeedback((prev) => ({
      ...prev,
      [item.id]: { ok: chosen.isCorrect, text: chosen.feedback },
    }));

    if (chosen.isCorrect) {
      onApplyFix(item.id, item.iocId);
    } else if (onMistake) {
      onMistake(chosen.feedback);
    }
  };

  const handleSliderApply = (item: ConfigAuditItem) => {
    if (item.challenge?.type !== 'slider') return;
    const val = sliderValues[item.id] ?? item.challenge.initialValue;
    const { safeMin, safeMax, tooLowFeedback, tooHighFeedback, safeFeedback } = item.challenge;

    if (val < safeMin) {
      setChoiceFeedback((prev) => ({ ...prev, [item.id]: { ok: false, text: tooLowFeedback } }));
      onMistake?.(tooLowFeedback);
      return;
    }
    if (val > safeMax) {
      setChoiceFeedback((prev) => ({ ...prev, [item.id]: { ok: false, text: tooHighFeedback } }));
      onMistake?.(tooHighFeedback);
      return;
    }
    setChoiceFeedback((prev) => ({ ...prev, [item.id]: { ok: true, text: safeFeedback } }));
    onApplyFix(item.id, item.iocId);
  };

  return (
    <div className="space-y-6">
      {/* Lab Context & Mission Briefing */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
            <Layers className="h-4 w-4" />
            <span>
              {scenario.pillar} · {scenario.domain}
            </span>
          </div>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            Source: {scenario.alertSource}
          </span>
        </div>

        <p className="text-sm text-slate-200 leading-relaxed">{scenario.labScenarioContext}</p>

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

      {/* Interactive System, Cloud, Code & Policy Challenges */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-50">
            Interactive System, Policy &amp; Defense Workbench
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Test payloads, tune thresholds, or choose the right security architecture fix to harden each layer.
          </p>
        </div>

        <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0B1120] overflow-hidden">
          {scenario.configAudits.map((item) => {
            const isFixed = fixedConfigIds.has(item.id);
            const isFlagged = item.iocId ? flaggedIocs.has(item.iocId) : false;
            const fb = choiceFeedback[item.id];
            const simState = simStep[item.id] ?? 'idle';

            return (
              <div key={item.id} className="p-4 sm:p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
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

                    <div className="rounded-md border border-slate-800 bg-[#111827] p-3 space-y-1 text-xs">
                      <p>
                        <span className="text-slate-400">Active State: </span>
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

                    {/* Direct button only when item has no mini-challenge */}
                    {item.isMisconfigured && !isFixed && !item.challenge && (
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

                {/* INTERACTIVE CHALLENGE 1: CHOICE */}
                {item.challenge?.type === 'choice' && (
                  <div className="rounded-lg border border-slate-800 bg-[#111827] p-4 space-y-3">
                    <p className="text-xs font-semibold text-slate-100">
                      Hands-On Configuration Challenge: {item.challenge.prompt}
                    </p>
                    <div className="space-y-2">
                      {item.challenge.options.map((opt) => {
                        const isPicked = selectedChoice[item.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={isFixed}
                            onClick={() => handleChoiceSelect(item, opt.id)}
                            className={`w-full text-left rounded-md border px-3.5 py-2.5 text-xs transition-colors flex items-center justify-between gap-3 ${
                              isPicked && opt.isCorrect
                                ? 'border-emerald-500/60 bg-emerald-950/30 text-emerald-200'
                                : isPicked && !opt.isCorrect
                                ? 'border-rose-500/60 bg-rose-950/30 text-rose-200'
                                : 'border-slate-800 bg-[#0B1120] text-slate-200 hover:border-sky-500/50'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {isPicked &&
                              (opt.isCorrect ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                              ) : (
                                <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                              ))}
                          </button>
                        );
                      })}
                    </div>

                    {fb && (
                      <p
                        className={`text-xs font-medium ${
                          fb.ok ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {fb.text}
                      </p>
                    )}
                  </div>
                )}

                {/* INTERACTIVE CHALLENGE 2: SLIDER */}
                {item.challenge?.type === 'slider' && (
                  <div className="rounded-lg border border-slate-800 bg-[#111827] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                        <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                        <span>{item.challenge.prompt}</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <input
                        type="range"
                        min={item.challenge.min}
                        max={item.challenge.max}
                        step={item.challenge.step}
                        disabled={isFixed}
                        value={sliderValues[item.id] ?? item.challenge.initialValue}
                        onChange={(e) =>
                          setSliderValues((prev) => ({
                            ...prev,
                            [item.id]: Number(e.target.value),
                          }))
                        }
                        aria-label={item.category}
                        className="flex-1 accent-sky-500"
                      />
                      <span className="font-mono text-sm font-semibold text-sky-400 tabular-nums shrink-0">
                        {(sliderValues[item.id] ?? item.challenge.initialValue).toLocaleString()}{' '}
                        {item.challenge.unit}
                      </span>
                      {!isFixed && (
                        <button
                          type="button"
                          onClick={() => handleSliderApply(item)}
                          className="rounded-md bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
                        >
                          Test &amp; Apply Limit
                        </button>
                      )}
                    </div>

                    {fb && (
                      <p
                        className={`text-xs font-medium ${
                          fb.ok ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {fb.text}
                      </p>
                    )}
                  </div>
                )}

                {/* INTERACTIVE CHALLENGE 3: LIVE PAYLOAD SIMULATOR */}
                {item.challenge?.type === 'simulator' && (
                  <div className="rounded-lg border border-slate-800 bg-[#111827] p-4 space-y-3">
                    <p className="text-xs font-semibold text-slate-100">{item.challenge.prompt}</p>

                    <div className="rounded-md border border-slate-800 bg-[#0B1120] p-3 space-y-1">
                      <p className="text-xs text-slate-400">{item.challenge.testPayloadLabel}</p>
                      <p className="font-mono text-xs text-amber-300 break-all">
                        {item.challenge.testPayloadValue}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setSimStep((prev) => ({ ...prev, [item.id]: 'exploited' }))
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/40 bg-rose-950/25 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-950/40 transition-colors"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>1. Test Exploit on Current State</span>
                      </button>

                      {!isFixed && (
                        <button
                          type="button"
                          onClick={() => {
                            setSimStep((prev) => ({ ...prev, [item.id]: 'hardened' }));
                            onApplyFix(item.id, item.iocId);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>2. Deploy Defense &amp; Re-Test</span>
                        </button>
                      )}
                    </div>

                    {simState === 'exploited' && !isFixed && (
                      <pre className="rounded-md border border-rose-500/40 bg-rose-950/20 p-3 font-mono text-xs text-rose-300 whitespace-pre-wrap">
                        {item.challenge.vulnerableOutput}
                      </pre>
                    )}

                    {(simState === 'hardened' || isFixed) && (
                      <div className="space-y-2">
                        <pre className="rounded-md border border-emerald-500/40 bg-emerald-950/20 p-3 font-mono text-xs text-emerald-300 whitespace-pre-wrap">
                          {item.challenge.hardenedOutput}
                        </pre>
                        <p className="text-xs text-sky-300">
                          Key Concept: {item.challenge.conceptTakeaway}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
