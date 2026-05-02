
"use client";

import { useAppContext } from '@/context/AppContext';
import SignInPage from '@/components/auth/SignInPage';
import AppShell from '@/components/layout/AppShell';

export default function Home() {
  const { state } = useAppContext();

  if (!state.isAuthenticated) {
    return <SignInPage />;
  }

  return <AppShell />;
}
