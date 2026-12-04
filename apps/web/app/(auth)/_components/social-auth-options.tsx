import { Apple } from 'lucide-react';

export type OAuthProvider = 'google' | 'apple';

interface SocialAuthOptionsProps {
  intent: 'signin' | 'signup';
  disabled: boolean;
  onSelect: (provider: OAuthProvider) => void;
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 48 48">
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.1c-.5 2.7-2 5-4.3 6.5v5.3h7c4.1-3.8 6.4-9.3 6.4-15.8Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.8 0 10.7-1.9 14.2-5.2l-7-5.3c-1.9 1.3-4.3 2.1-7.2 2.1-5.5 0-10.2-3.7-11.9-8.7H5v5.5A21.5 21.5 0 0 0 24 44Z"
      />
      <path
        fill="#FBBC05"
        d="M12.1 26.9a12.9 12.9 0 0 1 0-5.8v-5.5H5a21.5 21.5 0 0 0 0 16.8l7.1-5.5Z"
      />
      <path
        fill="#EA4335"
        d="M24 12.4c3.2 0 6.1 1.1 8.3 3.3l6.2-6.2C34.7 6.1 29.8 4 24 4A21.5 21.5 0 0 0 5 15.6l7.1 5.5c1.7-5 6.4-8.7 11.9-8.7Z"
      />
    </svg>
  );
}

export function SocialAuthOptions({ intent, disabled, onSelect }: SocialAuthOptionsProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <button
          aria-label={`Continue with Google to ${intent === 'signup' ? 'register' : 'sign in'}`}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-surface-container-low text-sm font-medium text-on-surface transition hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-60"
          disabled={disabled}
          onClick={() => onSelect('google')}
          type="button"
        >
          <GoogleMark />
          Google
        </button>
        <button
          aria-label={`Continue with Apple to ${intent === 'signup' ? 'register' : 'sign in'}`}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-surface-container-low text-sm font-medium text-on-surface transition hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-60"
          disabled={disabled}
          onClick={() => onSelect('apple')}
          type="button"
        >
          <Apple className="size-[18px] fill-current" aria-hidden="true" />
          Apple
        </button>
      </div>
      <div className="relative flex items-center justify-center">
        <div className="h-px w-full bg-surface-container-high" />
        <span className="absolute bg-surface-container-lowest px-4 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
          {intent === 'signup' ? 'OR REGISTER WITH DETAILS' : 'OR SIGN IN WITH EMAIL'}
        </span>
      </div>
    </div>
  );
}
