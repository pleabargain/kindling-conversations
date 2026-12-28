// Calls kindling.wasm (compiled from Blood): one JSON request in, one JSON reply out.
export async function load(bytes) {
  const { instance: { exports: e } } = await WebAssembly.instantiate(bytes);
  e.__wasm_call_ctors?.();
  const encoder = new TextEncoder(), decoder = new TextDecoder();
  const alloc = (n) => {
    const p = e.blood_alloc(n, 16) >>> 0;
    if (!p) throw new Error('kindling.wasm is out of memory');
    return p;
  };
  let room = 1 << 18, out = alloc(room);

  return function step(request) {
    const input = encoder.encode(JSON.stringify(request));
    const at = alloc(input.length);
    try {
      new Uint8Array(e.memory.buffer).set(input, at);
      let n = e.kd_step(at, input.length, out, room) >>> 0;
      if (n > room) {
        e.blood_free(out, room);
        room = n * 2;
        out = alloc(room);
        n = e.kd_step(at, input.length, out, room) >>> 0;
      }
      if (!n) throw new Error('kindling.wasm refused the request');
      return JSON.parse(decoder.decode(new Uint8Array(e.memory.buffer, out, n)));
    } finally {
      e.blood_free(at, input.length);
    }
  };
}
