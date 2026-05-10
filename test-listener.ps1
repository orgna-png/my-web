try {
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add("http://127.0.0.1:8765/")
    $l.Start()
    Write-Host "started, isListening=$($l.IsListening)"
    $l.Stop()
} catch {
    Write-Host ("EX: " + $_.Exception.Message)
    Write-Host ("INNER: " + $_.Exception.InnerException)
}
