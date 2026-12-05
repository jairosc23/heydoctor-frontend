"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getApiBase } from "@/lib/api-base";

export function RecoveryForm({ initialOrder }: { initialOrder: string }) {
  const router = useRouter();
  const [order, setOrder] = useState(initialOrder);
  const [proof, setProof] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(
        `${getApiBase()}/public/booking-recovery/${sent ? "redeem" : "request"}`,
        { method: "POST", cache: "no-store", credentials: "omit",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sent ? { orderId: order.trim(), proof: proof.trim() } : { orderId: order.trim() }) },
      );
      if (!response.ok) throw new Error();
      if (sent) {
        const { bookingToken } = await response.json();
        if (typeof bookingToken !== "string" || !/^[0-9a-f-]{36}$/i.test(bookingToken)) throw new Error();
        setProof("");
        router.replace(`/dr/booking/${encodeURIComponent(bookingToken)}`);
      } else {
        setSent(true);
        setMessage("Si la reserva permite la recuperación, recibirás un código en el correo registrado al reservar. Vence en 10 minutos.");
      }
    } catch {
      setMessage("No se pudo completar la solicitud. Comprueba la orden y, si corresponde, el código recibido.");
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className="grid gap-3 text-left">
    <label>Número de orden<input required readOnly={sent} value={order} onChange={e => setOrder(e.target.value)} className="block w-full rounded border p-2" /></label>
    {sent && <label>Código de recuperación<input required type="password" autoComplete="one-time-code" value={proof} onChange={e => setProof(e.target.value)} className="block w-full rounded border p-2" /></label>}
    <button disabled={busy} type="submit">{sent ? "Verificar y abrir mi reserva" : "Recibir código de recuperación"}</button>
    {sent && <button type="button" disabled={busy} onClick={() => { setSent(false); setProof(""); setMessage(""); }}>Volver a ingresar la orden</button>}
    <p role="status">{message}</p>
  </form>;
}
