(() => {
  const ESTACOES = [
    { nome: "Rádio Filipe Clássica", escala: [0, 2, 4, 7, 9], bpm: 96, onda: "sine" },
    { nome: "Rádio Filipe Neon", escala: [0, 3, 5, 7, 10], bpm: 128, onda: "triangle" },
    { nome: "Rádio Filipe Madrugada", escala: [0, 2, 3, 7, 8], bpm: 72, onda: "sine" },
    { nome: "Rádio Filipe Irreal", escala: [0, 1, 6, 7, 11], bpm: 112, onda: "square" },
  ];
  const freqEl = document.getElementById("freq-irreal");
  const estacaoEl = document.getElementById("estacao-atual");
  const canvas = document.getElementById("visualizador");
  const ctx = canvas.getContext("2d");

  let frequencia = 87.6;
  let tocar = false;
  let audio = null;
  let ganho = null;
  let analisador = null;
  let temporizador = null;
  let passo = 0;

  function estacao() {
    return ESTACOES[Math.floor((frequencia - 87.5) / 5) % ESTACOES.length];
  }
  function mostrar() {
    freqEl.textContent = frequencia.toFixed(1);
    estacaoEl.textContent = tocar ? `A ouvir: ${estacao().nome}` : `Estação: ${estacao().nome} (parado)`;
  }
  function nota() {
    if (!audio) return;
    const e = estacao();
    const grau = e.escala[Math.floor(Math.random() * e.escala.length)];
    const meio = 220 * Math.pow(2, (grau + 12 * (passo % 2 === 0 ? 0 : 1)) / 12);
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = e.onda;
    osc.frequency.value = meio;
    g.gain.setValueAtTime(0.0001, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, audio.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.45);
    osc.connect(g).connect(ganho);
    osc.start();
    osc.stop(audio.currentTime + 0.48);
    passo++;
    temporizador = setTimeout(nota, 60000 / e.bpm);
  }
  function desenhar() {
    requestAnimationFrame(desenhar);
    const { width, height } = canvas;
    ctx.fillStyle = "#0d0f14";
    ctx.fillRect(0, 0, width, height);
    if (!analisador) return;
    const dados = new Uint8Array(analisador.frequencyBinCount);
    analisador.getByteFrequencyData(dados);
    const barra = width / 48;
    for (let i = 0; i < 48; i++) {
      const v = dados[i] / 255;
      const h = Math.max(2, v * height * 0.9);
      ctx.fillStyle = `hsl(${18 + i * 1.6}, 70%, ${45 + v * 25}%)`;
      ctx.fillRect(i * barra + 1, height - h, barra - 2, h);
    }
  }
  function ligar() {
    if (tocar) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audio = new Ctx();
    ganho = audio.createGain();
    ganho.gain.value = 0.35;
    analisador = audio.createAnalyser();
    analisador.fftSize = 256;
    ganho.connect(analisador).connect(audio.destination);
    tocar = true;
    document.getElementById("btn-tocar").textContent = "⏸ Parar";
    nota();
    mostrar();
  }
  function desligar() {
    tocar = false;
    clearTimeout(temporizador);
    document.getElementById("btn-tocar").textContent = "▶ Tocar";
    if (audio) { audio.close(); audio = null; analisador = null; }
    mostrar();
  }
  function sintonizar(delta) {
    frequencia = Math.min(108, Math.max(87.5, Math.round((frequencia + delta) * 10) / 10));
    mostrar();
  }
  document.getElementById("btn-tocar").addEventListener("click", () => tocar ? desligar() : ligar());
  document.getElementById("btn-estacao").addEventListener("click", () => {
    const atual = Math.floor((frequencia - 87.5) / 5);
    frequencia = 87.5 + ((atual + 1) % 4) * 5;
    mostrar();
  });
  document.getElementById("btn-sintonizar").addEventListener("click", () => sintonizar(0.1));
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") sintonizar(0.1);
    if (e.key === "ArrowLeft") sintonizar(-0.1);
  });
  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    frequencia = Math.round((87.5 + ((e.clientX - r.left) / r.width) * 20.5) * 10) / 10;
    mostrar();
  });
  mostrar();
  desenhar();
})();
