# Cartan

A Blood program compiled to WebAssembly. `README.md` maps the files.

- Write app code in Blood. `web/host.js` is a generic binder: an import's name encodes the browser call, so a new call is one line in `core/js.blood`.
- Before finishing, run `blood check` and `blood test` in `core/` with `BLOOD_CC` and `BLOOD_WASM_LD` unset, then `./build.sh` and look at the page.
- `core/fit.blood` works in millimetres: x forward, y up, z toward the passenger, origin at the accelerator heel point. Rendering is in metres.
- Give every car a source. List a figure as published only when the carmaker publishes it to SAE J1100.
