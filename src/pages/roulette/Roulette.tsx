import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import SectionBanner from '../../components/section-banner/SectionBanner';
import Skeleton from '../../components/skeleton/Skeleton';
import { useFetchAllDemons } from '../../hooks/demons/useFetchAllDemons';
import RouletteActiveRound from './components/RouletteActiveRound';
import RouletteGiveUpModal from './components/RouletteGiveUpModal';
import RouletteHistoryList from './components/RouletteHistoryList';
import RouletteProgressBar from './components/RouletteProgressBar';
import RouletteResultBanner from './components/RouletteResultBanner';
import RouletteSaveModal from './components/RouletteSaveModal';
import RouletteWheel from './components/RouletteWheel';
import { useRouletteGame } from './hooks/useRouletteGame';

export function Roulette() {
  const { t } = useTranslation();
  const { data: demons = [], isLoading } = useFetchAllDemons();
  const {
    state,
    isSpinning,
    spinId,
    wheelStrip,
    canSpin,
    spin,
    markCompleted,
    giveUp,
    resetGame,
    importSaveJson,
  } = useRouletteGame(demons);

  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [giveUpModalOpen, setGiveUpModalOpen] = useState(false);

  const isFinished = state.status === 'won' || state.status === 'gave_up';
  const currentRoundDisplay =
    state.completedRounds.length + (state.activeDemon ? 1 : 0);

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6">
      <SectionBanner
        title={t('roulette.title')}
        as="h1"
        align="left"
        action={
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSaveModalOpen(true)}
            >
              {t('roulette.saveGame')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                isFinished ? resetGame() : setGiveUpModalOpen(true)
              }
            >
              {isFinished ? t('roulette.newGame') : t('roulette.giveUp')}
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <Skeleton className="h-[190px] w-full rounded-2xl" />
      ) : (
        <RouletteWheel
          demons={demons}
          wheelStrip={wheelStrip}
          isSpinning={isSpinning}
          spinId={spinId}
          canSpin={canSpin}
          onSpin={spin}
        />
      )}

      <Card variant="box" className="p-5 sm:p-7 flex flex-col gap-6">
        <RouletteProgressBar
          currentRound={Math.max(1, currentRoundDisplay)}
          completedCount={state.completedRounds.length}
        />

        {isFinished && (
          <RouletteResultBanner
            didWin={state.status === 'won'}
            completedCount={state.completedRounds.length}
            highestPercent={state.completedRounds[0]?.achievedPercent ?? 0}
            onNewGame={resetGame}
          />
        )}

        {!isFinished && state.activeDemon && (
          <RouletteActiveRound
            key={`${state.activeDemon.id}-${state.currentPercent}`}
            demon={state.activeDemon}
            targetPercent={state.currentPercent}
            onComplete={markCompleted}
          />
        )}

        {!isFinished && !state.activeDemon && state.completedRounds.length === 0 && (
          <p className="py-8 text-center text-sm text-text-gray">
            {t('roulette.idlePrompt')}
          </p>
        )}

        <RouletteHistoryList completedRounds={state.completedRounds} />
      </Card>

      <RouletteSaveModal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        state={state}
        onImport={importSaveJson}
      />

      <RouletteGiveUpModal
        isOpen={giveUpModalOpen}
        completedCount={state.completedRounds.length}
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
