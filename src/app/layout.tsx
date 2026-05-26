import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { KeyboardProvider } from "@/components/providers/KeyboardProvider";
import { OnboardingGuide } from "@/components/OnboardingGuide";
import { AntdProvider } from "@/components/providers/AntdProvider";
import { RouteProgressBar } from "@/components/transitions/RouteProgressBar";
import { AuthSessionProvider } from "@/components/providers/AuthSessionProvider";
import { AppShell } from "@/components/layout/AppShell";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "GEO Nexus Platform",
  description: "Enterprise GEO Intelligence Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <AuthSessionProvider>
          <AntdProvider>
            <KeyboardProvider>
              <RouteProgressBar />
              <AppShell>{children}</AppShell>
              <Toaster />
              <OnboardingGuide />
            </KeyboardProvider>
          </AntdProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
