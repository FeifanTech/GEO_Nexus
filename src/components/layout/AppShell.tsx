"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { PageTransition } from "@/components/transitions/PageTransition";
import { DataBootstrap } from "@/components/providers/DataBootstrap";

const AUTH_PATHS = ["/login", "/register"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_PATHS.includes(pathname);

  if (isAuthPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        {children}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <DataBootstrap />
      <Sidebar />
      <main className="flex-1 lg:ml-64">
        <div className="h-14 lg:h-0" />
        <div className="p-4 md:p-6 lg:p-8">
          <PageTransition>{children}</PageTransition>
        </div>
      </main>
    </div>
  );
}
