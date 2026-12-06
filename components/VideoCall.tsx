"use client";

/**
 * Única implementación de videollamada UI de la app. Importar siempre desde
 * `@/components/VideoCall` (no duplicar este componente en otras rutas).
 */

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/branding";
import { ConnectionQualityBadge } from "@/components/ConnectionQualityBadge";
import {
  MessageCircle,
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  Video,
  VideoOff,
  RefreshCcw,
  Settings,
} from "lucide-react";
import { getBackendOrigin } from "@/lib/api-base";
import { useAuth } from "@/lib/context/AuthContext";
import { logger } from "@/lib/logger";
import { getLogger } from "@/lib/logger";
import {
  humanizeCallError,
  useTelemedicineCall,
} from "@/hooks/useTelemedicineCall";
import { useIsMobile } from "@/lib/hooks/useIsMobile";
import {
  attachVideoPlaybackDiagnostics,
  streamTrackCounts,
} from "@/lib/video-playback-diagnostics";

const logVideo = getLogger("VIDEO");

function safeVibrate(pattern?: number | number[]): void {
  if (typeof navigator === "undefined" || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern ?? 35);
  } catch {
    /* ignorar: política del navegador o permisos */
  }
}

export type VideoCallProps = {
  consultationId: string;
  onEndCall: () => void;
  isInitiator?: boolean;
  enableCallRecording?: boolean;
  peerDisplayName?: string;
  /**
   * Invitado: el hook no exige `ensureAccessToken` antes del socket WebRTC.
   */
  guestCall?: boolean;
  callChrome: VideoCallCallChrome;
};

export type VideoCallCallChrome = {
  backHref: string;
  backLabel: string;
  title?: string;
};

export type VideoCallRecordingHandle = {
  startRecording: () => void;
  stopRecording: () => void;
};

function pickWebmMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "video/webm";
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  for (const t of candidates) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return "video/webm";
}

