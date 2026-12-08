/** Keyboard and mouse. Left button is the left flipper, right button the right. */
const MAP = {
  KeyZ: 'left', ShiftLeft: 'left',
  Slash: 'right', ShiftRight: 'right',
  Space: 'plunge', ArrowDown: 'plunge',
  KeyX: 'nudgeLeft', KeyC: 'nudgeRight', ArrowUp: 'nudgeUp',
  KeyP: 'pause', KeyM: 'mute', Enter: 'start', KeyV: 'cam',
  ArrowLeft: 'leftArrow', ArrowRight: 'rightArrow',
};

export function createControls(target) {
  const held = new Set();
  const edges = new Set();
  const mouse = { left: false, right: false };
  const demo = { left: false, right: false, plunge: false };
  let prevLeft = false;
  let prevRight = false;
  const api = {
    held, edges, demo,
    leftEdge: false,
    rightEdge: false,
    left() { return held.has('left') || mouse.left || demo.left; },
    right() { return held.has('right') || mouse.right || demo.right; },
    plunge() { return held.has('plunge') || demo.plunge; },
    consume(name) {
      if (!edges.has(name)) return false;
      edges.delete(name);
      return true;
    },
    beginFrame() {
      const l = api.left();
      const r = api.right();
      api.leftEdge = l && !prevLeft;
      api.rightEdge = r && !prevRight;
      prevLeft = l;
      prevRight = r;
    },
    endFrame() {
      edges.clear();
    },
  };
  const down = (code) => {
    const act = MAP[code];
    if (!act) return false;
    if (!held.has(act)) edges.add(act);
    held.add(act);
    return true;
  };
  window.addEventListener('keydown', (e) => {
    if (down(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    const act = MAP[e.code];
    if (!act) return;
    held.delete(act);
    e.preventDefault();
  });
  target.addEventListener('mousedown', (e) => {
    if (e.button === 0) {
      mouse.left = true;
      edges.add('click');
    } else if (e.button === 2) {
      mouse.right = true;
    }
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) mouse.left = false;
    if (e.button === 2) mouse.right = false;
  });
  target.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('contextmenu', (e) => {
    if (e.target === target) e.preventDefault();
  });
  window.addEventListener('blur', () => {
    held.clear();
    mouse.left = false;
    mouse.right = false;
  });
  return api;
}
