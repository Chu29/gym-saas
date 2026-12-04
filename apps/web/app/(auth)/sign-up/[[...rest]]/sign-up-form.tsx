'use client';

import { useAuth, useClerk, useUser } from '@clerk/nextjs';
import { useSignUp } from '@clerk/nextjs/legacy';
import {
  Building2,
  ChevronDown,
  CreditCard,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { getApiBaseUrl } from '../../../../lib/api-url';
import { AuthCard, type AuthMode } from '../../_components/auth-card';
import { type OAuthProvider, SocialAuthOptions } from '../../_components/social-auth-options';

const SAMPLE_CARD_NUMBER = '4242 4242 4242 4242';
const inputClass =
  'h-12 w-full rounded-2xl border border-outline-variant/70 bg-surface-container-lowest pl-12 pr-4 text-sm text-on-surface shadow-sm transition placeholder:text-on-surface-variant/55 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';
const labelClass = 'text-sm font-semibold text-on-surface';

interface SaaSPlan {
  id: string;
  name: string;
  code: string;
  priceCents: number;
  currency: string;
  maxMembers: number;
  maxStaff: number;
  description: string | null;
}

interface SignUpFormProps {
  initialPlan: string;
  onModeChange: (mode: AuthMode) => void;
}

function messageFromError(error: unknown) {
  if (error instanceof Error) return error.message;
  return 'Signup could not be completed. Please try again.';
}

function priceFor(plan: SaaSPlan) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: plan.currency,
  }).format(plan.priceCents / 100);
}

