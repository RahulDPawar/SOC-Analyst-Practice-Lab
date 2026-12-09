import { useEffect, useState } from 'react';
import { AlertQueueView } from './components/AlertQueueView';
import { CareerTrackView } from './components/CareerTrackView';
import { ConceptLabView } from './components/ConceptLabView';
import { PlaybooksView } from './components/PlaybooksView';
import { AppView, TopBar } from './components/TopBar';
import { InvestigationWorkbench } from './components/workbench/InvestigationWorkbench';
import { SCENARIOS } from './data/scenarios';
import { AnalystProgress, ScenarioAttemptResult } from './types/soc';

const STORAGE_KEY = 'vanguard_cyber_labs_v2';

const DEFAULT_PROGRESS: AnalystProgress = {
  analystName: 'Security Analyst',
  totalXp: 0,
  completedScenarios: {},
  activeScenarioId: SCENARIOS[0].id,
};

function loadProgress(): AnalystProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as AnalystProgress;
    return {
      analystName: parsed.analystName || DEFAULT_PROGRESS.analystName,
      totalXp: typeof parsed.totalXp === 'number' ? parsed.totalXp : 0,
      completedScenarios: parsed.completedScenarios || {},
      activeScenarioId: parsed.activeScenarioId || SCENARIOS[0].id,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<AnalystProgress>(loadProgress);
  const [activeView, setActiveView] = useState<AppView>('queue');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress]);

  const activeScenario =
    SCENARIOS.find((s) => s.id === progress.activeScenarioId) || SCENARIOS[0];

  const nextUnsolvedScenario =
    SCENARIOS.find((s) => !progress.completedScenarios[s.id]) || activeScenario;

  const handleSelectScenario = (scenarioId: string) => {
    setProgress((prev) => ({
      ...prev,
      activeScenarioId: scenarioId,
    }));
    setActiveView('workbench');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteScenario = (result: ScenarioAttemptResult) => {
    setProgress((prev) => {
      const existing = prev.completedScenarios[result.scenarioId];
      const updatedMap = {
        ...prev.completedScenarios,
        [result.scenarioId]:
          existing && existing.totalScore > result.totalScore ? existing : result,
      };
      const totalXp = Object.values(updatedMap).reduce(
        (sum, item) => sum + item.xpEarned,
        0
      );
      return {
        ...prev,
        totalXp,
        completedScenarios: updatedMap,
      };
    });
  };

  const handleUpdateAnalystName = (name: string) => {
    setProgress((prev) => ({ ...prev, analystName: name }));
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120] text-slate-100">
      <TopBar
        activeView={activeView}
        onNavigate={(view) => setActiveView(view)}
        onPrimaryAction={() => handleSelectScenario(nextUnsolvedScenario.id)}
        primaryActionLabel={
          activeView === 'workbench' ? 'Next Unsolved Lab' : 'Launch Next Lab'
        }
      />

      <main className="flex-1">
        {activeView === 'queue' && (
          <AlertQueueView
            scenarios={SCENARIOS}
            progress={progress}
            onSelectScenario={handleSelectScenario}
            onOpenCareer={() => setActiveView('career')}
            onOpenConceptLab={() => setActiveView('concept')}
          />
        )}

        {activeView === 'workbench' && (
          <InvestigationWorkbench
            key={activeScenario.id}
            scenario={activeScenario}
            previousResult={progress.completedScenarios[activeScenario.id]}
            onCompleteScenario={handleCompleteScenario}
            onBackToQueue={() => setActiveView('queue')}
          />
        )}

        {activeView === 'concept' && (
          <ConceptLabView onLaunchLab={handleSelectScenario} />
        )}

        {activeView === 'playbooks' && (
          <PlaybooksView
            scenarios={SCENARIOS}
            onStartScenario={handleSelectScenario}
          />
        )}

        {activeView === 'career' && (
          <CareerTrackView
            scenarios={SCENARIOS}
            progress={progress}
            onUpdateAnalystName={handleUpdateAnalystName}
            onResetProgress={handleResetProgress}
            onSelectScenario={handleSelectScenario}
          />
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-5 px-6 mt-12">
        <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Vanguard Cyber Labs · Hands-On Security Operations &amp; Architecture Training</span>
          <span>Local Career Progress Saved Automatically</span>
        </div>
      </footer>
    </div>
  );
}
