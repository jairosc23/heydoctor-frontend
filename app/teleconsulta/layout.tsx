"use client";

import { usePathname } from "next/navigation";
import { ConsultationProvider } from "@/context/ConsultationContext";
import { isPublicAuthRoute } from "@/lib/auth-session-hints";

export default function TeleconsultaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  if (!pathname) return null;
  if (isPublicAuthRoute(pathname)) return children;
  return <ConsultationProvider>{children}</ConsultationProvider>;
}
