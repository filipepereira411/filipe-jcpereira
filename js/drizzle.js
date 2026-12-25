(() => {
  const CHAVE = "filipe-jcpereira-cartoes";
  const form = document.getElementById("form-cartao");
  const tbody = document.querySelector("#tabela-cartoes tbody");
  const contador = document.getElementById("contador");
  const vazio = document.getElementById("nota-vazio");
  const led = document.getElementById("led-api");
  const estado = document.getElementById("estado-api");

  let servidorOk = false;
  let cartoes = [];

  function locais() {
    try { return JSON.parse(localStorage.getItem(CHAVE) || "[]"); }
    catch { return []; }
  }
  function guardarLocais(lista) {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
  }
  function definirEstado(ok, texto) {
    servidorOk = ok;
    led.className = "led " + (ok ? "ok" : "erro");
    estado.textContent = texto;
  }
  async function carregar() {
    try {
      cartoes = await RFID.api("/api/rfid");
      definirEstado(true, "Servidor ativo — persistência em data/cartoes.json");
    } catch {
      cartoes = locais();
      definirEstado(false, "Sem servidor — guardado só neste navegador (localStorage)");
    }
    renderizar();
  }
  async function persistir() {
    if (!servidorOk) { guardarLocais(cartoes); return; }
    try {
      await RFID.api("/api/rfid", { method: "POST", body: JSON.stringify({ cartoes }) });
    } catch {
      guardarLocais(cartoes);
      definirEstado(false, "Servidor perdeu a ligação — guardado localmente");
    }
  }
  function renderizar() {
    tbody.innerHTML = "";
    contador.textContent = `(${cartoes.length})`;
    vazio.hidden = cartoes.length > 0;
    const hoje = new Date().toISOString().slice(0, 10);
    cartoes.forEach((c, i) => {
      const ativo = (!c.validade || c.validade >= hoje);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${c.uid ? `<code>${RFID.escapeHtml(c.uid)}</code>` : "— (móvel)"}</td>
        <td>${RFID.escapeHtml(c.hospede)}</td>
        <td>${RFID.escapeHtml(c.quarto)}</td>
        <td>${RFID.escapeHtml(c.telefone || "—")}</td>
        <td>${RFID.escapeHtml(RFID.formatoData(c.validade))}</td>
        <td><span style="color:${ativo ? "var(--verde)" : "var(--vermelho)"}">${ativo ? "Ativo" : "Expirado"}</span></td>
        <td><button class="perigo" data-remover="${i}">Remover</button></td>`;
      tbody.appendChild(tr);
    });
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    cartoes.unshift({ ...d, emitido: new Date().toISOString() });
    await persistir();
    renderizar();
    form.reset();
  });
  tbody.addEventListener("click", async (e) => {
    const botao = e.target.closest("[data-remover]");
    if (!botao) return;
    cartoes.splice(Number(botao.dataset.remover), 1);
    await persistir();
    renderizar();
  });
  document.getElementById("form-procurar").addEventListener("submit", (e) => {
    e.preventDefault();
    const procura = RFID.normalizarTelefone(new FormData(e.target).get("telefone"));
    const encontrados = cartoes.filter((c) => RFID.normalizarTelefone(c.telefone) === procura);
    const out = document.getElementById("resultado-procura");
    out.hidden = false;
    out.innerHTML = encontrados.length
      ? encontrados.map((c) => `${RFID.escapeHtml(c.hospede)} — quarto <strong>${RFID.escapeHtml(c.quarto)}</strong>${c.uid ? ` · UID <code>${RFID.escapeHtml(c.uid)}</code>` : " · chave móvel"}`).join("<br>")
      : "Nenhum cartão associado a este número de telefone.";
  });
  carregar();
})();
