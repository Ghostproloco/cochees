#!/usr/bin/env bash
# En el emulador de GitHub: instala la APK, abre el juego, entra sin cuenta, va al menú, sale y vuelve, y prueba el botón atrás.
set -euo pipefail
PKG=com.ricjuram.redlinerush
mkdir -p mobile/qa
adb install -r mobile/android/app/build/outputs/apk/debug/app-debug.apk
trap 'adb logcat -d > mobile/qa/logcat.txt || true; adb shell screencap -p /sdcard/last.png; adb pull /sdcard/last.png mobile/qa/android-last.png || true' EXIT
adb shell settings put secure immersive_mode_confirmations confirmed
sleep 8
adb logcat -c
adb shell am start -n $PKG/.MainActivity
ready=false
for i in $(seq 1 120); do if adb logcat -d | grep 'methodName: addListener.*backButton' >/dev/null; then ready=true; break; fi; sleep 1; done
if [ "$ready" != true ]; then echo 'El código nativo no arrancó'; exit 1; fi
sleep 3
pid=$(adb shell pidof $PKG | tr -d '\r')
adb forward tcp:9222 localabstract:webview_devtools_remote_$pid
node mobile/scripts/device-ui.mjs boot
adb shell screencap -p /sdcard/launch.png; adb pull /sdcard/launch.png mobile/qa/android-menu.png
# v0.79: avisos (notificaciones locales): permiso, programar y ver uno en la barra
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS || true
node mobile/scripts/device-ui.mjs avisos
sleep 2; adb shell cmd statusbar expand-notifications || true; sleep 2
adb shell screencap -p /sdcard/avisos.png; adb pull /sdcard/avisos.png mobile/qa/android-avisos.png || true
adb shell cmd statusbar collapse || true; sleep 1
node mobile/scripts/device-ui.mjs login
adb shell screencap -p /sdcard/login.png; adb pull /sdcard/login.png mobile/qa/android-login.png || true
adb shell input keyevent KEYCODE_HOME; sleep 2
adb shell am start -n $PKG/.MainActivity; sleep 3
node mobile/scripts/device-ui.mjs back
adb shell input keyevent KEYCODE_BACK; sleep 2
node mobile/scripts/device-ui.mjs home
adb shell screencap -p /sdcard/after.png; adb pull /sdcard/after.png mobile/qa/android-back.png
adb logcat -d > mobile/qa/logcat.txt
if grep -q 'FATAL EXCEPTION' mobile/qa/logcat.txt; then echo 'La app se cerró con un error'; exit 1; fi
echo 'Android: instalar, abrir, jugar sin cuenta, avisos, entrar con correo (Firebase contesta), salir y volver, y botón atrás: correcto.'
