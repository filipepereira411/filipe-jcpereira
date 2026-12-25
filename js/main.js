// Utilitários partilhados
window.RFID = {
  async api(caminho, opcoes = {}) {
    const resp = await fetch(caminho, {
      headers: { "Content-Type": "application/json" },
      ...opcoes,
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return resp.json();
  },
  escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  },
  normalizarTelefone(tel) {
    return String(tel || "").replace(/\D/g, "");
  },
  formatoData(iso) {
    if (!iso) return "—";
    return iso.slice(0, 10);
  },
};
