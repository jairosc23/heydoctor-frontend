"use client";

import { useEffect, useRef, useState } from "react";

type LocalResult = { isFinal: boolean; 0: { transcript: string } };
type LocalRecognition = {
  processLocally: boolean;
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<LocalResult> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
type LocalRecognitionConstructor = {
  new (): LocalRecognition;
  available?: (options: { langs: string[]; processLocally: boolean }) => Promise<string>;
  install?: (options: { langs: string[]; processLocally: boolean }) => Promise<boolean>;
};
type VoiceTarget = "anamnesis" | "treatment";
type VoiceDraft = Record<VoiceTarget, string>;

export function LocalClinicalDictation({
  editable, anamnesis, treatment, onAnamnesis, onTreatment,
}: {
  editable: boolean;
  anamnesis: string;
  treatment: string;
  onAnamnesis: (value: string) => void;
  onTreatment: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [installLanguage, setInstallLanguage] = useState<string | null>(null);
  const languages = ["es-CL", "es-ES", "es-MX", "es-US", "es"];
  const [target, setTarget] = useState<VoiceTarget>("anamnesis");
  const [draft, setDraft] = useState<VoiceDraft>({ anamnesis: "", treatment: "" });
  const [busy, setBusy] = useState(false);
  const sessionLock = useRef(false);
  const [message, setMessage] = useState("");
  const recognition = useRef<LocalRecognition | null>(null);
  const generation = useRef(0);
  const enabled = useRef(editable);
  enabled.current = editable;

  function cancel() {
    generation.current++;
    const active = recognition.current;
    recognition.current = null;
    active?.abort();
    sessionLock.current = false;
    setBusy(false);
  }
  useEffect(() => () => {
    generation.current++;
    recognition.current?.abort();
    recognition.current = null;
  }, []);
  useEffect(() => {
    if (!editable) {
      generation.current++;
      recognition.current?.abort();
      recognition.current = null;
      sessionLock.current = false;
    setBusy(false);
      setOpen(false);
      setDraft({ anamnesis: "", treatment: "" });
    }
  }, [editable]);

  async function start(field: VoiceTarget, install = false) {
    if (!enabled.current || recognition.current || sessionLock.current) return;
    sessionLock.current = true;
    const token = ++generation.current;
    setTarget(field);
    setBusy(true);
    setMessage("");
    const requestedLanguage = installLanguage;
    setInstallLanguage(null);
    try {
      const speech = window as unknown as { SpeechRecognition?: LocalRecognitionConstructor; webkitSpeechRecognition?: LocalRecognitionConstructor };
      const Ctor = [speech.SpeechRecognition, speech.webkitSpeechRecognition].find(candidate => candidate?.available && "processLocally" in candidate.prototype);
      if (!Ctor?.available || !("processLocally" in Ctor.prototype)) {
        throw new Error("Reconocimiento local no compatible. Puede editar el borrador manualmente.");
      }
      let language: string | undefined;
      if (install && requestedLanguage && Ctor.install) {
        setMessage("Instalando paquete de idioma local…");
        if (!await Ctor.install({ langs: [requestedLanguage], processLocally: true })) {
          throw new Error("No se pudo instalar el paquete local. Revise la configuración de Chrome.");
        }
        if (token !== generation.current || !enabled.current) return;
      }
      let downloadable: string | undefined;
      for (const candidate of languages) {
        const availability = await Ctor.available({ langs: [candidate], processLocally: true }).catch(() => "unavailable");
        if (token !== generation.current || !enabled.current) return;
        if (availability === "available") { language = candidate; break; }
        if (availability === "downloadable" && !downloadable) downloadable = candidate;
      }
      if (!language) {
        if (downloadable && Ctor.install) {
          setInstallLanguage(downloadable);
          throw new Error("Se requiere instalar un paquete de español local. Pulse Instalar idioma.");
        }
        throw new Error("No hay reconocimiento local en español disponible en este navegador. Puede usar dictado local del sistema operativo o escribir el borrador. No se enviará audio a servicios externos.");
      }
      setMessage("Idioma local activo: " + language);
      const instance = new Ctor();
      instance.processLocally = true;
      if (instance.processLocally !== true) throw new Error("No se pudo activar el procesamiento local.");
      instance.lang = language;
      instance.continuous = true;
      instance.interimResults = false;
      recognition.current = instance;
      instance.onresult = (event) => {
        if (token !== generation.current || !enabled.current) return;
        let text = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) text += " " + event.results[i][0].transcript;
        }
        if (text.trim()) setDraft((previous) => ({ ...previous, [field]: [previous[field], text.trim()].filter(Boolean).join(" ") }));
      };
      instance.onerror = () => {
        if (token !== generation.current) return;
        setMessage("Dictado local interrumpido. Puede conservar y revisar el texto obtenido o volver a iniciar.");
        recognition.current = null;
        sessionLock.current = false;
    setBusy(false);
      };
      instance.onend = () => {
        if (token !== generation.current) return;
        recognition.current = null;
        sessionLock.current = false;
    setBusy(false);
      };
      instance.start();
    } catch (error) {
      if (token !== generation.current) return;
      recognition.current = null;
      sessionLock.current = false;
    setBusy(false);
      setMessage(error instanceof Error ? error.message : "Dictado local no disponible.");
    }
  }
  if (!editable) return null;
  const append = (original: string, text: string) => [original, text.trim()].filter(Boolean).join("\n");
  return (
    <section className="rounded-hd-md border border-primary/20 bg-white p-3 space-y-3" data-testid="local-clinical-dictation">
      <button type="button" aria-expanded={open} className="text-sm font-semibold text-primary" onClick={() => {
        if (open) { cancel(); setDraft({ anamnesis: "", treatment: "" }); }
        setOpen(!open);
      }}>HeyDoctor Copilot Voice — {open ? "Cerrar" : "Abrir dictado"}</button>
      {open ? <>
        <p className="text-xs text-slate-600">Solo reconocimiento local compatible. Revise cada transcripción antes de añadirla. No se infieren diagnósticos ni tratamientos.</p>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Campo para dictado" value={target} disabled={busy} onChange={e => setTarget(e.target.value as VoiceTarget)} className="rounded border p-2 text-sm">
            <option value="anamnesis">Anamnesis</option><option value="treatment">Tratamiento</option>
          </select>
          <button type="button" disabled={busy} onClick={() => void start(target)} className="rounded border px-3 py-2 text-xs font-semibold">Iniciar micrófono</button>
          <button type="button" disabled={!busy} onClick={() => recognition.current ? recognition.current.stop() : cancel()} className="rounded border px-3 py-2 text-xs font-semibold">Detener</button>
        </div>
        {installLanguage ? <button type="button" disabled={busy} onClick={() => void start(target, true)} className="rounded border border-primary px-3 py-2 text-xs font-semibold text-primary">Instalar idioma local ({installLanguage})</button> : null}
        <p role="status" className="text-xs text-slate-600">{busy ? (message || "Preparando o escuchando localmente…") : message}</p>
        {(["anamnesis", "treatment"] as const).map(field => <label key={field} className="block text-xs font-semibold">
          {field === "anamnesis" ? "Borrador de anamnesis" : "Borrador de tratamiento"}
          <button type="button" disabled={busy} onClick={() => void start(field)} className="ml-2 rounded border border-primary px-2 py-1 text-primary">Dictar {field === "anamnesis" ? "anamnesis" : "tratamiento"}</button>
          <textarea rows={4} value={draft[field]} onFocus={() => { if (!sessionLock.current) setTarget(field); }} onChange={e => setDraft(previous => ({...previous, [field]: e.target.value}))} className="mt-1 w-full rounded border p-2 text-sm font-normal" />
        </label>)}
        <button type="button" disabled={busy || !Object.values(draft).some(value => value.trim())} onClick={() => {
          if (!enabled.current || busy) return;
          if (draft.anamnesis.trim()) onAnamnesis(append(anamnesis, draft.anamnesis));
          if (draft.treatment.trim()) onTreatment(append(treatment, draft.treatment));
          setDraft({ anamnesis: "", treatment: "" });
          setMessage("Texto revisado añadido al borrador clínico.");
        }} className="rounded border border-primary px-3 py-2 text-xs font-semibold text-primary">Confirmar y añadir texto revisado</button>
      </> : null}
    </section>
  );
}
