# Gera um único arquivo HTML com o site demo inteiro (para mandar ao cliente).
# Estilos, scripts, logo e fotos da loja vão embutidos. As três páginas viram "telas" do mesmo
# arquivo, trocadas pelo endereço depois do # (ex.: arquivo.html#/produto?id=r-stick, #/painel).
# Fotos de fabricante e fontes também vão dentro: funciona sem internet (só o CEP, o mapa e o WhatsApp precisam).
# Uso: powershell -ExecutionPolicy Bypass -File .claude/build-single.ps1
param([string]$Out)

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
if (-not $Out) { $Out = Join-Path $root "apresentacao-cliente\rassi-pesca-demo.html" }
$utf8 = [Text.Encoding]::UTF8
function Read-Text($rel) { [IO.File]::ReadAllText((Join-Path $root $rel), $utf8) }

# Fotos da loja como data URI
$assets = @{}
Get-ChildItem (Join-Path $root "assets\img\rassi") -File -Filter *.jpg | ForEach-Object {
  $assets["assets/img/rassi/$($_.Name)"] = "data:image/jpeg;base64," + [Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName))
}
function Set-Assets([string]$t) { foreach ($k in $assets.Keys) { $t = $t.Replace($k, $assets[$k]) }; return $t }

# Fotos de fabricante e fontes também vão embutidas: visualizadores de HTML do celular (WhatsApp,
# Arquivos) abrem o arquivo sem internet. Ficam guardadas em .claude/offline-cache para não baixar
# de novo a cada build (apague a pasta para baixar tudo outra vez).
Add-Type -AssemblyName System.Drawing
$cache = Join-Path $PSScriptRoot "offline-cache"
New-Item -ItemType Directory -Force (Join-Path $cache "img"), (Join-Path $cache "fonts") | Out-Null
$cdn = [regex]::Match((Read-Text "assets\js\data.js"), 'UF\.CDN = "([^"]+)"').Groups[1].Value
$jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$q = New-Object Drawing.Imaging.EncoderParameters(1)
$q.Param[0] = New-Object Drawing.Imaging.EncoderParameter([Drawing.Imaging.Encoder]::Quality, [long]80)
$embed = [ordered]@{}
$cdnPaths = [regex]::Matches((Read-Text "assets\js\data.js"), '"(\d{4}/[^"]+\.(?:jpe?g|png|webp))"') | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique
foreach ($p in $cdnPaths) {
  $file = Join-Path $cache ("img\" + ($p -replace '[\\/:]', '_') + ".jpg")
  if (-not (Test-Path $file)) {
    $raw = "$file.download"
    Invoke-WebRequest -UseBasicParsing -Uri "$cdn$p`?ims=fit-in/600x600/filters:fill(fff):format(jpeg)" -OutFile $raw -Headers @{ Accept = "image/jpeg,image/png,image/*;q=0.8" }
    $im = [Drawing.Image]::FromFile($raw); $im.Save($file, $jpeg, $q); $im.Dispose(); Remove-Item $raw
  }
  $embed[$p] = "data:image/jpeg;base64," + [Convert]::ToBase64String([IO.File]::ReadAllBytes($file))
}
$embedJs = "window.UF_EMBED = {`n" + (($embed.Keys | ForEach-Object { '"' + $_ + '":"' + $embed[$_] + '"' }) -join ",`n") + "`n};"

$fontCssUrl = [regex]::Match((Read-Text "index.html"), 'href="(https://fonts\.googleapis\.com/css2[^"]+)"').Groups[1].Value.Replace("&amp;", "&")
$fontCssFile = Join-Path $cache "fonts\fonts.css"
if (-not (Test-Path $fontCssFile)) {
  $ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
  $fcss = (Invoke-WebRequest -UseBasicParsing -Uri $fontCssUrl -UserAgent $ua).Content
  # Só os blocos "latin" (o português inteiro cabe neles)
  $blocks = [regex]::Matches($fcss, '(?s)/\* latin \*/\s*(@font-face\s*\{.*?\})') | ForEach-Object { $_.Groups[1].Value }
  $fontBlocks = foreach ($b in $blocks) {
    $u = [regex]::Match($b, 'url\((https://[^)]+\.woff2)\)').Groups[1].Value
    $ff = Join-Path $cache ("fonts\" + ($u -replace '^.*/', ''))
    if (-not (Test-Path $ff)) { Invoke-WebRequest -UseBasicParsing -Uri $u -OutFile $ff }
    $b.Replace($u, "FONTFILE:" + (Split-Path $ff -Leaf))
  }
  [IO.File]::WriteAllText($fontCssFile, ($fontBlocks -join "`n"), $utf8)
}
$fontCss = [regex]::Replace([IO.File]::ReadAllText($fontCssFile, $utf8), 'FONTFILE:([^)\s]+)', {
  param($m) "data:font/woff2;base64," + [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $cache ("fonts\" + $m.Groups[1].Value))))
})

# Conteúdo de cada página (o que está entre <body> e os <script>)
$pages = [ordered]@{ home = "index.html"; category = "categoria.html"; product = "produto.html"; admin = "painel.html" }
$templates = foreach ($key in $pages.Keys) {
  $h = Read-Text $pages[$key]
  $title = [regex]::Match($h, '<title>(.*?)</title>').Groups[1].Value
  $body = [regex]::Match($h, '(?s)<body[^>]*>(.*?)<script src=').Groups[1].Value
  if (-not $body) { throw "Não achei o conteúdo de $($pages[$key])" }
  "<template id=""pg-$key"" data-page-title=""$title"">$(Set-Assets $body)</template>"
}

# Scripts: endereço lido de UF_SEARCH (definido pelo roteador) e fotos embutidas
$js = foreach ($f in "data.js", "catalog.js", "category.js", "product.js", "admin.js", "main.js") {
  $t = Read-Text "assets\js\$f"
  $t = $t.Replace("location.search", "UF_SEARCH")
  $t = Set-Assets $t
  if ($f -eq "main.js") {
    $hook = 'isOwn(path) ? path : `${UF.CDN}'
    if (-not $t.Contains($hook)) { throw "Não achei a função img() em main.js" }
    $t = $t.Replace($hook, 'isOwn(path) ? path : (window.UF_EMBED || {})[path] || `${UF.CDN}')
  }
  if ($t -match '</script') { throw "$f contém </script>" }
  "<script>`n/* $f */`n$t`n</script>"
}

$router = @'
<script>
/* Roteador do arquivo único: #/ (início), #/categoria?..., #/produto?id=..., #/painel */
(function () {
  var PAGES = { "": "home", index: "home", categoria: "category", produto: "product", painel: "admin" };
  var FILES = { home: "", category: "categoria", product: "produto", admin: "painel" };
  var m = /^#\/([a-z]*)(\?[^#]*)?/.exec(location.hash);
  var page = m ? (PAGES[m[1]] || "home") : "home";
  window.UF_SEARCH = m && m[2] ? m[2] : "";
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  var tpl = document.getElementById("pg-" + page);
  document.body.dataset.page = page;
  document.title = tpl.dataset.pageTitle;
  var wait = document.getElementById("carregando");
  if (wait) wait.remove();
  document.body.insertBefore(tpl.content.cloneNode(true), document.currentScript);

  function go(file, search) {
    var h = "#/" + FILES[PAGES[file]] + (search || "");
    if (location.hash === h || (h === "#/" && !location.hash)) location.reload();
    else location.hash = h;
  }
  window.addEventListener("hashchange", function () { location.reload(); });

  var LINK = /^(index|categoria|produto|painel)\.html(\?[^#]*)?(#.*)?$/;
  // Registrados na window para rodar depois dos cliques que o site já trata.
  window.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank") return;
    var href = a.getAttribute("href"), l = LINK.exec(href);
    if (l) { e.preventDefault(); go(l[1], l[2]); return; }
    if (href.charAt(0) === "#" && href.charAt(1) !== "/") {
      e.preventDefault();
      var el = href.length > 1 && document.getElementById(decodeURIComponent(href.slice(1)));
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  });
  window.addEventListener("submit", function (e) {
    var f = e.target, l = LINK.exec(f.getAttribute("action") || "");
    if (!l || e.defaultPrevented) return;
    e.preventDefault();
    var q = new URLSearchParams(new FormData(f)).toString();
    go(l[1], q ? "?" + q : "");
  });
})();
</script>
'@

$index = Read-Text "index.html"
$fonts = [regex]::Match($index, '<link rel="stylesheet" href="https://fonts[^>]*>').Value
$desc = [regex]::Match($index, '<meta name="description"[^>]*>').Value
$css = (Read-Text "assets\css\tokens.css") + "`n" + (Read-Text "assets\css\main.css")
$logo = $assets["assets/img/rassi/logo-rassi.jpg"]

$html = @"
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rassi Pesca · demonstração do site</title>
$desc
<meta name="theme-color" content="#0a0a0b">
<link rel="icon" href="$logo">
<style>
$fontCss
</style>
<style>
$css
</style>
</head>
<body>
<div id="carregando" style="max-width:560px;margin:80px auto;padding:0 24px;font:17px/1.6 system-ui,sans-serif;text-align:center;color:#222">
  <img src="$logo" alt="" width="96" height="96" style="border-radius:50%"><br>
  <strong>Demonstração do site da Rassi Pesca</strong><br>
  Se esta mensagem não sumir, abra este arquivo no navegador (Chrome, Edge ou Safari).
</div>
$($templates -join "`n")
$router
<script>
$embedJs
</script>
$($js -join "`n")
</body>
</html>
"@

[IO.File]::WriteAllText($Out, $html, (New-Object System.Text.UTF8Encoding($false)))
"ok   $Out  ($([math]::Round((Get-Item $Out).Length / 1KB)) KB)"
