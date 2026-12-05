"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  TeleconsultaVideoSession,
  teleconsultaFullscreenGateShell,
} from "@/components/webrtc/TeleconsultaVideoSession";

function InvitadoTeleconsultaContent() {
  const params = useParams();
  const router = useRouter();
  const token = (params?.token as string) ?? "";

  const [privateToken, setPrivateToken] = useState<string | null>(null);
  useEffect(() => {
    if (token !== "acceso") return;
    const fragment = window.location.hash.slice(1);
    if (fragment) {
      window.history.replaceState(window.history.state, "", window.location.pathname);
      setPrivateToken(fragment);
    } else {
      setPrivateToken(previous => previous ?? "");
    }
  }, [token]);
  if (token === "acceso" && privateToken === null) return null;

  return (
    <TeleconsultaVideoSession
      inviteTokenGate={token === "acceso" ? privateToken ?? "" : token}
      consultationId=""
      roomId=""
      mode="guest"
      isDoctor={false}
      onEndCall={() => router.push("/")}
    />
  );
}

export default function InvitadoTeleconsultaPage() {
  return (
    <Suspense
      fallback={
        <div style={teleconsultaFullscreenGateShell}>
          <p className="m-0 text-white/60">Cargando…</p>
        </div>
      }
    >
      <InvitadoTeleconsultaContent />
    </Suspense>
  );
}
