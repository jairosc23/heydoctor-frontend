"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  TeleconsultaVideoSession,
  teleconsultaFullscreenGateShell,
} from "@/components/webrtc/TeleconsultaVideoSession";

// The relay deliberately places the booking capability in the fragment.
// Never move it to a URL path/query, staff session, or persistent storage.
function GuestFragmentContent() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const readFragment = () => {
      const fragment = window.location.hash.slice(1);
      setToken(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(fragment) ? fragment : "");
    };
    readFragment();
    window.addEventListener("hashchange", readFragment);
    return () => window.removeEventListener("hashchange", readFragment);
  }, []);

  if (token === null) {
    return <div style={teleconsultaFullscreenGateShell}>Verificando acceso…</div>;
  }

  return (
    <TeleconsultaVideoSession
      key={token}
      inviteTokenGate={token}
      consultationId=""
      roomId=""
      mode="guest"
      isDoctor={false}
      onEndCall={() => router.push("/")}
    />
  );
}

export default function GuestFragmentPage() {
  return (
    <Suspense fallback={<div style={teleconsultaFullscreenGateShell}>Cargando…</div>}>
      <GuestFragmentContent />
    </Suspense>
  );
}
