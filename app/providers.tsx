"use client";

import { EmberProvider, ToastProvider } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <EmberProvider>
      <ToastProvider>{children}</ToastProvider>
    </EmberProvider>
  );
}
