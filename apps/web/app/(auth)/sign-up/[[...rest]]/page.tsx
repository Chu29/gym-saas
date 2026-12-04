import { AuthExperience } from '../../_components/auth-experience';

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string | string[] }>;
}) {
  const requestedPlan = (await searchParams).plan;
  const initialPlan = typeof requestedPlan === 'string' ? requestedPlan.toUpperCase() : 'STARTER';
  return <AuthExperience initialMode="signup" initialPlan={initialPlan} />;
}
