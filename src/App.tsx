import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { AchievementToast } from '@/components/core/AchievementToast';
import { CoreMarkdownRenderer } from '@/components/core/CoreMarkdownRenderer';
import { ErrorBoundary } from '@/components/core/ErrorBoundary';
import { ModuleLoadingFallback } from '@/components/core/ModuleLoadingFallback';
import { AppShell } from '@/components/layout/AppShell';
import { useModuleNavigation } from '@/hooks/useModuleNavigation';
import { getModuleDefinition } from '@/registry/moduleRegistry';
import styles from './App.module.scss';

const DailyGauntlet = lazy(() =>
  import('@/modules/daily/DailyGauntlet').then((m) => ({ default: m.DailyGauntlet })),
);

const SmartReview = lazy(() =>
  import('@/modules/review/SmartReview').then((m) => ({ default: m.SmartReview })),
);

function AppContent() {
  const { activeModuleId, mode, setActiveModuleId, setMode, navigate } =
    useModuleNavigation('doomsday');
  const isSpecialRoute = activeModuleId === 'daily' || activeModuleId === 'review';
  const { t } = useTranslation([isSpecialRoute ? 'common' : activeModuleId, 'common']);

  const renderModule = () => {
    if (activeModuleId === 'daily') {
      return (
        <ErrorBoundary key="daily">
          <Suspense fallback={<ModuleLoadingFallback />}>
            <DailyGauntlet onOpenModule={(id, nextMode) => navigate(id, nextMode)} />
          </Suspense>
        </ErrorBoundary>
      );
    }

    if (activeModuleId === 'review') {
      return (
        <ErrorBoundary key="review">
          <Suspense fallback={<ModuleLoadingFallback />}>
            <SmartReview />
          </Suspense>
        </ErrorBoundary>
      );
    }

    if (mode === 'guide') {
      return (
        <div className={styles.guideWrapper}>
          <div className={styles.guideContainer}>
            <CoreMarkdownRenderer
              content={t('guide', {
                ns: activeModuleId,
                defaultValue: t('documentation_coming_soon', { ns: 'common' }),
              })}
            />
          </div>
        </div>
      );
    }

    const definition = getModuleDefinition(activeModuleId);
    if (!definition) {
      return (
        <div className={styles.emptyState}>
          <h3>
            {t('awaiting_implementation', {
              ns: 'common',
              defaultValue: 'Module not found',
            })}
          </h3>
        </div>
      );
    }

    const Component = mode === 'practice' ? definition.practice : definition.tool;

    return (
      <ErrorBoundary key={activeModuleId}>
        <Suspense fallback={<ModuleLoadingFallback />}>
          <Component />
        </Suspense>
      </ErrorBoundary>
    );
  };

  return (
    <>
      <AchievementToast />
      <AppShell
        activeModule={activeModuleId}
        mode={mode}
        onModuleChange={setActiveModuleId}
        onModeChange={setMode}
        onNavigate={navigate}
      >
        {renderModule()}
      </AppShell>
    </>
  );
}

function App() {
  return <AppContent />;
}

export default App;
