"use client";
import { I18nProvider } from "@/lib/i18n";
import { SimProvider } from "@/lib/sim";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <SimProvider>{children}</SimProvider>
    </I18nProvider>
  );
}
