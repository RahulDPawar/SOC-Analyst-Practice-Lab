import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { SOC_PLAYBOOK_GUIDES } from '../data/career';
import { LabPillar, Scenario } from '../types/soc';

interface PlaybooksViewProps {
  scenarios: Scenario[];
  onStartScenario: (scenarioId: string) => void;
}

export const PlaybooksView: React.FC<PlaybooksViewProps> = ({
  scenarios,
  onStartScenario,
}) => {
  const [pillarFilter, setPillarFilter] = useState<'all' | LabPillar>('all');

  const filtered = SOC_PLAYBOOK_GUIDES.filter(
    (pb) => pillarFilter === 'all' || pb.pillar === pillarFilter
  );

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
            <BookOpen className="h-4 w-4" />
            <span>Cybersecurity Standard Operating Procedures</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
            Security Operations &amp; Architecture Runbooks
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Reference field-tested workflows across Core Domains, Common Threats &amp; Attacks, and
            Defense, Governance &amp; Trends.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#111827] p-1 self-start">
          {(
            [
              { key: 'all', label: 'All Pillars' },
              { key: 'Core Domains', label: 'Core Domains' },
              { key: 'Common Threats & Attacks', label: 'Common Threats' },
              { key: 'Defense, Governance & Trends', label: 'Defense & Trends' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setPillarFilter(tab.key)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                pillarFilter === tab.key
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {filtered.map((pb) => {
          const matchingScenario = scenarios.find((s) => s.pillar === pb.pillar) || scenarios[0];

          return (
            <article
              key={pb.id}
              className="rounded-xl border border-slate-800 bg-[#111827] p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-sky-400">{pb.pillar}</p>
                  <h2 className="font-display text-lg font-semibold text-slate-50">
                    {pb.title}
                  </h2>
                  <p className="text-xs text-slate-400">{pb.whenToUse}</p>
                </div>

                <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0B1120]">
                  {pb.steps.map((step, idx) => (
                    <div key={idx} className="p-4 space-y-1.5">
                      <h3 className="text-xs font-semibold text-slate-100">{step.heading}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{step.detail}</p>
                      <p className="font-mono text-xs text-sky-400">{step.commandsOrChecks}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
                <span className="text-xs text-slate-400 truncate">
                  Practice Lab: {matchingScenario.incidentCode}
                </span>
                <button
                  type="button"
                  onClick={() => onStartScenario(matchingScenario.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Start Lab</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
