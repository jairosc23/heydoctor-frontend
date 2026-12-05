// Standalone frontend media regression: real component, hook, Socket.IO client and
// Chromium RTP. The loopback signaling fixture relays only this two-peer test room.
const { build } = require("esbuild");
const { chromium } = require("playwright");
// NODE_PATH may point to the backend's installed node_modules (Socket.IO server).
const { Server } = require("socket.io");
const http = require("node:http");
const assert = require("node:assert/strict");
const { setTimeout: sleep } = require("node:timers/promises");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const room = "local-av-test";

async function bundle() {
  const substitutes = {
    "@/lib/context/AuthContext":
      'const user={id:"doctor"};export const useAuth=()=>({user,loading:false})',
    "@/lib/auth-client":
      'export const ensureAccessToken=async()=>true,getAccessToken=()=>"fixture"',
    "@/lib/api-base": "export const getBackendOrigin=()=>location.origin",
    "@/lib/fetch-webrtc-ice-servers":
      "export const fetchWebrtcIceServers=async()=>({iceServers:[]})",
    "@/lib/webrtc-observability":
      "export const reportWebrtcFailure=async()=>{},reportWebrtcResilienceMetric=async()=>{},reportWebrtcState=async()=>{}",
    "@/lib/send-webrtc-metrics": "export const sendCallMetrics=async()=>{}",
    "@/lib/webrtc-recording-api":
      "export const requestRecordingStart=async()=>{},requestRecordingStop=async()=>{}",
    "@/components/branding": "export const BrandLogo=()=>null",
    "next/link": "export default ()=>null",
  };
  return (
    await build({
      absWorkingDir: root,
      stdin: {
        resolveDir: root,
        loader: "tsx",
        contents: `
    import React from 'react';import {createRoot} from 'react-dom/client';
    import {VideoCall} from './components/VideoCall';import {setGuestSignalingToken} from './lib/guest-signaling-memory';
    const guest=location.search==='?patient';if(guest)setGuestSignalingToken('fixture','local-av-test');
    createRoot(document.body.appendChild(document.createElement('div'))).render(<VideoCall
      guestCall={guest} isInitiator={!guest} consultationId="local-av-test" onEndCall={()=>{}}
      callChrome={{backHref:'/',backLabel:'Back'}}/>);`,
      },
      bundle: true,
      write: false,
      define: { "process.env.NODE_ENV": '"production"', "process.env": "{}" },
      jsx: "automatic",
      plugins: [
        {
          name: "lab-boundaries",
          setup(b) {
            b.onResolve({ filter: /.*/ }, (a) =>
              Object.hasOwn(substitutes, a.path)
                ? { path: a.path, namespace: "lab" }
                : undefined,
            );
            b.onLoad({ filter: /.*/, namespace: "lab" }, (a) => ({
              contents: substitutes[a.path],
            }));
          },
        },
      ],
    })
  ).outputFiles[0].contents;
}

