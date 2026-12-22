import { ArrowUp } from 'lucide-react';
import { useEffect, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../utils';

interface BackToTopButtonProps {
  tabsRef: RefObject<HTMLDivElement | null>;
  activeTabId: string;
}

export default function BackToTopButton({ tabsRef, activeTabId }: BackToTopButtonProps) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(tabs);
    return () => observer.disconnect();
  }, [tabsRef]);

  const handleClick = () => {
    document.getElementById(activeTabId)?.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
  };

  return (
    <button
      type="button"
      aria-label={t('demonList.backToTop')}
      inert={!isVisible}
      onClick={handleClick}
      className={cn(
        'fixed z-30 right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(1rem+env(safe-area-inset-bottom))]',
        'min-[1480px]:right-[calc((100%_-_1358px)_/_2_-_36px)]',
        'grid size-12 place-items-center rounded-full border-2 border-box-red-outline bg-box text-red shadow-lg',
        'cursor-pointer hover:border-red hover:bg-box-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red',
        'transition-[opacity,translate,background-color,border-color] duration-200 ease-out motion-reduce:transition-none motion-reduce:translate-none',
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0',
      )}
    >
      <ArrowUp size={22} aria-hidden="true" />
    </button>
  );
}
