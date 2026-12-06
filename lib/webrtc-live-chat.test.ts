import assert from "node:assert/strict";
import { test } from "node:test";
import { LiveCallChat, EMPTY_LIVE_CHAT, type LiveChatState } from "./webrtc-live-chat";

class FakeChannel extends EventTarget {
  readyState = "open";
  bufferedAmount = 0;
  peer?: FakeChannel;
  sent: string[] = [];
  send(data: string) { this.sent.push(data); const peer = this.peer; queueMicrotask(() => peer?.dispatchEvent(new MessageEvent("message", { data }))); }
  close() { this.readyState = "closed"; this.dispatchEvent(new Event("close")); }
  inject(data: string) { this.dispatchEvent(new MessageEvent("message", { data })); }
}
function pair() {
  const a = new FakeChannel(), b = new FakeChannel();
  a.peer = b; b.peer = a;
  let sa: LiveChatState = EMPTY_LIVE_CHAT, sb: LiveChatState = EMPTY_LIVE_CHAT;
  const doctor = new LiveCallChat(a as unknown as RTCDataChannel, s => { sa = s; });
  const patient = new LiveCallChat(b as unknown as RTCDataChannel, s => { sb = s; });
  return {a,b,doctor,patient,sa:()=>sa,sb:()=>sb};
}
const flush = () => new Promise<void>(resolve => setImmediate(resolve));
test("doctor and guest exchange text and acknowledge actual receipt", async () => {
  const p = pair();
  assert.equal(p.doctor.send("before join"), false);
  p.doctor.authorize(true); p.patient.authorize(true);
  assert.equal(p.doctor.send("Hola paciente"), true);
  assert.equal(p.sa().messages[0].confirmed, false);
  await flush();
  assert.equal(p.sb().messages[0].text, "Hola paciente");
  assert.equal(p.sa().messages[0].confirmed, true);
  assert.equal(p.patient.send("Hola doctor"), true);
  await flush();
  assert.equal(p.sa().messages[1].text, "Hola doctor");
  assert.equal(p.sb().messages[1].confirmed, true);
  p.doctor.dispose(); p.patient.dispose();
});
test("denies prejoin, disconnected, malformed, oversized and duplicate traffic", async () => {
  const p = pair();
  const packet = JSON.stringify({v:1,type:"text",id:"11111111-1111-4111-8111-111111111111",text:"test"});
  p.b.inject(packet);
  assert.equal(p.sb().messages.length,0);
  p.patient.authorize(true); p.doctor.authorize(true);
  p.b.inject("not json");
  p.b.inject(JSON.stringify({v:1,type:"text",id:"11111111-1111-4111-8111-111111111111",text:"x".repeat(1001)}));
  p.b.inject(packet); p.b.inject(packet);
  assert.equal(p.sb().messages.length,1);
  assert.equal(p.doctor.send("x".repeat(1001)),false);
  p.doctor.authorize(false);
  assert.equal(p.doctor.send("offline"),false);
  p.doctor.authorize(true);
  p.a.close();
  assert.equal(p.sa().ready,false);
  assert.equal(p.doctor.send("closed"),false);
  p.doctor.dispose(); p.patient.dispose();
  await flush();
});
test("hangup removes listeners, disables channel and clears in-memory text", async () => {
  const p = pair(); p.doctor.authorize(true); p.patient.authorize(true);
  p.doctor.send("temporary"); await flush();
  p.patient.dispose();
  assert.deepEqual(p.sb(), EMPTY_LIVE_CHAT);
  assert.equal(p.patient.send("after close"),false);
  p.b.inject(p.a.sent[0]);
  assert.deepEqual(p.sb(), EMPTY_LIVE_CHAT);
  p.doctor.dispose();
});
