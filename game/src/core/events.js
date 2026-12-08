/** Tiny pub/sub. Table code emits, audio and juice subscribe. */
export function createBus() {
  const map = new Map();
  return {
    on(type, fn) {
      const list = map.get(type);
      if (list) list.push(fn);
      else map.set(type, [fn]);
    },
    emit(type, payload) {
      const list = map.get(type);
      if (!list) return;
      for (let i = 0; i < list.length; i++) list[i](payload);
    },
  };
}
