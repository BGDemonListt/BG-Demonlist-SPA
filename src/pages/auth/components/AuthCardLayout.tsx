import type { ReactNode } from 'react';
import bgdlLogo from '../../../assets/bgdl-logo.png';
import Card from '../../../components/card/Card';
import SectionBanner from '../../../components/section-banner/SectionBanner';

interface AuthCardLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCardLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthCardLayoutProps) {
  return (
    <section className="bgdl-container py-10 sm:py-16 flex flex-col items-center justify-center min-h-[72vh]">
      <div className="w-full max-w-lg flex flex-col gap-5">
        <div className="flex flex-col items-center gap-3">
          <img
            src={bgdlLogo}
            alt="BGDL"
            className="w-14 h-14 object-contain select-none"
          />
          <SectionBanner title={title} />
        </div>

        <Card variant="box" className="p-6 sm:p-8 flex flex-col gap-6">
          {subtitle && (
            <p className="text-sm text-text-gray text-center leading-5">
              {subtitle}
            </p>
          )}
          {children}
        </Card>

        {footer && (
          <div className="text-center text-sm text-text-gray">{footer}</div>
        )}
      </div>
    </section>
  );
}

export default AuthCardLayout;
