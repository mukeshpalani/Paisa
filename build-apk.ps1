# Builds the signed Paisa Android APK and copies it to download\paisa.apk
# Usage:  powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$android = Join-Path $root 'android'

# --- JDK (Android Studio bundles one) ---
$jdkCandidates = @()
if ($env:JAVA_HOME) { $jdkCandidates += $env:JAVA_HOME }
$jdkCandidates += 'C:\Program Files\Android\Android Studio\jbr'
$jdkCandidates += 'C:\Program Files\Android\Android Studio\jre'
$javaHome = $jdkCandidates | Where-Object { $_ -and (Test-Path (Join-Path $_ 'bin\java.exe')) } | Select-Object -First 1
if (-not $javaHome) {
  throw 'No JDK found. Install Android Studio or set JAVA_HOME to a JDK 17+ folder.'
}
$env:JAVA_HOME = $javaHome
$env:Path = (Join-Path $javaHome 'bin') + ';' + $env:Path

# --- Android SDK ---
$sdk = $env:ANDROID_HOME
if (-not $sdk) { $sdk = $env:ANDROID_SDK_ROOT }
if (-not $sdk) { $sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
if (-not (Test-Path $sdk)) {
  throw "Android SDK not found at $sdk. Set ANDROID_HOME to your Android SDK folder."
}
$localProps = Join-Path $android 'local.properties'
if (-not (Test-Path $localProps)) {
  "sdk.dir=$($sdk -replace '\\', '/')" | Set-Content -Path $localProps -Encoding ascii
}

# --- Release signing key (created once, never overwritten) ---
$keystoreDir = Join-Path $android 'keystore'
$ksFile = Join-Path $keystoreDir 'paisa-release.jks'
$propsFile = Join-Path $android 'keystore.properties'
if (-not (Test-Path $ksFile) -or -not (Test-Path $propsFile)) {
  New-Item -ItemType Directory -Force -Path $keystoreDir | Out-Null
  $bytes = New-Object byte[] 24
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  $rng.Dispose()
  $pwd = [Convert]::ToBase64String($bytes).Replace('+', 'x').Replace('/', 'y').TrimEnd('=')
  $keytool = Join-Path $javaHome 'bin\keytool.exe'
  & $keytool -genkeypair -keystore $ksFile -alias paisa -keyalg RSA -keysize 2048 -validity 10000 -storepass $pwd -keypass $pwd -dname 'CN=Paisa, OU=Personal, O=Paisa, L=Chennai, ST=Tamil Nadu, C=IN' | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'keytool failed to create the signing key.' }
  $content = "storeFile=keystore/paisa-release.jks`nstorePassword=$pwd`nkeyAlias=paisa`nkeyPassword=$pwd`n"
  [System.IO.File]::WriteAllText($propsFile, $content)
  Write-Host 'Created a new signing key in android\keystore.' -ForegroundColor Yellow
  Write-Host 'Back it up together with android\keystore.properties - updates need the same key.' -ForegroundColor Yellow
}

& (Join-Path $android 'gradlew.bat') -p $android assembleRelease --no-daemon --console=plain
if ($LASTEXITCODE -ne 0) { throw 'Gradle build failed.' }

$built = Join-Path $android 'app\build\outputs\apk\release\app-release.apk'
$outDir = Join-Path $root 'download'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$out = Join-Path $outDir 'paisa.apk'
Copy-Item $built $out -Force
Write-Host "APK ready: $out" -ForegroundColor Green
