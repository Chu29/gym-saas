'use client';

import { useAuth } from '@clerk/nextjs';
import { useSignIn } from '@clerk/nextjs/legacy';
import { ArrowLeft, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { getApiBaseUrl } from '../../../../lib/api-url';
import { AuthCard, type AuthMode } from '../../_components/auth-card';
import { type OAuthProvider, SocialAuthOptions } from '../../_components/social-auth-options';

type SignInFlow = 'signin' | 'forgot-email' | 'reset-password';

const inputClass =
  'h-14 w-full rounded-2xl border border-outline-variant/70 bg-surface-container-lowest pl-12 pr-4 text-sm text-on-surface shadow-sm transition placeholder:text-on-surface-variant/55 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';
const labelClass = 'text-sm font-semibold text-on-surface';

interface SignInFormProps {
  onModeChange: (mode: AuthMode) => void;
}

function getErrorMessage(error: unknown) {
  if (typeof error === 'object' && error !== null && 'errors' in error) {
    const errors = error.errors;
    if (Array.isArray(errors) && errors[0] && typeof errors[0] === 'object') {
      const firstError = errors[0] as { longMessage?: string; message?: string };
      if (firstError.longMessage || firstError.message) {
        return firstError.longMessage || firstError.message || '';
      }
    }
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export function SignInForm({ onModeChange }: SignInFormProps) {
  const router = useRouter();
  const { isLoaded, signIn, setActive } = useSignIn();
  const { getToken } = useAuth();
  const [flow, setFlow] = useState<SignInFlow>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const completeSignIn = async (sessionId: string | null) => {
    if (!sessionId) throw new Error('Clerk did not create an active session.');
    if (!setActive) throw new Error('Clerk is still loading. Please try again.');
    await setActive({ session: sessionId });
    const token = await getToken();
    if (!token) throw new Error('Your session is not ready yet. Please try again.');

    const response = await fetch(`${getApiBaseUrl()}/tenants/status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Could not check your gym setup status.');

    const status = (await response.json()) as { hasTenant: boolean };
    if (status.hasTenant) router.replace('/dashboard');
    else onModeChange('signup');
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    if (!isLoaded) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await signIn.authenticateWithRedirect({
        strategy: provider === 'google' ? 'oauth_google' : 'oauth_apple',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/login?mode=signup',
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setBusy(false);
    }
  };

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLoaded) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const attempt = await signIn.create({
        strategy: 'password',
        identifier: email,
        password,
      });
      if (attempt.status === 'complete') {
        await completeSignIn(attempt.createdSessionId);
        return;
      }
      throw new Error(
        'This account needs an additional verification step. Contact your gym admin.',
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const handleRequestReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLoaded) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: email,
      });
      setPassword('');
      setConfirmPassword('');
      setCode('');
      setFlow('reset-password');
      setNotice(`If an account exists for ${email}, a reset code has been sent.`);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyResetCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLoaded) return;
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      const attempt = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code,
        password,
      });
      if (attempt.status === 'complete') {
        await completeSignIn(attempt.createdSessionId);
        return;
      }
      throw new Error(
        'The password reset needs an additional verification step. Contact your gym admin.',
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const isRecovery = flow !== 'signin';
  const title =
    flow === 'signin'
      ? 'Gym Manager Sign In'
      : flow === 'forgot-email'
        ? 'Reset your password'
        : 'Choose a new password';
  const description =
    flow === 'signin'
      ? 'Welcome back. Enter your credentials to access your studio management console.'
      : flow === 'forgot-email'
        ? 'Enter your work email and we’ll send a password reset code.'
        : `Enter the code sent to ${email} and choose a new password.`;

  return (
    <AuthCard
      mode="signin"
      onModeChange={onModeChange}
      kicker={isRecovery ? 'Account recovery' : 'Manager sign in'}
      title={title}
      description={description}
    >
      {flow === 'signin' && (
        <SocialAuthOptions intent="signin" disabled={!isLoaded || busy} onSelect={handleOAuth} />
      )}

      <form
        onSubmit={
          flow === 'signin'
            ? handleSignIn
            : flow === 'forgot-email'
              ? handleRequestReset
              : handleVerifyResetCode
        }
        className="flex flex-col gap-6 sm:gap-7"
      >
        {(flow === 'signin' || flow === 'forgot-email') && (
          <label className="grid gap-1.5">
            <span className={labelClass}>Work email</span>
            <span className="relative block">
              <Mail
                className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant/60"
                aria-hidden="true"
              />
              <input
                autoComplete="email"
                className={inputClass}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="alex@yourgym.com"
                required
                type="email"
                value={email}
              />
            </span>
          </label>
        )}

        {(flow === 'signin' || flow === 'reset-password') && (
          <label className="grid gap-1.5">
            <span className="flex items-center justify-between">
              <span className={labelClass}>
                {flow === 'signin' ? 'Password' : 'Choose a new password'}
              </span>
              {flow === 'signin' && (
                <button
                  className="text-xs font-semibold text-primary hover:underline"
                  onClick={() => {
                    setFlow('forgot-email');
                    setPassword('');
                    setConfirmPassword('');
                    setCode('');
                    setError('');
                    setNotice('');
                  }}
                  type="button"
                >
                  Forgot password?
                </button>
              )}
            </span>
            <span className="relative block">
              <LockKeyhole
                className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant/60"
                aria-hidden="true"
              />
              <input
                autoComplete={flow === 'signin' ? 'current-password' : 'new-password'}
                className={`${inputClass} pr-12`}
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={flow === 'signin' ? 'Enter your password' : 'At least 8 characters'}
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60 transition hover:text-on-surface"
                onClick={() => setShowPassword((current) => !current)}
                type="button"
              >
                {showPassword ? (
                  <EyeOff className="size-5" aria-hidden="true" />
                ) : (
                  <Eye className="size-5" aria-hidden="true" />
                )}
              </button>
            </span>
          </label>
        )}

        {flow === 'reset-password' && (
          <label className="grid gap-1.5">
            <span className={labelClass}>Confirm new password</span>
            <span className="relative block">
              <LockKeyhole
                className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant/60"
                aria-hidden="true"
              />
              <input
                autoComplete="new-password"
                className={inputClass}
                minLength={8}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Enter your new password again"
                required
                type="password"
                value={confirmPassword}
              />
            </span>
          </label>
        )}

        {flow === 'reset-password' && (
          <label className="grid gap-1.5">
            <span className={labelClass}>Reset code</span>
            <input
              autoComplete="one-time-code"
              className="h-14 rounded-2xl border border-outline-variant/70 bg-surface-container-lowest px-4 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              inputMode="numeric"
              onChange={(event) => setCode(event.target.value)}
              required
              value={code}
            />
          </label>
        )}

        {notice && (
          <p
            className="rounded-2xl bg-on-primary-container px-4 py-3 text-sm text-primary"
            role="status"
          >
            {notice}
          </p>
        )}
        {error && (
          <p
            className="rounded-2xl bg-error-container px-4 py-3 text-sm text-on-error-container"
            role="alert"
          >
            {error}
          </p>
        )}

        <button
          className="flex h-[60px] w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold tracking-wide text-on-primary shadow-md transition hover:bg-primary-container hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!isLoaded || busy}
          type="submit"
        >
          {busy ? (
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          ) : flow === 'forgot-email' ? (
            <Mail className="size-5" aria-hidden="true" />
          ) : (
            <LockKeyhole className="size-5" aria-hidden="true" />
          )}
          {busy
            ? 'Please wait…'
            : flow === 'signin'
              ? 'Sign In to Manager Portal'
              : flow === 'forgot-email'
                ? 'Send reset code'
                : 'Reset password'}
        </button>
      </form>

      {flow === 'signin' ? (
        <div className="border-t border-surface-container-high pt-4 text-center text-sm text-on-surface-variant">
          New gym manager?{' '}
          <button
            className="font-bold text-primary hover:underline"
            onClick={() => onModeChange('signup')}
            type="button"
          >
            Create an account
          </button>
        </div>
      ) : (
        <button
          className="mx-auto inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          onClick={() => {
            setFlow('signin');
            setPassword('');
            setConfirmPassword('');
            setCode('');
            setError('');
            setNotice('');
          }}
          type="button"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to sign in
        </button>
      )}
    </AuthCard>
  );
}
