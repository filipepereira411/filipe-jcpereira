# Filipe-JCPereira — colocar a pasta no utilizador Filipe e no Desktop público
# Executar como Administrador (botão direito -> Executar como administrador)

$hub = "C:\Users\Public\Filipe-JCPereira"
$atalho = "C:\Users\Public\Desktop\Filipe-JCPereira.lnk"
$destinos = @(
  "C:\Users\Filipe\Documentos\Filipe-JCPereira",
  "C:\Users\Filipe\Desktop\Filipe-JCPereira",
  "C:\Users\Filipe\Área de Trabalho\Filipe-JCPereira"
)

if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Write-Error "É preciso executar como Administrador."
  exit 1
}

# 1) Mesma pasta dentro do perfil do Filipe (junção -> sync em tempo real, sem duplicar)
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

# 2) Atalho no Desktop público (acessível ao Filipe e ao JCPereira)
try {
  $w = New-Object -ComObject WScript.Shell
  $s = $w.CreateShortcut($atalho)
  $s.TargetPath = "$hub\iniciar.cmd"
  $s.WorkingDirectory = $hub
  $s.Description = "Filipe Pereira - VingCard RFID + RadioFilipe FM"
  $s.Save()
  Write-Host "Atalho criado: $atalho"
} catch { Write-Warning "Atalho não criado: $_" }

Write-Host "Pronto: a pasta do Filipe está no perfil do utilizador Filipe e aponta para $hub"
