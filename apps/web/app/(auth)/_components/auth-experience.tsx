'use client';

import { useState } from 'react';
import { SignInForm } from '../login/[[...rest]]/sign-in-form';
import { SignUpForm } from '../sign-up/[[...rest]]/sign-up-form';
import { type AuthMode } from './auth-card';

interface AuthExperienceProps {
  initialMode: AuthMode;
  initialPlan: string;
}

export function AuthExperience({ initialMode, initialPlan }: AuthExperienceProps) {
  const [mode, setMode] = useState(initialMode);

  return (
    <>
      <div hidden={mode !== 'signin'}>
        <SignInForm onModeChange={setMode} />
      </div>
      <div hidden={mode !== 'signup'}>
        <SignUpForm initialPlan={initialPlan} onModeChange={setMode} />
      </div>
    </>
  );
}
