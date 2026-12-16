#!/usr/bin/env bash
# En el emulador de GitHub: recorrido completo de cuenta (crear, entrar, salir, reabrir, instalación limpia, contraseña mal,
# sin red y nube caída) contra el Firebase de verdad. Cada APK usa su propia cuenta de prueba nueva (@example.com).
# Uso: bash mobile/scripts/android-login.sh <apk>:<etiqueta>[:informe] ...
#   «informe»: solo apunta los resultados (para versiones viejas); sin él, un fallo para la prueba.
set -uo pipefail
mkdir -p mobile/qa
adb shell settings put secure immersive_mode_confirmations confirmed || true
adb shell settings put global window_animation_scale 0 || true
fail=0
for spec in "$@"; do
  IFS=: read -r apk label mode <<< "$spec"
  export RR_QA_EMAIL="za-qa-${label}-$(date +%s)-$RANDOM@example.com"
  export RR_QA_PASS="$(openssl rand -hex 12)"
  echo "::add-mask::$RR_QA_PASS"
  echo "== $label: cuenta de prueba $RR_QA_EMAIL"
  if [ "$mode" = informe ]; then node mobile/scripts/login-e2e.mjs "$apk" "$label" --informe || true
  else node mobile/scripts/login-e2e.mjs "$apk" "$label" || fail=1; fi
  adb logcat -d > "mobile/qa/$label-logcat.txt" || true
  adb logcat -c || true
done
if grep -q 'FATAL EXCEPTION' mobile/qa/*-logcat.txt 2>/dev/null; then echo 'La app se cerró con un error'; fail=1; fi
exit $fail
