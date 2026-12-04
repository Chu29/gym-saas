'use client';

import { UserButton, useUser } from '@clerk/nextjs';
import { Building2 } from 'lucide-react';

export function AdminHeader() {
  const { user, isLoaded } = useUser();

  const gymName =
    (user?.publicMetadata?.gymName as string) ||
    (user?.publicMetadata?.tenantName as string) ||
    (isLoaded ? 'My Gym' : 'Loading...');

  const userRole = (user?.publicMetadata?.role as string) || 'Gym Admin';
  const displayName = user?.fullName || user?.firstName || 'Admin';

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-surface-container-high bg-surface-container-lowest px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary">
          <Building2 className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-on-surface">{gymName}</p>
          <p className="text-xs text-on-surface-variant">Gym workspace</p>
        </div>
      </div>

      <div className="flex items-center">
        <div className="flex items-center gap-3">
          <div className="hidden flex-col items-end leading-tight sm:flex">
            <span className="text-sm font-semibold text-on-surface">
              {isLoaded ? displayName : '...'}
            </span>
            <span className="text-xs text-on-surface-variant">{userRole}</span>
          </div>

          <UserButton
            appearance={{
              elements: {
                avatarBox: 'size-9',
              },
            }}
          />
        </div>
      </div>
    </header>
  );
}