async function run() {
  const js = await bundle();
  const server = http.createServer((req, res) => {
    if (req.url === "/bundle.js") {
      res.setHeader("Content-Type", "application/javascript");
      res.end(js);
    } else
      res.end('<!doctype html><body><script src="/bundle.js"></script></body>');
  });
  const signaling = new Server(server);
  const ns = signaling.of("/webrtc"),
    events = {};
  ns.on("connection", (sock) => {
    sock.on("join-consultation", ({ consultationId }, ack) => {
      assert.equal(consultationId, room);
      sock.join(room);
      ack({ ok: true });
      events.join = (events.join || 0) + 1;
      ns.to(room).emit("room-state", {
        consultationId: room,
        peerCount: ns.adapter.rooms.get(room).size,
      });
    });
    for (const name of ["offer", "answer", "ice-candidate"]) {
      sock.on(name, (data) => {
        events[name] = (events[name] || 0) + 1;
        if (sock.rooms.has(room))
          sock.to(room).emit(name, { ...data, fromUserId: sock.id });
      });
    }
  });
  const heartbeat = setInterval(() => ns.to(room).emit("call-access-renewed", {consultationId:room}), 5000);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: [
        "--allow-loopback-in-peer-connection",
        "--disable-features=WebRtcHideLocalIpsWithMdns",
        "--use-fake-device-for-media-stream",
        "--use-fake-ui-for-media-stream",
        "--autoplay-policy=no-user-gesture-required",
        "--disable-background-timer-throttling",
        "--disable-renderer-backgrounding",
      ],
    });
    const pages = [];
    for (const role of ["doctor", "patient"]) {
      const ctx = await browser.newContext({
        permissions: ["camera", "microphone"],
      });
      await ctx.addInitScript(() => {
        window.peers = [];
        const Native = window.RTCPeerConnection;
        window.RTCPeerConnection = class extends Native {
          constructor(...a) {
            super(...a);
            window.peers.push(this);
          }
        };
      });
      const p = await ctx.newPage();
      pages.push(p);
      p.on("pageerror", (e) => console.error("browser error", e.message));
      await p.goto("http://127.0.0.1:" + server.address().port + "/?" + role);
      await p.getByRole("button", { name: "Apagar cámara" }).waitFor();
    }
    const snapshot = () =>
      Promise.all(
        pages.map((p) =>
          p.evaluate(async () => {
            const pc = window.peers.at(-1),
              stats = await pc.getStats(),
              rows = [...stats.values()];
            const read = (type, kind, metric) =>
              rows
                .filter((s) => s.type === type + "-rtp" && s.kind === kind)
                .reduce((n, s) => n + (s[metric] || 0), 0);
            const video = pc
              .getTransceivers()
              .find((t) => t.receiver.track.kind === "video");
            const element = document.querySelectorAll("video")[1];
            const canvas = document.createElement("canvas");
            canvas.width = 16;
            canvas.height = 16;
            const g = canvas.getContext("2d");
            g.drawImage(element, 0, 0, 16, 16);
            const pixels = g.getImageData(0, 0, 16, 16).data;
            let bright = 0;
            for (let n = 0; n < pixels.length; n += 4)
              if (pixels[n] + pixels[n + 1] + pixels[n + 2] > 140) bright++;
            const transport = rows.find(
              (s) => s.type === "transport" && s.selectedCandidatePairId,
            );
            const pair =
              transport && stats.get(transport.selectedCandidatePairId);
            return {
              bright,
              selected: pair?.state,
              localType:
                pair && stats.get(pair.localCandidateId)?.candidateType,
              remoteType:
                pair && stats.get(pair.remoteCandidateId)?.candidateType,
              receiver: video?.receiver.track.readyState,
              audioSender: pc
                .getSenders()
                .find((s) => s.track?.kind === "audio")?.track.enabled,
              direction: video?.currentDirection,
              pcs: window.peers.length,
              ice: pc.iceConnectionState,
              signal: pc.signalingState,
              mid: video?.mid,
              send: video?.sender.track?.enabled ?? null,
              audio: read("inbound", "audio", "packetsReceived"),
              energy: read("inbound", "audio", "totalAudioEnergy"),
              frames: read("inbound", "video", "framesDecoded"),
              out: read("outbound", "video", "framesEncoded"),
              playback:
                document.querySelectorAll("video")[1]?.getVideoPlaybackQuality()
                  .totalVideoFrames || 0,
            };
          }),
        ),
      );
    for (const p of pages)
      await p.waitForFunction(
        () => window.peers.at(-1)?.connectionState === "connected",
        null,
        { timeout: 25000 },
      );
    let before = await snapshot();
    const baseline = before;
    async function check(ms, paused = -1) {
      await sleep(ms);
      const next = await snapshot();
      for (let i = 0; i < 2; i++) {
        const a = before[i],
          b = next[i];
        assert.equal(b.pcs, baseline[i].pcs);
        assert.equal(b.mid, baseline[i].mid);
        assert.ok(["connected", "completed"].includes(b.ice));
        assert.equal(b.signal, "stable");
        assert.equal(b.selected, "succeeded");
        assert.equal(b.direction, "sendrecv");
        assert.equal(b.receiver, "live");
        assert.equal(b.audioSender, true);
        assert.ok(b.audio > a.audio && b.energy > a.energy, "audio " + i);
        if (i !== paused)
          assert.ok(
            b.send && b.out > a.out,
            "outgoing video " + i + " " + JSON.stringify(b),
          );
        if (1 - i !== paused)
          assert.ok(
            b.frames > a.frames && b.playback > a.playback && b.bright > 0,
            "incoming video " + i,
          );
      }
      before = next;
    }
    await check(1600);
    if (process.argv.includes("--close")) {
      for (const page of pages) await page.evaluate(() => {
        window.closingTracks = window.peers.at(-1).getSenders().map(s => s.track).filter(Boolean);
      });
      ns.to(room).emit("call-ended", {consultationId:room});
      for (const page of pages) {
        await page.waitForFunction(() => window.peers.at(-1).connectionState === "closed"
          && ["audio","video"].every(kind => window.closingTracks.some(t => t.kind === kind && t.readyState === "ended")));
      }
      console.log(JSON.stringify({participants:2, audioPacketDeltas:before.map((b,i)=>b.audio-baseline[i].audio),
        decodedFrameDeltas:before.map((b,i)=>b.frames-baseline[i].frames), closedPeerConnections:2, endedCaptureTracks:4}));
      return;
    }
    for (let i = 0; i < 2; i++)
      for (let cycle = 1; cycle <= 10; cycle++) {
        await pages[i].getByRole("button", { name: "Apagar cámara" }).click();
        if (cycle === 1) {
          for (let n = 0; n < 5; n++) await check(3400, i);
        } else await check(1100, i);
        assert.equal(before[i].send, false, "muted sender detached");
        await pages[i].getByRole("button", { name: "Encender cámara" }).click();
        await check(1600);
        console.log("toggle", i, cycle);
      }
    assert.equal(events.join, 2);
    assert.equal(events.offer, 1);
    assert.equal(events.answer, 1);
    const stableStart = before;
    let intervals = 0;
    const start = performance.now();
    while (performance.now() - start < 300000) {
      await check(5000);
      intervals++;
    }
    console.log(
      JSON.stringify({
        durationMs: Math.round(performance.now() - start),
        intervals,
        baseline,
        stableStart,
        final: before,
        events,
      }),
    );
    // Interrupt signaling and wait for the application's automatic ICE restart.
    const offers = events.offer,
      answers = events.answer,
      joins = events.join;
    const socket = [...ns.sockets.values()][0];
    socket.conn.close();
    for (
      let n = 0;
      n < 30 && (events.answer === answers || events.join === joins);
      n++
    )
      await sleep(1000);
    assert.ok(
      events.join > joins && events.offer > offers && events.answer > answers,
      "missing rejoin or renegotiation",
    );
    await check(2500);
    console.log("reconnection", JSON.stringify(events));
  } finally {
    await browser?.close();
    clearInterval(heartbeat);
    signaling.close();
    server.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
