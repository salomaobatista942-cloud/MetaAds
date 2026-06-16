import { ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

export function SectionCard({ title, subtitle, children, className }: SectionCardProps) {
  return (
    <section
      className={`bg-noise-card rounded-xl2 border border-base-700 p-5 sm:p-6 shadow-card ${className ?? ''}`}
    >
      <div className="mb-5">
        <h2 className="font-display text-lg text-ink-100">{title}</h2>
        {subtitle && <p className="text-xs text-ink-500 mt-1">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