export const VideoCall = forwardRef<VideoCallRecordingHandle, VideoCallProps>(
  function VideoCall(
    {
      consultationId,
      onEndCall,
      isInitiator = true,
      enableCallRecording = false,
      peerDisplayName,
      guestCall = false,
      callChrome,
    },
    ref,
  ) {
    const { user, loading } = useAuth();
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const remoteStreamRef = useRef<MediaStream | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordingChunksRef = useRef<BlobPart[]>([]);
    const mountedRef = useRef(true);

    const isMobile = useIsMobile();
    const mobileShellRef = useRef<HTMLDivElement>(null);
    const prevInCallRef = useRef(false);

    const [micOn, setMicOn] = useState(true);
    const [camOn, setCamOn] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [mediaReady, setMediaReady] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [endingRoom, setEndingRoom] = useState(false);
    const [endRoomError, setEndRoomError] = useState<string | null>(null);
    const endRoomPendingRef = useRef(false);
    const [chatPanelOpen, setChatPanelOpen] = useState(false);
    const [chatDraft, setChatDraft] = useState("");
    const [chatError, setChatError] = useState(false);
    const [devicesOpen, setDevicesOpen] = useState(false);
    const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
    const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([]);
    const [selectedCam, setSelectedCam] = useState<string>("");
    const [selectedMic, setSelectedMic] = useState<string>("");
    const isDev = process.env.NODE_ENV !== "production";

    const {
      liveChat,
      sendLiveChat,
      localStream,
      remoteStream,
      connectionQuality,
      connectionState,
      iceConnectionState,
      screenSharing,
      canShareScreen,
      listDevices,
      switchCamera,
      switchMicrophone,
      recoverCamera,
      startCall,
      endRoom,
      roomEnded,
      endCall,
      startScreenShare,
      stopScreenShare,
    } = useTelemedicineCall({
      consultationId,
      isInitiator,
      backendOrigin: getBackendOrigin(),
      socketPath: "/socket.io",
      guestCall,
      onError: (message) => setError(message),
    });

    localStreamRef.current = localStream;
    useEffect(() => { setChatDraft(""); setChatError(false); }, [consultationId]);

    useEffect(() => {
      if (!isDev || !devicesOpen) return;
      let cancelled = false;
      void (async () => {
        try {
          const d = await listDevices();
          if (cancelled) return;
          setCameras(d.cameras);
          setMicrophones(d.microphones);
          if (!selectedCam && d.cameras[0]?.deviceId) {
            setSelectedCam(d.cameras[0].deviceId);
          }
          if (!selectedMic && d.microphones[0]?.deviceId) {
            setSelectedMic(d.microphones[0].deviceId);
          }
        } catch {
          /* ignore */
        }
      })();
      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [devicesOpen, isDev]);

    useEffect(() => {
      let cancelled = false;
      setError(null);
      setMediaReady(false);

      if (!guestCall) {
        if (loading) {
          return () => {
            cancelled = true;
            endCall({ reason: "effect_cleanup" });
          };
        }
        if (!user) {
          return () => {
            cancelled = true;
            endCall({ reason: "effect_cleanup" });
          };
        }
      }

      void (async () => {
        try {
          await startCall();
          if (!cancelled) {
            /* mediaReady lo fija el efecto que observa localStream */
          }
        } catch (e) {
          if (!cancelled) {
            setError(humanizeCallError(e));
          }
        }
      })();
      return () => {
        cancelled = true;
        endCall({ reason: "effect_cleanup" });
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps -- startCall/endCall dependen de muchos refs internos del hook
    }, [consultationId, guestCall, loading, user]);

    useEffect(() => {
      if (localStream) {
        setMediaReady(true);
      } else {
        setMediaReady(false);
      }
    }, [localStream]);

    useEffect(() => {
      if (process.env.NODE_ENV === "development") {
        logVideo.debug("connection quality", { connectionQuality });
      }
    }, [connectionQuality]);

    useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
      };
    }, []);

    const stopMediaRecorderIfActive = useCallback(() => {
      const r = mediaRecorderRef.current;
      if (r && (r.state === "recording" || r.state === "paused")) {
        try {
          r.stop();
        } catch {
          /* ya inactivo */
        }
      }
    }, []);

    const startRecordingInternal = useCallback(() => {
      if (!enableCallRecording) return;
      const existing = mediaRecorderRef.current;
      if (existing && existing.state === "recording") return;

      const local = localStreamRef.current;
      if (!local) {
        logger.warn("[VideoCall] recording: sin stream local");
        return;
      }
      const remote = remoteStreamRef.current;
      const combined = new MediaStream([
        ...local.getTracks(),
        ...(remote?.getTracks() ?? []),
      ]);

      recordingChunksRef.current = [];
      const mimeType = pickWebmMimeType();
      let recorder: MediaRecorder;
      try {
        recorder = MediaRecorder.isTypeSupported(mimeType)
          ? new MediaRecorder(combined, { mimeType })
          : new MediaRecorder(combined);
      } catch (e) {
        logger.warn("[VideoCall] MediaRecorder no disponible", e);
        return;
      }

      recorder.ondataavailable = (ev) => {
        if (ev.data?.size > 0) {
          recordingChunksRef.current.push(ev.data);
        }
      };

      recorder.onerror = (ev) => {
        logger.error("[VideoCall] MediaRecorder error", ev);
      };

      recorder.onstop = () => {
        const chunks = recordingChunksRef.current;
        recordingChunksRef.current = [];
        const blobType = recorder.mimeType || "video/webm";
        const blob = new Blob(chunks, { type: blobType });

        if (mountedRef.current && typeof document !== "undefined") {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `heydoctor-call-${consultationId}-${Date.now()}.webm`;
          a.rel = "noopener";
          a.click();
          URL.revokeObjectURL(url);
        }
        mediaRecorderRef.current = null;
        if (mountedRef.current) {
          setIsRecording(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(1000);
      setIsRecording(true);
    }, [consultationId, enableCallRecording]);

    const stopRecordingInternal = useCallback(() => {
      if (!enableCallRecording) return;
      stopMediaRecorderIfActive();
    }, [enableCallRecording, stopMediaRecorderIfActive]);

    useImperativeHandle(
      ref,
      () => ({
        startRecording: () => {
          if (!enableCallRecording) return;
          startRecordingInternal();
        },
        stopRecording: () => {
          if (!enableCallRecording) return;
          stopRecordingInternal();
        },
      }),
      [enableCallRecording, startRecordingInternal, stopRecordingInternal],
    );

    useEffect(() => {
      if (typeof document === "undefined" || !mediaReady) return;
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }, [mediaReady]);

    useEffect(() => {
      if (typeof window === "undefined") return;

      const root = document.documentElement;
      const previous = root.style.getPropertyValue("--app-vh");

      const setVh = () => {
        root.style.setProperty("--app-vh", `${window.innerHeight}px`);
      };

      setVh();
      window.addEventListener("resize", setVh);
      window.addEventListener("orientationchange", setVh);
      document.addEventListener("visibilitychange", setVh);

      return () => {
        window.removeEventListener("resize", setVh);
        window.removeEventListener("orientationchange", setVh);
        document.removeEventListener("visibilitychange", setVh);
        if (previous) {
          root.style.setProperty("--app-vh", previous);
        } else {
          root.style.removeProperty("--app-vh");
        }
      };
    }, []);

    useLayoutEffect(() => {
      const el = localVideoRef.current;
      logVideo.info("local_video_ref_status", {
        event: "local_video_ref_status",
        refPresent: Boolean(el),
        mediaReady,
        streamPresent: Boolean(localStream),
      });
      if (!el) return;
      logVideo.info("local_video_element_mounted", {
        event: "local_video_element_mounted",
        mediaReady,
        streamPresent: Boolean(localStream),
      });
      return attachVideoPlaybackDiagnostics(el, localStream, "local", logVideo);
    }, [localStream, mediaReady]);

    useLayoutEffect(() => {
      const el = remoteVideoRef.current;
      if (!el) return;
      return attachVideoPlaybackDiagnostics(
        el,
        remoteStream,
        "remote",
        logVideo,
      );
    }, [remoteStream]);

    useEffect(() => {
      if (!isDev) return;
      logVideo.debug("webrtc_stream_diagnostics", {
        event: "webrtc_stream_diagnostics",
        local: streamTrackCounts(localStream),
        remote: streamTrackCounts(remoteStream),
        localPresent: Boolean(localStream),
        remotePresent: Boolean(remoteStream),
      });
    }, [isDev, localStream, remoteStream]);

    useEffect(() => {
      remoteStreamRef.current = remoteStream;
    }, [remoteStream]);

    useEffect(() => {
      const v = localStream?.getVideoTracks()[0];
      const a = localStream?.getAudioTracks()[0];
      if (v) setCamOn(v.enabled);
      if (a) setMicOn(a.enabled);
    }, [localStream]);

    const displayTitle =
      callChrome.title?.trim() ||
      (peerDisplayName?.trim()
        ? `Teleconsulta · ${peerDisplayName.trim()}`
        : "Teleconsulta");

    const hasRemoteLive = useMemo(
      () =>
        !!remoteStream &&
        remoteStream.getTracks().some((t) => t.readyState === "live"),
      [remoteStream],
    );

    const isConnectingPhase = useMemo(() => {
      if (hasRemoteLive) return false;
      if (connectionState === "connecting") return true;
      if (iceConnectionState === "checking") return true;
      if (
        remoteStream &&
        !remoteStream.getTracks().some((t) => t.readyState === "live")
      ) {
        return true;
      }
      return false;
    }, [hasRemoteLive, connectionState, iceConnectionState, remoteStream]);

    const remoteOverlayMessage = isConnectingPhase
      ? "Conectando..."
      : "Esperando al otro participante...";

    useEffect(() => {
      const hasRemote =
        !!remoteStream &&
        remoteStream.getTracks().some((t) => t.readyState === "live");
      const inCall = connectionState === "connected" && hasRemote && !error;
      if (inCall && !prevInCallRef.current) {
        safeVibrate([35, 40, 35]);
      } else if (
        !inCall &&
        prevInCallRef.current &&
        (connectionState === "disconnected" ||
          connectionState === "failed" ||
          iceConnectionState === "disconnected" ||
          iceConnectionState === "failed")
      ) {
        safeVibrate(55);
      }
      prevInCallRef.current = inCall;
    }, [connectionState, iceConnectionState, remoteStream, error]);

    useEffect(() => {
      if (!isMobile || !mediaReady || typeof document === "undefined") {
        return;
      }
      if (typeof window === "undefined") {
        return;
      }
      const node = mobileShellRef.current;
      if (!node?.requestFullscreen) {
        return;
      }

      let cancelled = false;
      const tid = window.setTimeout(() => {
        if (cancelled) return;
        void (async () => {
          try {
            if (document.fullscreenElement == null) {
              await node.requestFullscreen({ navigationUI: "hide" });
            }
          } catch {
            /* sin gesto o política del navegador */
          }
        })();
      }, 500);

      return () => {
        cancelled = true;
        window.clearTimeout(tid);
        if (document.fullscreenElement === node) {
          void document.exitFullscreen?.().catch(() => {});
        }
      };
    }, [isMobile, mediaReady, consultationId]);

    useEffect(() => {
      return () => {
        if (typeof document === "undefined") return;
        const nodes = [mobileShellRef.current].filter(
          Boolean,
        ) as HTMLDivElement[];
        const fs = document.fullscreenElement;
        if (fs && nodes.includes(fs as HTMLDivElement)) {
          void document.exitFullscreen?.().catch(() => {});
        }
      };
    }, []);

    const toggleMic = () => {
      const stream = localStreamRef.current;
      const audio = stream?.getAudioTracks()[0];
      if (!audio) return;
      audio.enabled = !audio.enabled;
      setMicOn(audio.enabled);
    };

    const toggleCam = () => {
      const stream = localStreamRef.current;
      const video = stream?.getVideoTracks()[0];
      if (!video) return;
      video.enabled = !video.enabled;
      setCamOn(video.enabled);
      void localVideoRef.current?.play().catch(() => {});
    };

    const handleEnd = async () => {
      if (endRoomPendingRef.current) return;
      if (!guestCall && isInitiator) {
        if (!window.confirm("¿Finalizar la videollamada para ambos participantes? La ficha clínica quedará disponible para documentar y firmar.")) return;
        endRoomPendingRef.current = true;
        setEndingRoom(true);
        setEndRoomError(null);
        try { await endRoom(); }
        catch (error) {
          setEndRoomError(error instanceof Error ? error.message : "No se confirmó el cierre de la sala.");
          return;
        } finally { endRoomPendingRef.current = false; setEndingRoom(false); }
      }
      stopMediaRecorderIfActive();
      endCall({ reason: "hangup" });
      onEndCall();
    };

    const handleToggleScreenShare = useCallback(() => {
      if (!canShareScreen) return;
      if (screenSharing) {
        void stopScreenShare();
      } else {
        void startScreenShare();
      }
    }, [canShareScreen, screenSharing, startScreenShare, stopScreenShare]);

    const handleChatToggle = useCallback(() => {
      setChatPanelOpen((v) => !v);
    }, []);

    if (!guestCall && loading) {
      return (
        <div
          className="flex min-h-0 flex-1 flex-col items-center justify-center bg-transparent text-gray-400"
          aria-busy="true"
        >
          <p className="m-0">Preparando sesión…</p>
        </div>
      );
    }
    if (!guestCall && !user) {
      return (
        <div className="flex min-h-0 flex-1 flex-col justify-center p-6 text-red-200">
          <p>Inicia sesión para usar la videollamada.</p>
          <button type="button" onClick={onEndCall} className="mt-3">
            Volver
          </button>
        </div>
      );
    }

    if (!mediaReady && !error) {
      return (
        <div
          className="flex min-h-0 flex-1 flex-col items-center justify-center bg-transparent text-gray-400"
          aria-busy="true"
        >
          <p className="m-0">Preparando…</p>
        </div>
      );
    }

    if (roomEnded) {
      return (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 p-6 text-center text-white" role="status">
          <h2 className="text-xl font-semibold">Videollamada finalizada</h2>
          <p>El médico ha finalizado la comunicación audiovisual. Gracias por utilizar HeyDoctor.</p>
          <button type="button" onClick={onEndCall} className="rounded bg-teal-600 px-4 py-2">Salir</button>
        </div>
      );
    }

    if (!mediaReady && error) {
      return (
        <div className="flex min-h-0 flex-1 flex-col justify-center p-6 text-red-700">
          <p>{error}</p>
          <button type="button" onClick={onEndCall} className="mt-3">
            Volver
          </button>
        </div>
      );
    }

    const chatPanelEl = chatPanelOpen ? (
      <div
        style={chatSidePanelStyle}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Chat de consulta"
      >
        <h2 className="text-base font-semibold text-white">Chat en vivo</h2>
        <p className="mt-2 text-xs text-slate-300" role="status">
          {liveChat.ready ? "Canal de texto conectado" : "Esperando conexión de chat…"}
        </p>
        <p className="mt-2 text-xs text-slate-300">
          Mensajes temporales durante la llamada. No se incorporan a la ficha clínica.
        </p>
        <div role="log" aria-label="Mensajes de la teleconsulta" aria-live="polite" className="mt-3 max-h-[45dvh] min-h-20 overflow-y-auto space-y-2">
          {liveChat.messages.map(m => (
            <div key={(m.mine ? "mine-" : "peer-") + m.id} className={m.mine ? "rounded bg-teal-800 p-2 text-white" : "rounded bg-slate-700 p-2 text-white"}>
              <p className="text-xs font-semibold">{m.mine ? "Tú" : "Otro participante"}</p>
              <p className="whitespace-pre-wrap break-words text-sm">{m.text}</p>
              {m.mine && <p className="text-xs text-slate-200">{m.confirmed ? "Recibido" : "Sin confirmar recepción"}</p>}
            </div>
          ))}
        </div>
        <form className="mt-3 flex flex-col gap-2" onSubmit={e => {
          e.preventDefault();
          if (sendLiveChat(chatDraft)) { setChatDraft(""); setChatError(false); }
          else setChatError(true);
        }}>
          <textarea aria-label="Mensaje" placeholder="Escribe un mensaje…" maxLength={1000} value={chatDraft}
            onChange={e => setChatDraft(e.target.value)} className="rounded bg-white p-2 text-sm text-slate-900" rows={3} />
          <button type="submit" disabled={!liveChat.ready || !chatDraft.trim()} className="rounded bg-teal-600 p-2 text-white disabled:opacity-50">Enviar</button>
          {chatError && <p role="alert" className="text-xs text-red-200">No se pudo enviar. Comprueba la conexión.</p>}
        </form>
        <button
          type="button"
          className="premium-tap"
          onClick={() => setChatPanelOpen(false)}
          style={{
            marginTop: 16,
            padding: "10px 16px",
            borderRadius: 12,
            border: "none",
            background: "rgba(255,255,255,0.12)",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Cerrar
        </button>
      </div>
    ) : null;

    const errorBannerEl =
      (error || endRoomError) && mediaReady ? (
        <div
          className="absolute left-3 right-3 top-[max(env(safe-area-inset-top),12px)] z-[7] rounded-lg bg-red-900/90 px-3 py-2 text-center text-xs text-red-100 sm:left-4 sm:right-4"
          role="alert"
        >
          {endRoomError || error}
        </div>
      ) : null;

    const videoPillClass =
      "pointer-events-none absolute bottom-3 left-3 z-[2] rounded-full bg-black/60 px-3 py-1 text-sm font-medium text-white";

    const iconClass =
      "pointer-events-none h-5 w-5 shrink-0 stroke-white text-white";

    return (
      <div
        ref={mobileShellRef}
        data-call-recording={isRecording ? "true" : "false"}
        data-call-variant="reference-dual-layout"
        className="flex min-h-0 w-full flex-1 touch-manipulation flex-col"
        role="dialog"
        aria-label={displayTitle}
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-hd-border-subtle bg-hd-surface-chrome px-4 py-3 pt-[max(env(safe-area-inset-top),12px)] shadow-hd-1">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo markOnly markSize={28} className="shrink-0" />
            <Link
              href={callChrome.backHref}
              className="premium-tap shrink-0 text-[15px] font-semibold text-primary no-underline hover:text-primaryMid"
            >
              ← {callChrome.backLabel}
            </Link>
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
            <h1
              className="m-0 min-w-0 truncate text-right text-[15px] font-semibold text-primaryDark"
              style={{ fontFamily: "Montserrat, sans-serif" }}
            >
              {displayTitle}
            </h1>
            <div className="pointer-events-none shrink-0">
              <ConnectionQualityBadge
                quality={connectionQuality}
                showWhenIdle
              />
            </div>
            {isDev ? (
              <button
                type="button"
                onClick={() => setDevicesOpen((v) => !v)}
                className="premium-tap ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full border border-primary/20 bg-primaryLight text-primary hover:bg-primaryLight/80"
                aria-label="Ajustes de dispositivos (dev)"
                title="Ajustes de dispositivos (dev)"
              >
                <Settings className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>
        </header>

        <div className="relative flex min-h-0 flex-1 flex-col bg-primaryDark">
          <div className="relative z-0 flex min-h-0 flex-1 flex-col gap-4 p-4 md:flex-row">
            <div className="relative min-h-[200px] min-w-0 flex-1 overflow-hidden rounded-2xl bg-black md:min-h-0">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover [transform:scaleX(-1)]"
              />
              <span className={videoPillClass}>Tú</span>
              {!camOn ? (
                <div className="pointer-events-none absolute inset-0 z-[1] flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-slate-900/90 to-black/90">
                  <VideoOff className="h-8 w-8 text-slate-200/90" aria-hidden />
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-200/70">
                    Cámara apagada
                  </span>
                </div>
              ) : null}
            </div>

            <div className="relative min-h-[200px] min-w-0 flex-1 overflow-hidden rounded-2xl bg-black md:min-h-0">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
              />
              {!remoteStream ? (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-gray-400">
                  <span>Esperando al otro participante...</span>
                </div>
              ) : !hasRemoteLive ? (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-gray-400">
                  <span
                    key={remoteOverlayMessage}
                    className="call-status-enter videocall-remote-overlay-text px-4 text-center text-base font-medium"
                  >
                    {remoteOverlayMessage}
                  </span>
                </div>
              ) : null}
              <span className={videoPillClass}>Remoto</span>
            </div>
          </div>

          {chatPanelEl}
          {errorBannerEl}

          <div
            className="pointer-events-auto absolute bottom-6 left-1/2 z-[235] flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 touch-manipulation items-center gap-3 rounded-full bg-[#111827]/90 px-4 py-3 shadow-lg backdrop-blur-md sm:bottom-8"
            style={{
              paddingBottom: "max(12px, env(safe-area-inset-bottom, 0px))",
            }}
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleCam();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className={`relative z-10 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-white premium-tap ${camOn ? "bg-primary" : "bg-gray-500"}`}
                aria-pressed={!camOn}
                aria-label={camOn ? "Apagar cámara" : "Encender cámara"}
              >
                {camOn ? (
                  <Video className={iconClass} strokeWidth={2} aria-hidden />
                ) : (
                  <VideoOff className={iconClass} strokeWidth={2} aria-hidden />
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleMic();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className={`relative z-10 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-white premium-tap ${micOn ? "bg-primary" : "bg-gray-500"}`}
                aria-pressed={!micOn}
                aria-label={micOn ? "Silenciar micrófono" : "Activar micrófono"}
              >
                {micOn ? (
                  <Mic className={iconClass} strokeWidth={2} aria-hidden />
                ) : (
                  <MicOff className={iconClass} strokeWidth={2} aria-hidden />
                )}
              </button>
              {canShareScreen ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleToggleScreenShare();
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="relative z-10 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-white premium-tap"
                  aria-pressed={screenSharing}
                  aria-label={
                    screenSharing
                      ? "Dejar de compartir pantalla"
                      : "Compartir pantalla"
                  }
                >
                  <Monitor className={iconClass} strokeWidth={2} aria-hidden />
                </button>
              ) : null}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleChatToggle();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="relative z-10 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-white premium-tap"
                aria-pressed={chatPanelOpen}
                aria-label="Chat"
              >
                <MessageCircle
                  className={iconClass}
                  strokeWidth={2}
                  aria-hidden
                />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  void handleEnd();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="relative z-10 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-red-500 text-white premium-tap"
                disabled={endingRoom}
                aria-label={endingRoom ? "Finalizando llamada" : "Finalizar llamada"}
              >
                <PhoneOff className={iconClass} strokeWidth={2} aria-hidden />
              </button>
              {isDev ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void recoverCamera();
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="relative z-10 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-600 text-white premium-tap"
                  aria-label="Recuperar cámara (dev)"
                  title="Recuperar cámara (dev)"
                >
                  <RefreshCcw
                    className={iconClass}
                    strokeWidth={2}
                    aria-hidden
                  />
                </button>
              ) : null}
            </div>
          </div>

          {isDev && devicesOpen ? (
            <div className="pointer-events-auto absolute right-4 top-16 z-[240] w-[min(92vw,380px)] rounded-2xl border border-slate-700/40 bg-[#0B0F14]/95 p-4 text-slate-100 shadow-2xl backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="text-sm font-semibold">DEV: Dispositivos</div>
                <button
                  type="button"
                  onClick={() => setDevicesOpen(false)}
                  className="premium-tap rounded-lg bg-slate-700/50 px-3 py-1 text-xs font-semibold"
                >
                  Cerrar
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="mb-1 opacity-80">Cámara</div>
                  <select
                    value={selectedCam}
                    onChange={(e) => setSelectedCam(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
                  >
                    {cameras.map((d) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label || `Cámara ${d.deviceId.slice(0, 6)}…`}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedCam) void switchCamera(selectedCam);
                    }}
                    className="premium-tap mt-2 w-full rounded-lg bg-primary px-3 py-2 font-semibold text-white"
                  >
                    Aplicar cámara
                  </button>
                </div>

                <div>
                  <div className="mb-1 opacity-80">Micrófono</div>
                  <select
                    value={selectedMic}
                    onChange={(e) => setSelectedMic(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
                  >
                    {microphones.map((d) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label || `Mic ${d.deviceId.slice(0, 6)}…`}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedMic) void switchMicrophone(selectedMic);
                    }}
                    className="premium-tap mt-2 w-full rounded-lg bg-primary px-3 py-2 font-semibold text-white"
                  >
                    Aplicar micrófono
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void listDevices().then((d) => {
                      setCameras(d.cameras);
                      setMicrophones(d.microphones);
                    });
                  }}
                  className="premium-tap w-full rounded-lg bg-slate-700/60 px-3 py-2 font-semibold text-slate-100"
                >
                  Recargar lista
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    );
  },
);

VideoCall.displayName = "VideoCall";

const chatSidePanelStyle: React.CSSProperties = {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  width: "min(360px, 92vw)",
  zIndex: 240,
  padding:
    "max(env(safe-area-inset-top), 20px) 20px max(env(safe-area-inset-bottom), 20px)",
  boxSizing: "border-box",
  background: "rgba(11,17,32,0.94)",
  borderLeft: "1px solid rgba(255,255,255,0.08)",
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
};
