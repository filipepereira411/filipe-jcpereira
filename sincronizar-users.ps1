# Filipe-JCPereira — ligar o utilizador Filipe ao hub partilhado (executar como Administrador)
# Uso: botão direito -> "Executar como administrador" (conta JCPereira)

$hub = "C:\Users\Public\Filipe-JCPereira"
$atalho = "C:\Users\Public\Desktop\Filipe-JCPereira.lnk"
$ligacao = "C:\Users\Filipe\Documentos\Filipe-JCPereira"

if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Write-Error "É preciso executar como Administrador."
  exit 1
}

# 1) Mesma pasta para os dois utilizadores (junção -> sincronização em tempo real)
if (-not (Test-Path $ligacao)) {
  cmd /c mklink /J "$ligacao" "$hub"
} else { Write-Host "Junção já existe: $ligacao" }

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

Write-Host "Pronto: Filipe e JCPereira usam $hub"
