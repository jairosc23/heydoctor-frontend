// Live, encounter-scoped text over the authenticated WebRTC peer connection.
// No server log, storage, attachments, staff cookie or clinical-record fallback.
export type LiveChatMessage = {
  id: string; text: string; mine: boolean; confirmed: boolean;
};
export type LiveChatState = { ready: boolean; messages: LiveChatMessage[] };
export const EMPTY_LIVE_CHAT: LiveChatState = { ready: false, messages: [] };
const MAX_TEXT = 1000;
const MAX_MESSAGES = 100;
const ID = /^[0-9a-f-]{36}$/i;

export class LiveCallChat {
  private authorized = false;
  private disposed = false;
  private messages: LiveChatMessage[] = [];
  private seen = new Set<string>();
  private recent: number[] = [];

  constructor(private channel: RTCDataChannel, private publish: (state: LiveChatState) => void) {
    channel.addEventListener("open", this.changed);
    channel.addEventListener("close", this.changed);
    channel.addEventListener("error", this.changed);
    channel.addEventListener("message", this.receive);
    this.changed();
  }

  private ready() {
    return !this.disposed && this.authorized && this.channel.readyState === "open";
  }

  private changed = () => {
    if (!this.disposed) this.publish({ ready: this.ready(), messages: [...this.messages] });
  };

  authorize(value: boolean) {
    if (this.disposed) return;
    this.authorized = value;
    this.changed();
  }

  private append(message: LiveChatMessage) {
    this.messages = [...this.messages, message].slice(-MAX_MESSAGES);
  }

  send(input: string): boolean {
    const text = input.trim();
    if (!this.ready() || !text || text.length > MAX_TEXT || this.channel.bufferedAmount > 65536) return false;
    const id = crypto.randomUUID();
    try {
      this.channel.send(JSON.stringify({ v: 1, type: "text", id, text }));
    } catch { return false; }
    this.append({ id, text, mine: true, confirmed: false });
    this.changed();
    return true;
  }

  private receive = (event: MessageEvent) => {
    if (!this.ready() || typeof event.data !== "string" || event.data.length > 8192) return;
    const now = Date.now();
    this.recent = this.recent.filter(t => now - t < 1000);
    if (this.recent.length >= 20) return;
    this.recent.push(now);
    try {
      const p = JSON.parse(event.data);
      if (!p || p.v !== 1 || typeof p.id !== "string" || !ID.test(p.id)) return;
      if (p.type === "ack") {
        this.messages = this.messages.map(m => m.mine && m.id === p.id ? { ...m, confirmed: true } : m);
        this.changed();
        return;
      }
      if (p.type !== "text" || typeof p.text !== "string" || !p.text.trim() || p.text.length > MAX_TEXT) return;
      if (!this.seen.has(p.id)) {
        this.seen.add(p.id);
        if (this.seen.size > 1000) this.seen.delete(this.seen.values().next().value!);
        this.append({ id: p.id, text: p.text.trim(), mine: false, confirmed: true });
        this.changed();
      }
      if (this.channel.bufferedAmount <= 65536) this.channel.send(JSON.stringify({ v: 1, type: "ack", id: p.id }));
    } catch { /* Reject malformed data without logging clinical text. */ }
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.authorized = false;
    this.channel.removeEventListener("open", this.changed);
    this.channel.removeEventListener("close", this.changed);
    this.channel.removeEventListener("error", this.changed);
    this.channel.removeEventListener("message", this.receive);
    this.messages = [];
    this.seen.clear();
    this.recent = [];
    try { this.channel.close(); } catch { /* already closed */ }
    this.publish(EMPTY_LIVE_CHAT);
  }
}
