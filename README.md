# Filipe-JCPereira

Projeto de **Filipe Pereira**: cartões RFID tipo VingCard + estação **RádioFilipe** com frequência FM.

## Páginas
- `index.html` — entrada e ligações
- `drizzle.html` — gestão de cartões RFID (UID, hóspede, quarto, validade)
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

O browser não capta FM diretamente — a captura acontece no PC (tuner/SDR, ex.: SDR++ com saída de áudio ou URL de stream).
Depois expõe o áudio em `/stream` de uma de duas formas:
- `$env:FM_STREAM_URL="http://127.0.0.1:xxxx/stream"` (proxy para o tuner local)
- ou coloca `stream.mp3` na pasta do projeto

Em `radioreal.html`, indica o IP do PC e carrega em **Ligar**.

## Cartões RFID
`GET /api/rfid` e `POST /api/rfid` guardam em `data/cartoes.json`.
Sem `server.js` (por exemplo em Vercel estático), a página usa `localStorage`.

## Publicação
- GitHub CLI: `gh repo create filipe-jcpereira --public --source=. --push`
- Vercel CLI: `vercel --prod` (executado dentro desta pasta; os ficheiros estáticos são servidos diretamente, `server.js` corre localmente)
