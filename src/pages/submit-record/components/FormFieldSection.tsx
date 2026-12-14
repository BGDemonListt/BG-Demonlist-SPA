import type { ReactNode } from 'react';

interface FormFieldSectionProps {
  title: string;
  helpText: string;
  children: ReactNode;
}

export function FormFieldSection({
  title,
  helpText,
  children,
}: FormFieldSectionProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="text-center flex flex-col gap-1.5">
        <h2 className="text-lg sm:text-xl font-semibold text-white">{title}</h2>
        <p className="text-xs sm:text-sm text-text-gray max-w-2xl mx-auto leading-relaxed">
          {helpText}
        </p>
      </div>
      {children}
    </div>
  );
}

export default FormFieldSection;
