'use client';

import { UserButton, useUser } from '@clerk/nextjs';
import { Building2 } from 'lucide-react';

export function AdminHeader() {
  const { user, isLoaded } = useUser();

  // Read actual gym name from Clerk publicMetadata (or fallback while loading)
  const gymName =
    (user?.publicMetadata?.gymName as string) ||
    (user?.publicMetadata?.tenantName as string) ||
    (isLoaded ? 'My Gym' : 'Loading...');

  const userRole = (user?.publicMetadata?.role as string) || 'Gym Admin';
  const displayName = user?.fullName || user?.firstName || 'Admin';

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white px-6">
      {/* Gym name */}
      <div className="flex items-center gap-4">
        <div className="inline-flex items-center gap-2 rounded-md border border-emerald-100 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold tracking-wide text-emerald-800">
          <Building2 className="h-4 w-4 text-emerald-600" />
          <span className="font-semibold uppercase text-emerald-950">{gymName}</span>
        </div>
      </div>

      {/* User profile */}
      <div className="flex items-center">
        <div className="flex items-center gap-3">
          <div className="hidden flex-col items-end leading-tight sm:flex">
            <span className="text-sm font-semibold text-gray-900">
              {isLoaded ? displayName : '...'}
            </span>
            <span className="text-xs text-gray-500">{userRole}</span>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-800 text-white">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: 'w-9 h-9',
                },
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
