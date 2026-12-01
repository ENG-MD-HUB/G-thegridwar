// The Grid War — realtime server (Cloudflare Workers + Durable Objects, free plan).
// One Durable Object per room (and one for the friends lobby). It keeps:
//   - presence: every connected player's small public state
//   - a log of game messages, so a player whose connection drops catches up on reconnect.
import { DurableObject } from "cloudflare:workers";

const MAX_LOG = 4000;            // plenty for one match (57 rhombi ≈ 130 lines)
const ROOM_RE = /^[A-Za-z0-9-]{1,24}$/;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/health") return new Response("gridwar ok", { headers: cors() });
    if (url.pathname !== "/ws") return Response.redirect("https://grid-dominion.pages.dev" + url.search + url.hash, 302); // the game lives on Pages
    if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
    const room = url.searchParams.get("room") || "";
    const id = url.searchParams.get("id") || "";
    if (!ROOM_RE.test(room) || !/^[a-z0-9]{4,16}$/.test(id)) return new Response("bad request", { status: 400 });
    const stub = env.ROOM.get(env.ROOM.idFromName(room));
    return stub.fetch(req);
  },
};

const cors = () => ({ "Access-Control-Allow-Origin": "*" });

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
  }

  async fetch(req) {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    // a player reconnecting with the same id replaces the old socket
    for (const ws of this.ctx.getWebSockets(id)) { try { ws.close(4000, "replaced"); } catch (e) {} }
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [id]);
    server.serializeAttachment({ id, s: null });
    const log = (await this.ctx.storage.get("log")) || [];
    server.send(JSON.stringify({ t: "hello", list: this.list(), log }));
    return new Response(null, { status: 101, webSocket: client });
  }

  list(gone) {
    const out = [];
    for (const ws of this.ctx.getWebSockets()) { if (ws === gone || ws.readyState > 1) continue; const a = ws.deserializeAttachment(); if (a && a.s) out.push(a.s); }
    return out;
  }

  broadcast(obj, except) {
    const msg = JSON.stringify(obj);
    for (const ws of this.ctx.getWebSockets()) if (ws !== except) { try { ws.send(msg); } catch (e) {} }
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 20000) return;
    let d; try { d = JSON.parse(raw); } catch (e) { return; }
    if (d.t === "track") {
      const a = ws.deserializeAttachment() || {};
      a.s = d.s; ws.serializeAttachment(a);
      this.broadcast({ t: "pres", list: this.list() });
    } else if (d.t === "msg" && d.m && typeof d.m === "object") {
      const m = d.m;
      if (m.a === "start" || m.a === "m" || m.a === "w" || m.a === "bot") {
        let log = (await this.ctx.storage.get("log")) || [];
        if (m.a === "start") log = [];
        if (log.length >= MAX_LOG) return;
        const n = log.length + 1;
        const e = { n, m };
        log.push(e);
        await this.ctx.storage.put("log", log);
        this.broadcast({ t: "msg", n, m });          // sender gets it too (marks it as stored)
      } else {
        this.broadcast({ t: "msg", m }, ws);         // invites, etc.: not stored
      }
    }
  }

  async webSocketClose(ws, code) { try { ws.close(code === 1005 ? 1000 : code, "bye"); } catch (e) {} this.left(ws); }
  async webSocketError(ws) { this.left(ws); }
  left(ws) {
    this.broadcast({ t: "pres", list: this.list(ws) }, ws);
    if (this.ctx.getWebSockets().filter(w => w !== ws && w.readyState <= 1).length === 0) this.ctx.storage.setAlarm(Date.now() + 6 * 3600 * 1000);
  }
  async alarm() { if (this.ctx.getWebSockets().length === 0) await this.ctx.storage.deleteAll(); }
}
