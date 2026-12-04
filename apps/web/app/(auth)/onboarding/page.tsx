import { redirect } from 'next/navigation';

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string | string[] }>;
}) {
  const plan = (await searchParams).plan;
  const query = typeof plan === 'string' ? `?plan=${encodeURIComponent(plan)}` : '';
  redirect(`/sign-up${query}`);
}
