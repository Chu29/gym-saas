import { Dumbbell, LockKeyhole, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';

export type AuthMode = 'signin' | 'signup';

interface AuthCardProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  kicker: string;
  title: string;
  description: string;
  children: ReactNode;
}

const activeTab =
  'flex items-center gap-2 rounded-full bg-surface-container-lowest px-5 py-2.5 text-sm font-semibold text-primary shadow-sm';
const inactiveTab =
  'rounded-full px-5 py-2.5 text-sm font-semibold text-on-surface-variant transition-colors hover:text-on-surface';

export function AuthCard({
  mode,
  onModeChange,
  kicker,
  title,
  description,
  children,
}: AuthCardProps) {
  return (
    <main className="flex min-h-screen flex-col bg-surface text-on-surface">
      <div className="mx-auto flex w-full max-w-[580px] flex-1 flex-col justify-center gap-6 px-4 py-8 sm:px-0 sm:py-12">
        <section className="flex flex-col gap-6 rounded-[24px] bg-surface-container-lowest p-5 shadow-[0_3px_8px_rgba(17,28,45,0.12)] sm:p-8">
          <nav
            aria-label="Account options"
            className="mx-auto flex items-center rounded-full bg-surface-container-low p-1.5"
          >
            <button
              type="button"
              aria-pressed={mode === 'signin'}
              onClick={() => onModeChange('signin')}
              className={mode === 'signin' ? activeTab : inactiveTab}
            >
              Sign In
              {mode === 'signin' && <span className="size-2 rounded-full bg-primary-container" />}
            </button>
            <button
              type="button"
              aria-pressed={mode === 'signup'}
              onClick={() => onModeChange('signup')}
              className={mode === 'signup' ? activeTab : inactiveTab}
            >
              Manager Sign Up
              {mode === 'signup' && <span className="size-2 rounded-full bg-primary-container" />}
            </button>
          </nav>

          <div className="text-center">
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
              <ShieldCheck className="size-4" aria-hidden="true" />
              {kicker}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-on-surface sm:text-[32px]">
              {title}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-on-surface-variant sm:text-base">
              {description}
            </p>
          </div>

          {children}
        </section>

        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-2 text-xs font-semibold text-on-surface-variant">
          <li className="flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-primary-container" aria-hidden="true" />
            Secure sign-in
          </li>
          <li className="flex items-center gap-1.5">
            <LockKeyhole className="size-4 text-primary-container" aria-hidden="true" />
            Clerk authentication
          </li>
          <li className="flex items-center gap-1.5">
            <Dumbbell className="size-4 text-primary-container" aria-hidden="true" />
            Manager role protection
          </li>
        </ul>
      </div>

      <footer className="flex w-full flex-col items-center justify-between gap-3 bg-surface-container-low px-6 py-5 text-xs text-on-surface-variant sm:flex-row sm:px-10">
        <p>© 2026 FITNEXA. All rights reserved.</p>
        <p className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-primary-container" aria-hidden="true" />
          Secure authentication by Clerk
        </p>
      </footer>
    </main>
  );
}
