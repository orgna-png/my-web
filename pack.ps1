param(
    [string]$SourceDir = "c:/Users/gyuanguo/CodeBuddy/20260507115816/h5",
    [string]$OutputZip = "c:/Users/gyuanguo/CodeBuddy/20260507115816/ad-h5-dist.zip"
)

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

if (Test-Path $OutputZip) { Remove-Item $OutputZip -Force }

$SourceDir = (Resolve-Path $SourceDir).Path.TrimEnd('\', '/')
$fs = [System.IO.File]::Create($OutputZip)
$zip = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create)

try {
    $files = Get-ChildItem -Path $SourceDir -Recurse -File
    foreach ($f in $files) {
        # 计算相对路径并强制使用正斜杠
        $rel = $f.FullName.Substring($SourceDir.Length + 1).Replace('\', '/')
        $entry = $zip.CreateEntry($rel, [System.IO.Compression.CompressionLevel]::Optimal)
        $es = $entry.Open()
        $bytes = [System.IO.File]::ReadAllBytes($f.FullName)
        $es.Write($bytes, 0, $bytes.Length)
        $es.Close()
    }
}
finally {
    $zip.Dispose()
    $fs.Close()
}

$info = Get-Item $OutputZip
Write-Host "✓ 打包完成"
Write-Host ("  路径: " + $info.FullName)
Write-Host ("  大小: " + [math]::Round($info.Length / 1MB, 2) + " MB")

# 验证：列出 entries 的路径格式
Write-Host ""
Write-Host "验证 zip 内路径（应全部为正斜杠 /）："
$z = [System.IO.Compression.ZipFile]::OpenRead($OutputZip)
$z.Entries | ForEach-Object { Write-Host ("  " + $_.FullName) }
$z.Dispose()
