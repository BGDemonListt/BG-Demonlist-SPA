import { cn, getSkillsetTagStyle } from '../../utils';

interface SkillsetTagPillProps {
  name: string;
  active?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
}

export function SkillsetTagPill({
  name,
  active = true,
  interactive = false,
  onClick,
  className,
}: SkillsetTagPillProps) {
  const style = getSkillsetTagStyle(name);

  const sharedClassName = cn(
    'inline-flex items-center justify-center rounded-lg border px-2.5 py-1 text-xs sm:text-sm font-semibold leading-5 uppercase tracking-wide whitespace-nowrap transition-all select-none',
    interactive && 'cursor-pointer hover:brightness-115 active:scale-[0.98]',
    !active && 'opacity-45 hover:opacity-80',
    className,
  );

  const inlineStyle = {
    backgroundColor: active ? style.bg : 'rgba(20, 20, 26, 0.75)',
    borderColor: style.border,
    color: '#ffffff',
  };

  if (interactive || onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        style={inlineStyle}
        className={sharedClassName}
      >
        {name}
      </button>
    );
  }

  return (
    <span style={inlineStyle} className={sharedClassName}>
      {name}
    </span>
  );
}

export default SkillsetTagPill;
