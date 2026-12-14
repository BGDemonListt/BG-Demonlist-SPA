import { ChevronDown, Search, Users } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import Spinner from '../../../components/spinner/Spinner';
import { useClickOutside } from '../../../hooks/browser/useClickOutside';
import type { IPlayerSummary } from '../../../types';
import { cn, formatPoints } from '../../../utils';

interface PlayerPickerDropdownProps {
  players: IPlayerSummary[];
  isLoading: boolean;
  selectedPlayerId: string | null;
  selectedPlayerName: string | null;
  onSelectPlayer: (playerId: string) => void;
}

export function PlayerPickerDropdown({
  players,
  isLoading,
  selectedPlayerId,
  selectedPlayerName,
  onSelectPlayer,
}: PlayerPickerDropdownProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => setIsOpen(false), { enabled: isOpen });

  const filteredPlayers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return players;
    return players.filter((p) => p.name.toLowerCase().includes(q));
  }, [players, query]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'h-10 px-4 rounded-full border text-xs font-semibold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap min-w-[210px]',
          isOpen || selectedPlayerId
            ? 'bg-box-red border-red/70 text-white'
            : 'bg-content-box border-box-outline text-white hover:border-red/70',
        )}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Users size={14} className="text-red shrink-0" />
          <span className="truncate">
            {selectedPlayerName ??
              t('calculator.profileBar.loadPlayerPlaceholder')}
          </span>
        </span>
        <ChevronDown
          size={14}
          className={cn(
            'text-text-gray shrink-0 transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={t('calculator.profileBar.loadPlayerPlaceholder')}
          className="absolute right-0 mt-2 w-72 sm:w-80 rounded-xl bg-box border-2 border-box-outline shadow-2xl overflow-hidden z-40"
        >
          <div className="p-2.5 border-b border-box-outline">
            <div className="relative flex items-center">
              <Search
                size={14}
                className="absolute left-3 text-text-gray pointer-events-none"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(
                  'calculator.profileBar.searchPlayerPlaceholder',
                )}
                autoFocus
                className="w-full h-9 rounded-lg bg-content-box border border-box-outline pl-8 pr-3 text-xs text-white placeholder:text-text-gray focus:outline-none focus:border-red transition-colors"
              />
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto py-1.5">
            {isLoading ? (
              <div className="py-6 flex justify-center">
                <Spinner size="sm" />
              </div>
            ) : filteredPlayers.length === 0 ? (
              <p className="px-4 py-5 text-xs text-text-gray text-center">
                {t('calculator.profileBar.noPlayersFound')}
              </p>
            ) : (
              filteredPlayers.map((player) => {
                const isSelected = selectedPlayerId === player.id;
                return (
                  <button
                    key={player.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelectPlayer(player.id);
                      setIsOpen(false);
                      setQuery('');
                    }}
                    className={cn(
                      'w-full px-3.5 py-2 text-xs font-medium flex items-center justify-between gap-2.5 transition-colors cursor-pointer text-left',
                      isSelected
                        ? 'bg-box-red text-red'
                        : 'text-white hover:bg-highlight-box',
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-red font-semibold w-7 shrink-0 tabular-nums">
                        {player.position !== null ? `#${player.position}` : '—'}
                      </span>
                      <RegionFlag region={player.region} size="sm" />
                      <span className="truncate">{player.name}</span>
                    </div>
                    <span className="text-text-gray shrink-0 tabular-nums">
                      {formatPoints(player.points)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PlayerPickerDropdown;
