// The loader a browser needs to start a WebAssembly program. It holds no app logic: Blood names the
// browser call it wants and this file performs it. An import called `js_<kind>_<member>_<args>`
// acts on the object whose handle comes first.
//   kind  c call, h call returning an object, n call returning a number, t call returning text,
//         g read a number, a read an object, r read text, p write a property
//   args  n number, o object, s text, b/w/u/f slices of u8/u16/u32/f32, z null
const objects = [null, globalThis];
const spare = [];
const keep = (o) => {
  if (o === null || o === undefined) return 0;
  const i = spare.pop() ?? objects.length;
  objects[i] = o;
  return i;
};
let x;
let world;
const slices = { b: Uint8Array, w: Uint16Array, u: Uint32Array, f: Float32Array };
const read = new TextDecoder();
const write = new TextEncoder();
const text = (ptr, n) => read.decode(new Uint8Array(x.memory.buffer, ptr >>> 0, n));
const give = (value, ptr, n) => {
  const bytes = write.encode(value ?? "");
  if (bytes.length > n) return 0;
  new Uint8Array(x.memory.buffer, ptr >>> 0, n).set(bytes);
  return bytes.length;
};
const bind = (kind, member, args) => (self, ...raw) => {
  const o = objects[self];
  let i = 0;
  const v = [...args].map((a) => {
    if (a === "z") return null;
    if (a === "n") return raw[i++];
    if (a === "o") return objects[raw[i++]];
    const at = raw[i++];
    const n = raw[i++];
    return a === "s" ? text(at, n) : new slices[a](x.memory.buffer, at >>> 0, n);
  });
  if (kind === "g") return Number(o[member]);
  if (kind === "a") return keep(o[member]);
  if (kind === "r") return give(o[member], raw[0], raw[1]);
  if (kind === "p") return void (o[member] = v[0]);
  const out = o[member](...v);
  if (kind === "h") return keep(out);
  if (kind === "n") return Number(out);
  if (kind === "t") return give(out, raw[i], raw[i + 1]);
};
const special = {
  js_drop: (i) => { objects[i] = null; spare.push(i); },
  js_frame: () => requestAnimationFrame((now) => x.ct_frame(world, now)),
  js_after: (ms, id) => setTimeout(() => x.ct_timer(world, id), ms),
  js_watch: (i, ok, error) => objects[i].then(
    () => x.ct_timer(world, ok),
    () => x.ct_timer(world, error),
  ),
  js_listen: (target, at, n, id) => objects[target].addEventListener(text(at, n), (e) => {
    const h = keep(e);
    x.ct_event(world, id, h);
    special.js_drop(h);
  }, { passive: false }),
  js_fetch: (at, n, id) => fetch(text(at, n), { cache: "no-cache" })
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
    .then((data) => {
      const ptr = x.blood_alloc(data.byteLength, 16) >>> 0;
      new Uint8Array(x.memory.buffer, ptr, data.byteLength).set(new Uint8Array(data));
      x.ct_bytes(world, id, ptr, data.byteLength);
      x.blood_free(ptr, data.byteLength);
    }, () => x.ct_bytes(world, id, 0, 0)),
};

const module = await WebAssembly.compileStreaming(fetch("cartan.wasm", { cache: "no-cache" }));
const env = {};
for (const { name } of WebAssembly.Module.imports(module)) {
  const [, kind, member, args = ""] = name.split("_");
  env[name] = special[name] ?? bind(kind, member, args);
}
x = (await WebAssembly.instantiate(module, { env })).exports;
x.__wasm_call_ctors?.();
world = x.ct_open();
x.ct_start(world);
