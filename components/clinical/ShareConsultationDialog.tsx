"use client";
import React, { useEffect, useState } from "react";
import { CLINICAL_OVERLAY_CLASS } from "@/lib/clinical-overlay-contract";
import { clinicalWorkspaceKernel } from "@/lib/clinical-workspace/kernel";
import { apiPost } from "@/lib/heydoctor-api";
interface ShareConsultationDialogProps {
  consultationId: string;
  open: boolean;
  patientName?: string;
  onClose: () => void;
}
export function ShareConsultationDialog({consultationId, open, onClose}: ShareConsultationDialogProps) {
  const [state,setState] = useState<"idle" | "pending" | "accepted" | "error">("idle");
  useEffect(() => {setState("idle")}, [open,consultationId]);
  async function requestDelivery() {
    setState("pending");
    try {
      await apiPost("/consultations/" + encodeURIComponent(consultationId) + "/patient-access", {});
      setState("accepted");
    } catch {
      setState("error");
    }
  }
  useEffect(() => {
    if (!open) {
      clinicalWorkspaceKernel.dismiss("share");
      return;
    }
    clinicalWorkspaceKernel.present({
      id: "share",
      kind: "dialog",
      blocking: true,
      onDismiss: onClose,
      backdropAriaLabel: "Cerrar",
      backdropClassName: "bg-slate-900/55",
    });
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      clinicalWorkspaceKernel.dismiss("share");
    };
  }, []);

  if (!open) return null;

  const viewport = clinicalWorkspaceKernel.getViewport();

  return (
    <div
      className={`${CLINICAL_OVERLAY_CLASS.dialog} clinical-overlay-clinical-content pointer-events-none flex items-center justify-center px-4`}
      style={{
        paddingTop: viewport.safeTop,
        paddingBottom: viewport.safeBottom,
      }}
      data-testid="share-consultation-host"
      data-share-host="overlayHost"
      data-overlay-layer="dialog"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Compartir teleconsulta"
        tabIndex={-1}
        style={modalStyle}>
        <h2>Acceso del paciente</h2>
        <p>El enlace se entrega al contacto original de la reserva pagada. Si ya se entregó, el paciente puede recuperar su acceso desde la página de retorno.</p>
        <button type="button" disabled={state==="pending" || state==="accepted"} onClick={requestDelivery}>Enviar enlace al paciente</button>
        <p role="status">{state==="accepted" ? "Solicitud registrada." : state==="error" ? "No se pudo registrar la solicitud." : ""}</p>
        <button type="button" onClick={onClose}>Cerrar</button>
      </div>
    </div>
  );
}
const modalStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: 16,
  width: "100%",
  maxWidth: 420,
  padding: 20,
  boxShadow: "0 25px 60px rgba(15,23,42,0.25)",
  pointerEvents: "auto",
};
