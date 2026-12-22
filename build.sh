#!/bin/sh
# Builds web/cartan.wasm. `./build.sh serve` also serves the site on http://localhost:5173.
set -eu
cd "$(dirname "$0")"
PATH="$HOME/.blood/bin:$PATH"
# Apple's clang has no WebAssembly backend, so point at wasi-sdk or any LLVM that has one.
sdk="${WASI_SDK:-$HOME/.blood/wasi-sdk-35}"
[ -x "$sdk/bin/wasm-ld" ] || { echo "wasm-ld not found in $sdk. Set WASI_SDK to a wasi-sdk folder." >&2; exit 1; }
(cd core && BLOOD_CC="$sdk/bin/clang" BLOOD_WASM_LD="$PWD/../wasm-ld.sh" \
  blood build . --target wasm32-unknown-unknown --emit cdylib -o ../web/cartan.wasm)
if [ "${1:-}" = serve ]; then exec python3 -m http.server "${PORT:-5173}" --bind 127.0.0.1 -d web; fi
