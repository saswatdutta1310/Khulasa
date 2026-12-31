import type { ReactNode } from 'react';
import { Container } from '@/layouts/container';

export interface PageHeroProps {
  eyebrow: string;
  title: string;
  meta?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}

export function PageHero({
  eyebrow,
  title,
  meta,
  aside,
  children,
}: PageHeroProps) {
  return (
    <section className="border-b border-band-line bg-band text-band-fg">
      <Container
        size="wide"
        className="flex flex-wrap items-end justify-between gap-8 pt-12 pb-10"
      >
        <div className="min-w-0 space-y-3">
          <p className="font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
            {eyebrow}
          </p>
          <h1 className="display-md text-band-fg">{title}</h1>
          {meta ? (
            <div className="font-mono text-xs text-band-muted tabular">
              {meta}
            </div>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </Container>
      {children}
    </section>
  );
}
