# Filipe-JCPereira

Projeto de **Filipe Pereira**: cartões RFID tipo VingCard + estação **RádioFilipe** com frequência FM.

## Páginas
- `index.html` — entrada e ligações
- `drizzle.html` — gestão de acessos VingCard (UID **opcional** — sem cartão físico basta telefone, hóspede, quarto e validade)
- `mobile.html` — chave móvel por número de telefone (sem cartão físico)
- `radioreal.html` — rádio real: receção FM neste PC e stream pelo IP local
- `radioirreal.html` — rádio imaginária gerada por Web Audio

## Arranque
```powershell
cd "C:\Users\Public\Filipe-JCPereira"
node server.js
```
Abre http://localhost:3000. Para usar outro IP/porta: `$env:PORT=8080`.

## Rádio real (FM)
IPs deste PC: **192.168.1.88** (Wi-Fi/LAN) e **100.102.50.80** (Tailscale).
Frequência predefinida: `87.6 FM` (`$env:FM_FREQUENCIA="87.6"`).

O browser não capta ondas FM diretamente — a captura acontece no PC com um **tuner FM real** (RTL-SDR / dongle DVB-T com driver Zadig).
Depois o `server.js` expõe o áudio em `/stream` por uma destas formas:

1. **Tuner RTL-SDR real (recomendado)** — instalar `rtl_fm` e `ffmpeg`:
   ```powershell
   $env:FM_FREQUENCIA="87.6"; $env:FM_TUNER="1"; node server.js
   ```
   O servidor lança `rtl_fm -f 87.6M -M wbfm` e converte para MP3 em `/stream`.
2. **Software de FM no PC** (ex.: SDR++ a emitir stream local):
   ```powershell
   $env:FM_STREAM_URL="http://127.0.0.1:<porta>/stream"; node server.js
   ```
3. **Ficheiro de áudio** `stream.mp3` na pasta do projeto (para testar sem tuner).

Em `radioreal.html`, aceita qualquer URL: o IP deste PC (`http://192.168.1.88:3000/stream`) ou uma rádio online.
`/api/radio` indica se há fonte FM real ativa (`real: true/false`).

## Cartões RFID
`GET /api/rfid` e `POST /api/rfid` guardam em `data/cartoes.json`.
Sem `server.js` (por exemplo em Vercel estático), a página usa `localStorage`.

## Publicação
- GitHub CLI: `gh repo create filipe-jcpereira --public --source=. --push`
- Vercel CLI: `vercel --prod` (executado dentro desta pasta; os ficheiros estáticos são servidos diretamente, `server.js` corre localmente)
