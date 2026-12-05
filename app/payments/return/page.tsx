"use client";

import { RecoveryForm } from "./recovery-form";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/branding";
import { paymentIdFromReturnHash, takeCheckoutReturn } from "@/lib/services/checkout-return-storage";

/**
 * Payment-provider return is not an authorization. Open the existing
 * public booking status page, which independently reads the API, after
 * correlating the opaque payment UUID with the private same-tab booking.
 *
 * Fail closed when the original tab/session is unavailable: do not expose a
 * booking token or fake a paid status based solely on a provider redirect.
 */
export default function PaymentReturnPage() {
  const router = useRouter();
  const [order, setOrder] = useState("");
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const paymentId = paymentIdFromReturnHash(window.location.hash);
    const bookingToken = paymentId ? takeCheckoutReturn(paymentId) : null;
    if (bookingToken) {
      router.replace(`/dr/booking/${encodeURIComponent(bookingToken)}`);
    } else {
      setOrder(paymentId ?? "");
      setUnavailable(true);
    }
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-hd-surface-base px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-hd-border-subtle bg-white p-8 text-center shadow-premium">
        <div className="mb-6 flex justify-center">
          <BrandLogo markOnly markSize={64} />
        </div>
        <h1 className="text-2xl font-bold text-primaryDark">
          {unavailable ? "Consulta el estado de tu reserva" : "Regresando a tu reserva…"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-primaryDark/70" role="status">
          {unavailable
            ? "No pudimos recuperar la referencia de esta reserva en esta pestaña. Esto no significa que el pago haya fallado. Si tu reserva está vinculada al portal del paciente, inicia sesión y abre la cita. También puedes usar el enlace de seguimiento original. No vuelvas a pagar."
            : "El banco ha terminado el proceso de retorno. Comprobaremos el estado real del pago y de la cita en HeyDoctor."}
        </p>
        {unavailable ? (
          <div className="mt-6 flex flex-col gap-3">
            {process.env.NEXT_PUBLIC_BOOKING_RECOVERY_ENABLED === "true" && (
              <section aria-labelledby="recover-without-account">
                <h2 id="recover-without-account" className="mb-3 font-semibold">Recuperar mi reserva sin cuenta</h2>
                <RecoveryForm initialOrder={order} />
              </section>
            )}
            <Link href="/portal/citas" className="font-semibold text-primary underline">
              Ingresar al portal · Mis citas
            </Link>
            <Link href="/medicos" className="font-semibold text-primary underline">
              Volver al directorio de médicos
            </Link>
            <a href="mailto:admin@heydoctor.health" className="text-sm text-primary underline">
              Contactar soporte
            </a>
          </div>
        ) : null}
      </section>
    </main>
  );
}
