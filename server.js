// Filipe-JCPereira — servidor Node sem dependências (HTML/CSS/JS puro)
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const CARTOES_FILE = path.join(DATA_DIR, "cartoes.json");
const FREQUENCIA = process.env.FM_FREQUENCIA || "87.6";
const FM_STREAM_URL = process.env.FM_STREAM_URL || "";
const FM_TUNER = process.env.FM_TUNER === "1";
const FM_FILE = path.join(ROOT, "stream.mp3");

let tuner = null; // { rtl, ff } — captura FM real via RTL-SDR

function iniciarTuner(res) {
  const rtl = spawn("rtl_fm", ["-f", `${FREQUENCIA}M`, "-M", "wbfm", "-s", "169k", "-r", "48k", "-"], { stdio: ["ignore", "pipe", "ignore"] });
  const ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "s16le", "-ar", "48k", "-ac", "1", "-i", "-", "-f", "mp3", "-"], { stdio: ["pipe", "pipe", "ignore"] });
  rtl.stdout.pipe(ff.stdin);
  tuner = { rtl, ff };
  res.writeHead(200, { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" });
  ff.stdout.pipe(res);
  rtl.on("error", () => {});
  ff.on("error", () => {});
  res.on("close", () => { try { rtl.kill(); ff.kill(); } catch {} tuner = null; });
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function json(res, status, obj) {
  const corpo = JSON.stringify(obj);
  res.writeHead(status, { "Content-Type": MIME[".json"], "Cache-Control": "no-store" });
  res.end(corpo);
}
function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let s = "";
    req.on("data", (c) => { s += c; if (s.length > 1e6) req.destroy(); });
    req.on("end", () => { try { resolve(s ? JSON.parse(s) : {}); } catch (e) { reject(e); } });
    req.on("error", reject);
  });
}
function lerCartoes() {
  try { return JSON.parse(fs.readFileSync(CARTOES_FILE, "utf8")); }
  catch { return []; }
}
function gravarCartoes(lista) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(CARTOES_FILE, JSON.stringify(lista, null, 2), "utf8");
}

const server = http.createServer(async (req, res) => {
  let url;
  try { url = new URL(req.url, `http://${req.headers.host || "localhost"}`); }
  catch { return json(res, 400, { erro: "Pedido inválido" }); }
  const p = decodeURIComponent(url.pathname);

  // API de cartões RFID
  if (p === "/api/rfid") {
    if (req.method === "GET") return json(res, 200, lerCartoes());
    if (req.method === "POST") {
      try {
        const body = await lerCorpo(req);
        if (!Array.isArray(body.cartoes)) return json(res, 400, { erro: "Esperado { cartoes: [...] }" });
        gravarCartoes(body.cartoes);
        return json(res, 200, { ok: true, total: body.cartoes.length });
      } catch { return json(res, 400, { erro: "JSON inválido" }); }
    }
    res.setHeader("Allow", "GET, POST");
    return json(res, 405, { erro: "Método não permitido" });
  }

  // Estado da rádio FM
  if (p === "/api/radio" && req.method === "GET") {
    const fonte = FM_TUNER ? "RTL-SDR (rtl_fm + ffmpeg)" : (FM_STREAM_URL || (fs.existsSync(FM_FILE) ? "stream.mp3" : null));
    return json(res, 200, {
      estacao: "RádioFilipe",
      frequencia: FREQUENCIA,
      real: Boolean(fonte),
      estado: fonte ? `FM real em ${FREQUENCIA} MHz` : "Sem tuner/FM neste PC",
      fonte,
      stream: "/stream",
    });
  }

  // Stream FM real: tuner RTL-SDR, URL de tuner local ou ficheiro
  if (p === "/stream" && req.method === "GET") {
    if (FM_TUNER) return iniciarTuner(res);
    if (FM_STREAM_URL) {
      return http.get(FM_STREAM_URL, (up) => {
        res.writeHead(up.statusCode || 200, {
          "Content-Type": up.headers["content-type"] || "audio/mpeg",
          "Cache-Control": "no-store",
        });
        up.pipe(res);
      }).on("error", () => json(res, 502, { erro: "Tuner FM indisponível" }));
    }
    if (fs.existsSync(FM_FILE)) {
      const stat = fs.statSync(FM_FILE);
      res.writeHead(200, {
        "Content-Type": "audio/mpeg",
        "Content-Length": stat.size,
        "Accept-Ranges": "bytes",
        "Cache-Control": "no-store",
      });
      return fs.createReadStream(FM_FILE).pipe(res);
    }
    return json(res, 503, { erro: "Sem fonte FM: define FM_STREAM_URL ou coloca stream.mp3 na pasta" });
  }

  // Ficheiros estáticos
  const rel = p === "/" ? "index.html" : p.replace(/^\/+/, "");
  const alvo = path.resolve(ROOT, rel);
  if (!alvo.startsWith(ROOT + path.sep) && alvo !== path.join(ROOT, "index.html")) {
    return json(res, 403, { erro: "Acesso negado" });
  }
  fs.stat(alvo, (err, st) => {
    if (err || !st.isFile()) return json(res, 404, { erro: "Não encontrado" });
    const ext = path.extname(alvo).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(alvo).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`Filipe-JCPereira em http://localhost:${PORT}`);
  console.log(`RádioFilipe ${FREQUENCIA} FM — stream em /stream`);
});
