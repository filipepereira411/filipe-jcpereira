(() => {
  const CHAVE = "filipe-jcpereira-cartoes";
  const form = document.getElementById("form-telefone");
  const resultado = document.getElementById("chave-resultado");
  const estado = document.getElementById("chave-estado");

  async function cartoes() {
    try { return await RFID.api("/api/rfid"); }
    catch {
      try { return JSON.parse(localStorage.getItem(CHAVE) || "[]"); }
      catch { return []; }
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const procura = RFID.normalizarTelefone(new FormData(form).get("telefone"));
    const hoje = new Date().toISOString().slice(0, 10);
    const lista = await cartoes();
    const ativos = lista.filter((c) =>
      RFID.normalizarTelefone(c.telefone) === procura && (!c.validade || c.validade >= hoje)
    );

    resultado.hidden = false;
    if (!ativos.length) {
      resultado.innerHTML = "<p>Sem chave ativa para este número.</p>";
      estado.textContent = "Regista o telefone do hóspede em drizzle.html para ativar o acesso móvel.";
      return;
    }
    resultado.innerHTML = ativos.map((c) => `
      <div class="chave-cartao">
        <span class="chave-quarto">${RFID.escapeHtml(c.quarto)}</span>
        <div>
          <strong>${RFID.escapeHtml(c.hospede)}</strong>
          <p>Quarto ${RFID.escapeHtml(c.quarto)} · válido até ${RFID.escapeHtml(RFID.formatoData(c.validade))}</p>
          <p>Chave móvel · ${RFID.escapeHtml(c.telefone || "")}</p>
        </div>
      </div>`).join("");
    estado.textContent = `${ativos.length} chave(s) ativa(s) para ${procura}.`;
  });
})();
