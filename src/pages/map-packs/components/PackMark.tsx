import { Layers3 } from 'lucide-react';

export default function PackMark({ color }: { color: string }) {
  return (
    <span
      className="grid size-11 shrink-0 place-items-center rounded-xl border"
      style={{
        color,
        backgroundColor: 'color-mix(in srgb, ' + color + ' 13%, transparent)',
        borderColor: 'color-mix(in srgb, ' + color + ' 38%, transparent)',
      }}
      aria-hidden="true"
    >
      <Layers3 size={21} />
    </span>
  );
}
