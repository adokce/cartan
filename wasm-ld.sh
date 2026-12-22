#!/bin/sh
# The browser supplies the js_* imports, so they are undefined at link time. Keeping the flag here
# instead of in package.blood lets the native tests link.
exec "${WASI_SDK:-$HOME/.blood/wasi-sdk-35}/bin/wasm-ld" "$@" --allow-undefined
