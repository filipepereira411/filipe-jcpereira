(() => {
  const form = document.getElementById("form-sintonia");
  const ip = document.getElementById("input-ip");
  const porta = document.getElementById("input-porta");
  const stream = document.getElementById("input-stream");
  const audio = document.getElementById("audio-fm");
  const freq = document.getElementById("freq-atual");
  const estado = document.getElementById("estado-radio");

  function urlLocal() {
    return `http://${ip.value.trim()}:${porta.value.trim() || "3000"}/stream`;
  }
  function éLocalDoPc() {
    try {
      const u = new URL(stream.value.trim());
      return ["192.168.1.88", "100.102.50.80", "127.0.0.1", "localhost"].includes(u.hostname);
    } catch { return false; }
  }

  document.getElementById("btn-ip").addEventListener("click", () => { stream.value = urlLocal(); });
  ip.addEventListener("input", () => { if (/^http:\/\/.+\/stream$/.test(stream.value)) stream.value = urlLocal(); });
  porta.addEventListener("input", () => { if (/^http:\/\/.+\/stream$/.test(stream.value)) stream.value = urlLocal(); });

  async function consultarEstado() {
    if (!éLocalDoPc()) {
      estado.textContent = "Stream online — a frequência 87.6 FM é apenas a designação da estação.";
      return;
    }
    const base = `http://${ip.value.trim()}:${porta.value.trim()}`;
    try {
      const info = await RFID.api(`${base}/api/radio`);
      freq.textContent = Number(info.frequencia).toFixed(1);
      const fonte = info.fonte ? ` · fonte: ${info.fonte}` : "";
      estado.textContent = `Servidor FM: ${info.estado}${fonte}`;
    } catch {
      freq.textContent = "87.6";
      estado.textContent = `Servidor em ${base} não responde (executa server.js nesse PC ou usa uma URL online).`;
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const url = stream.value.trim();
    audio.src = url;
    audio.load();
    audio.play().then(() => {
      estado.textContent = `A ligar a ${url}…`;
    }).catch(() => {
      estado.textContent = "Não foi possível reproduzir esta URL (verifica o endereço, CORS e se o stream está ativo).";
    });
  });
  audio.addEventListener("playing", () => { estado.textContent = `A ouvir ${freq.textContent} FM — ${stream.value.trim()}`; });
  audio.addEventListener("error", () => { estado.textContent = "Stream indisponível nesta URL."; });
  document.getElementById("btn-parar").addEventListener("click", () => {
    audio.pause(); audio.removeAttribute("src"); estado.textContent = "Parado.";
  });
  document.getElementById("btn-refresh").addEventListener("click", consultarEstado);
  consultarEstado();
})();
