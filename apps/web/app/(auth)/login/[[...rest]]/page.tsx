import { AuthExperience } from '../../_components/auth-experience';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; plan?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialMode = params.mode === 'signup' ? 'signup' : 'signin';
  const requestedPlan = params.plan;
  const initialPlan = typeof requestedPlan === 'string' ? requestedPlan.toUpperCase() : 'STARTER';

  return <AuthExperience initialMode={initialMode} initialPlan={initialPlan} />;
}
