# Executar com a sessão iniciada como FILIPE (não precisa de administrador)
# Cria a pasta do projeto dentro do perfil do Filipe, apontando para a pasta partilhada.

$hub = "C:\Users\Public\Filipe-JCPereira"
$atalho = "$env:PUBLIC\Desktop\Filipe-JCPereira.lnk"
$destinos = @(
  "$env:USERPROFILE\Documentos\Filipe-JCPereira",
  "$env:USERPROFILE\Desktop\Filipe-JCPereira"
)

foreach ($destino in $destinos) {
  try {
    $pai = Split-Path -Parent $destino
    if (-not (Test-Path -LiteralPath $pai)) { New-Item -ItemType Directory -Path $pai -Force | Out-Null }
    if (-not (Test-Path -LiteralPath $destino)) {
      $r = cmd /c mklink /J "$destino" "$hub" 2>&1
      Write-Host "$destino -> $hub ($r)"
    } else { Write-Host "Já existe: $destino" }
  } catch { Write-Warning "Falhou $destino : $_" }
}

try {
  $w = New-Object -ComObject WScript.Shell
  $s = $w.CreateShortcut($atalho)
  $s.TargetPath = "$hub\iniciar.cmd"
  $s.WorkingDirectory = $hub
  $s.Description = "Filipe Pereira - VingCard RFID + RadioFilipe FM"
  $s.Save()
  Write-Host "Atalho criado: $atalho"
} catch { Write-Warning "Atalho não criado: $_" }

Write-Host "Pronto: Filipe tem a pasta e partilha os ficheiros com JCPereira em tempo real."
