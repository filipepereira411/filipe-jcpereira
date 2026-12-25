(() => {
  const form = document.getElementById("form-sintonia");
  const ip = document.getElementById("input-ip");
  const porta = document.getElementById("input-porta");
  const stream = document.getElementById("input-stream");
  const audio = document.getElementById("audio-fm");
  const freq = document.getElementById("freq-atual");
  const estado = document.getElementById("estado-radio");

  function atualizarUrl() {
    stream.value = `http://${ip.value.trim()}:${porta.value.trim() || "3000"}/stream`;
  }
  ip.addEventListener("input", atualizarUrl);
  porta.addEventListener("input", atualizarUrl);

  async function consultarEstado() {
    try {
      const info = await RFID.api(`http://${ip.value.trim()}:${porta.value.trim()}/api/radio`);
      freq.textContent = Number(info.frequencia).toFixed(1);
      const fonte = info.fonte ? ` · fonte: ${info.fonte}` : "";
      estado.textContent = `Servidor FM: ${info.estado}${fonte}`;
    } catch {
      freq.textContent = "87.6";
      estado.textContent = `Servidor em ${ip.value.trim()}:${porta.value.trim()} não responde (executa server.js nesse PC).`;
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    atualizarUrl();
    audio.src = stream.value;
    audio.load();
    audio.play().then(() => {
      estado.textContent = `A sintonizar ${freq.textContent} FM em ${stream.value}…`;
    }).catch(() => {
      estado.textContent = "Não foi possível reproduzir o stream (verifica se server.js está a correr com FM_STREAM_URL ou stream.mp3).";
    });
  });
  audio.addEventListener("playing", () => { estado.textContent = `A ouvir ${freq.textContent} FM — ${stream.value}`; });
  audio.addEventListener("error", () => { estado.textContent = "Stream indisponível neste IP/porta."; });
  document.getElementById("btn-parar").addEventListener("click", () => { audio.pause(); audio.removeAttribute("src"); estado.textContent = "Parado."; });
  document.getElementById("btn-refresh").addEventListener("click", consultarEstado);
  consultarEstado();
})();