export function SignUpForm({ initialPlan, onModeChange }: SignUpFormProps) {
  const router = useRouter();
  const { isLoaded: signUpLoaded, signUp } = useSignUp();
  const clerk = useClerk();
  const { isLoaded: authLoaded, isSignedIn, getToken } = useAuth();
  const { user, isLoaded: userLoaded } = useUser();
  const [plans, setPlans] = useState<SaaSPlan[]>([]);
  const [planCode, setPlanCode] = useState(initialPlan);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [step, setStep] = useState<'details' | 'verify'>('details');
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${getApiBaseUrl()}/public-catalog/saas-plans`, { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load available SaaS plans.');
        return (await response.json()) as SaaSPlan[];
      })
      .then((availablePlans) => {
        if (!active) return;
        setPlans(availablePlans);
        if (!availablePlans.some((plan) => plan.code === initialPlan)) {
          setPlanCode(availablePlans[0]?.code ?? '');
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(messageFromError(requestError));
      })
      .finally(() => {
        if (active) setLoadingPlans(false);
      });

    return () => {
      active = false;
    };
  }, [initialPlan]);

  useEffect(() => {
    if (!userLoaded || !user) return;
    const metadata = user.unsafeMetadata;
    const gymName = metadata.gymName;
    const gymSlug = metadata.gymSlug;
    const savedPlanCode = metadata.planCode;
    if (typeof gymName === 'string') setName((current) => current || gymName);
    if (typeof gymSlug === 'string') setSlug((current) => current || gymSlug);
    if (typeof savedPlanCode === 'string') setPlanCode(savedPlanCode.toUpperCase());
    if (metadata.samplePlanConfirmed === true) setAcceptedTerms(true);
    if (user.primaryEmailAddress?.emailAddress) {
      setEmail((current) => current || user.primaryEmailAddress?.emailAddress || '');
    }
  }, [user, userLoaded]);

  useEffect(() => {
    if (!authLoaded || !isSignedIn || submitting) return;
    let active = true;

    const checkExistingGym = async () => {
      const token = await getToken();
      if (!token) return;

      const response = await fetch(`${getApiBaseUrl()}/tenants/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Could not check your gym setup status.');

      const status = (await response.json()) as { hasTenant: boolean };
      if (active && status.hasTenant) router.replace('/dashboard');
    };

    checkExistingGym().catch((requestError: unknown) => {
      if (active) setError(messageFromError(requestError));
    });

    return () => {
      active = false;
    };
  }, [authLoaded, getToken, isSignedIn, router, submitting]);

  const selectedPlan = plans.find((plan) => plan.code === planCode);
  const isReady = signUpLoaded && authLoaded && !loadingPlans && !!selectedPlan;

  const createGym = async () => {
    const token = await getToken();
    if (!token) throw new Error('Your session is not ready yet. Please try again.');

    const response = await fetch(`${getApiBaseUrl()}/tenants/onboard`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, slug, plan: planCode }),
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as {
        message?: string | string[];
      } | null;
      const apiMessage = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
      throw new Error(apiMessage || `Gym setup failed (${response.status}).`);
    }

    router.replace('/dashboard');
  };

  const approveSamplePayment = () => {
    if (!selectedPlan) throw new Error('Choose a plan before creating your gym.');
    return `Sample payment approved for ${selectedPlan.name}. No real charge was made.`;
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    if (!signUpLoaded || !signUp) return;
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      if (!name.trim())
        throw new Error('Enter your gym name before continuing with Google or Apple.');
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 3) {
        throw new Error('Choose a gym name that creates a URL with at least 3 letters or numbers.');
      }
      if (!acceptedTerms) throw new Error('Please confirm the sample plan before continuing.');
      if (!selectedPlan) throw new Error('Choose a plan before creating your gym.');

      await signUp.authenticateWithRedirect({
        strategy: provider === 'google' ? 'oauth_google' : 'oauth_apple',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: `/login?mode=signup&plan=${encodeURIComponent(planCode)}`,
        unsafeMetadata: {
          gymName: name.trim(),
          gymSlug: slug,
          planCode,
          samplePlanConfirmed: true,
        },
      });
    } catch (requestError) {
      setError(messageFromError(requestError));
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 3) {
        throw new Error('Choose a gym name that creates a URL with at least 3 letters or numbers.');
      }
      if (!acceptedTerms) throw new Error('Please confirm the sample plan before continuing.');
      setNotice(approveSamplePayment());

      if (isSignedIn) {
        await createGym();
        return;
      }

      if (!signUp) throw new Error('Signup is still loading. Please try again.');
      const created = await signUp.create({
        emailAddress: email,
        password,
        unsafeMetadata: { gymName: name, gymSlug: slug, planCode },
      });

      if (created.status === 'complete' && created.createdSessionId) {
        await clerk.setActive({ session: created.createdSessionId });
        await createGym();
        return;
      }

      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setStep('verify');
      setNotice(`We sent a verification code to ${email}.`);
    } catch (requestError) {
      setError(messageFromError(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (!signUp) throw new Error('Signup is still loading. Please try again.');
      const verified = await signUp.attemptEmailAddressVerification({ code: verificationCode });
      if (verified.status !== 'complete' || !verified.createdSessionId) {
        throw new Error('Email verification is incomplete. Check the code and try again.');
      }
      await clerk.setActive({ session: verified.createdSessionId });
      await createGym();
    } catch (requestError) {
      setError(messageFromError(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  const updateGymName = (value: string) => {
    setName(value);
    setSlug(
      value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 50),
    );
  };

  const authTitle =
    step === 'verify'
      ? 'Verify your email'
      : isSignedIn
        ? 'Finish setting up your gym'
        : 'Gym Manager Registration';
  const authDescription =
    step === 'verify'
      ? `Enter the code sent to ${email} to finish creating your account and gym.`
      : isSignedIn
        ? 'Enter your gym details to finish setting up your manager account.'
        : 'Enter your gym details to create your manager account and start managing your studio.';

  return (
    <AuthCard
      mode="signup"
      onModeChange={onModeChange}
      kicker={step === 'verify' ? 'Email verification' : 'Manager onboarding'}
      title={authTitle}
      description={authDescription}
    >
      <form
        onSubmit={step === 'verify' ? handleVerify : handleSubmit}
        className="flex flex-col gap-5"
      >
        {step === 'details' ? (
          <>
            {!isSignedIn && (
              <SocialAuthOptions
                intent="signup"
                disabled={!isReady || submitting}
                onSelect={handleOAuth}
              />
            )}

            <label className="grid gap-1.5">
              <span className={labelClass}>Gym / Studio Name</span>
              <span className="relative block">
                <Building2
                  className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant/60"
                  aria-hidden="true"
                />
                <input
                  autoComplete="organization"
                  className={inputClass}
                  maxLength={100}
                  onChange={(event) => updateGymName(event.target.value)}
                  placeholder="e.g. Downtown Wellness Hub"
                  required
                  value={name}
                />
              </span>
            </label>

            {!isSignedIn && (
              <>
                <label className="grid gap-1.5">
                  <span className={labelClass}>Work Email</span>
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
                <label className="grid gap-1.5">
                  <span className="flex items-center justify-between">
                    <span className={labelClass}>Password</span>
                    <span className="text-xs font-semibold text-on-surface-variant">
                      At least 8 characters
                    </span>
                  </span>
                  <span className="relative block">
                    <LockKeyhole
                      className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant/60"
                      aria-hidden="true"
                    />
                    <input
                      autoComplete="new-password"
                      className={`${inputClass} pr-12`}
                      minLength={8}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Create a secure password"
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
              </>
            )}

            <details className="group rounded-xl border border-outline-variant/50 px-4 py-3">
              <summary className="cursor-pointer list-none text-sm font-semibold text-on-surface-variant marker:hidden">
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <CreditCard className="size-4 text-primary-container" aria-hidden="true" />
                    Plan and demo checkout
                  </span>
                  <span className="text-xs font-medium text-primary">
                    {selectedPlan
                      ? `${selectedPlan.name} · ${priceFor(selectedPlan)}/mo`
                      : 'Loading'}
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-on-surface-variant transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </span>
              </summary>
              <div className="mt-4 flex flex-col gap-3 border-t border-outline-variant/40 pt-4">
                <label className="grid gap-1.5">
                  <span className={labelClass}>SaaS plan</span>
                  <select
                    className="h-12 rounded-2xl border border-outline-variant/70 bg-surface-container-lowest px-4 text-sm text-on-surface shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    disabled={loadingPlans || !plans.length}
                    onChange={(event) => setPlanCode(event.target.value)}
                    required
                    value={planCode}
                  >
                    {plans.map((plan) => (
                      <option key={plan.id} value={plan.code}>
                        {plan.name} — {priceFor(plan)} / month
                      </option>
                    ))}
                  </select>
                </label>
                {selectedPlan && (
                  <p className="text-xs text-on-surface-variant">
                    Includes up to {selectedPlan.maxMembers.toLocaleString()} members.
                  </p>
                )}
                <label className="grid gap-1.5">
                  <span className={labelClass}>Gym URL</span>
                  <span className="flex h-12 overflow-hidden rounded-2xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                    <span className="flex items-center border-r border-outline-variant/50 bg-surface-container-low px-3 text-sm font-medium text-on-surface-variant">
                      fitnexa.com/
                    </span>
                    <input
                      autoCapitalize="none"
                      className="min-w-0 flex-1 bg-transparent px-3 text-sm text-on-surface outline-none"
                      maxLength={50}
                      onChange={(event) => setSlug(event.target.value)}
                      value={slug}
                    />
                  </span>
                </label>
                <div className="rounded-xl bg-surface-container-low p-3 text-xs leading-5 text-on-surface-variant">
                  The demo checkout automatically approves the sample card {SAMPLE_CARD_NUMBER}. No
                  real charge is made, and no card details are sent or stored.
                </div>
              </div>
            </details>

            <label className="flex items-start gap-2.5 text-sm text-on-surface-variant">
              <input
                checked={acceptedTerms}
                className="mt-0.5 size-5 shrink-0 accent-primary"
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                required
                type="checkbox"
              />
              <span>I agree to create this gym and start the selected sample plan.</span>
            </label>

            <button
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold tracking-wide text-on-primary shadow-md transition hover:bg-primary-container hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!isReady || submitting}
              type="submit"
            >
              {submitting && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
              {submitting
                ? 'Creating your account and gym…'
                : isSignedIn
                  ? 'Create Gym and Continue'
                  : 'Create Manager Account'}
            </button>
          </>
        ) : (
          <>
            <label className="grid gap-1.5">
              <span className={labelClass}>Verification code</span>
              <input
                autoComplete="one-time-code"
                className="h-12 rounded-2xl border border-outline-variant/70 bg-surface-container-lowest px-4 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                inputMode="numeric"
                onChange={(event) => setVerificationCode(event.target.value)}
                required
                value={verificationCode}
              />
            </label>
            <button
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-on-primary shadow-md transition hover:bg-primary-container disabled:opacity-60"
              disabled={submitting}
              type="submit"
            >
              {submitting && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
              {submitting ? 'Verifying…' : 'Verify email and create gym'}
            </button>
          </>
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

        {step === 'details' && (
          <div className="border-t border-surface-container-high pt-4 text-center text-sm text-on-surface-variant">
            Already have an account?{' '}
            <button
              className="font-bold text-primary hover:underline"
              onClick={() => onModeChange('signin')}
              type="button"
            >
              Sign in
            </button>
          </div>
        )}
      </form>
    </AuthCard>
  );
}
