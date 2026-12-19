import { Play } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import QueryError from '../../components/query-error/QueryError';
import SectionBanner from '../../components/section-banner/SectionBanner';
import Skeleton from '../../components/skeleton/Skeleton';
import SkeletonLoading from '../../components/skeleton/SkeletonLoading';
import { useFetchAllDemons } from '../../hooks/demons/useFetchAllDemons';
import RouletteActiveRound from './components/RouletteActiveRound';
import RouletteGiveUpModal from './components/RouletteGiveUpModal';
import RouletteHistoryList from './components/RouletteHistoryList';
import RouletteProgressBar from './components/RouletteProgressBar';
import RouletteRemainingList from './components/RouletteRemainingList';
import RouletteResultBanner from './components/RouletteResultBanner';
import RouletteSettingsCard from './components/RouletteSettingsCard';
import RouletteWheel from './components/RouletteWheel';
import { useRouletteGame } from './hooks/useRouletteGame';
import { getRouletteStats } from './utils/rouletteEngine';

export function Roulette() {
  const { t } = useTranslation();
  const { data: demons = [], isLoading, isError, refetch } = useFetchAllDemons();
  const {
    state,
    filteredPool,
    isSpinning,
    spinId,
    wheelStrip,
    toggleTier,
    toggleSkipAnimation,
    startNewGame,
    submitPercent,
    skipLevel,
    giveUp,
    importSaveJson,
  } = useRouletteGame(demons);

  const [giveUpModalOpen, setGiveUpModalOpen] = useState(false);
  const [showRemaining, setShowRemaining] = useState(false);

  const isFinished = state.status === 'won' || state.status === 'gave_up';
  const { completedCount, skippedCount, highestPercent } = getRouletteStats(
    state.history,
  );

  const handleStart = () => {
    setShowRemaining(false);
    startNewGame();
  };

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6">
      <SectionBanner title={t('roulette.title')} as="h1" />

      {isError ? (
        <QueryError onRetry={() => void refetch()} />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        {/* Main Gameplay Column */}
        <div className="order-2 lg:order-1 min-w-0 w-full flex flex-col gap-5">
          {!state.settings.skipAnimation &&
            (isLoading ? (
              <SkeletonLoading><Skeleton className="h-[116px] w-full rounded-2xl" /></SkeletonLoading>
            ) : (
              <RouletteWheel
                demons={filteredPool.length > 0 ? filteredPool : demons}
                wheelStrip={wheelStrip}
                isSpinning={isSpinning}
                spinId={spinId}
              />
            ))}

          <Card variant="box" className="p-5 sm:p-6 flex flex-col gap-5">
            <RouletteProgressBar
              currentRound={state.currentPercent}
              completedCount={highestPercent}
            />

            {state.status === 'idle' && (
              <div className="py-10 px-4 flex flex-col items-center text-center gap-4">
                <p className="text-sm sm:text-base text-text-gray max-w-md leading-relaxed">
                  {t('roulette.idlePrompt')}
                </p>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  disabled={filteredPool.length === 0}
                  leftIcon={<Play size={16} />}
                  onClick={handleStart}
                >
                  {t('roulette.start')}
                </Button>
              </div>
            )}

            {isSpinning && (
              <p className="py-6 text-center text-sm font-medium text-red animate-pulse">
                {t('roulette.spinning')}
              </p>
            )}

            {isFinished && (
              <RouletteResultBanner
                didWin={state.status === 'won'}
                completedCount={completedCount}
                skippedCount={skippedCount}
                highestPercent={highestPercent}
                hasRemaining={Boolean(state.activeDemon || state.queue.length > 0)}
                showRemaining={showRemaining}
                onToggleRemaining={() => setShowRemaining((prev) => !prev)}
                onNewGame={handleStart}
              />
            )}

            {!isFinished && !isSpinning && state.activeDemon && (
              <RouletteActiveRound
                key={`${state.activeDemon.id}-${state.currentPercent}`}
                demon={state.activeDemon}
                targetPercent={state.currentPercent}
                onSubmitPercent={submitPercent}
                onSkip={skipLevel}
                onGiveUp={() => setGiveUpModalOpen(true)}
              />
            )}

            {isFinished && showRemaining && (
              <RouletteRemainingList
                activeDemon={state.activeDemon}
                queue={state.queue}
                startPercent={state.currentPercent}
              />
            )}

            <RouletteHistoryList history={state.history} />
          </Card>
        </div>

        {/* Matcool-style Settings & Save Sidebar */}
        <aside className="order-1 lg:order-2 min-w-0 w-full lg:sticky lg:top-6">
          <RouletteSettingsCard
            allDemons={demons}
            poolCount={filteredPool.length}
            state={state}
            isSpinning={isSpinning}
            onToggleTier={toggleTier}
            onToggleSkipAnimation={toggleSkipAnimation}
            onStart={handleStart}
            onImport={(json) => {
              setShowRemaining(false);
              return importSaveJson(json);
            }}
          />
        </aside>
      </div>
      )}

      <RouletteGiveUpModal
        isOpen={giveUpModalOpen}
        completedCount={completedCount}
        onClose={() => setGiveUpModalOpen(false)}
        onConfirm={() => {
          giveUp();
          setGiveUpModalOpen(false);
        }}
      />
    </div>
  );
}

export default Roulette;
