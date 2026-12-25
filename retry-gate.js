/**
 * Retry gate: parcels ride a belt to a gate. The one in front is turned back
 * twice, waiting longer the second time, and gets through on the third try.
 * The pips on its lid count the tries. The pointer slows time so it can be
 * read; the slider is how slow.
 */
const {
  Cam, facing, fit, lerp, poly, prism, proj, put, rings, rrect, seg, solid, spring, stepS, EASE_LIFT,
  reducedMotion, disposer, flatDot, mk, place, pointer, register,
} = HL;

const GATE = 150, SLOTS = [84, 48, 12], END = 228, BW = 30, SIZE = 22, TALL = 15, DECK = 6, TOP = 36;
const STOP = GATE - SIZE / 2 - 3, LOOP = 8;
// [until, from, to]: where the front parcel is over one loop, in seconds
const PATH = [[1, SLOTS[0], STOP], [1.7, STOP, STOP - 24], [2.3, STOP - 24, STOP - 24], [3, STOP - 24, STOP],
  [3.7, STOP, STOP - 36], [4.8, STOP - 36, STOP - 36], [5.6, STOP - 36, STOP], [7, STOP, END], [LOOP, END, END]];

function frontAt(t) {
  let t0 = 0;
  for (const [t1, a, b] of PATH) {
    if (t <= t1) return lerp(a, b, EASE_LIFT((t - t0) / (t1 - t0)));
    t0 = t1;
  }
  return END;
}
const triesAt = (t) => (t < 1 ? 0 : t < 3 ? 1 : t < 5.6 ? 2 : 3);
const liftAt = (t) => (t < 4.8 || t > 7 ? 0 : t < 5.5 ? EASE_LIFT((t - 4.8) / .7) : t < 6.5 ? 1 : 1 - EASE_LIFT((t - 6.5) / .5));
const nameAt = (t) => (t < 1 ? "send" : t < 2.3 ? "500 · 1" : t < 3 ? "retry" : t < 4.8 ? "503 · 2" : t < 5.6 ? "retry" : "200 · 3");

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.4);
  fit(C, [[0, -6, 0], [250, -6, 0], [0, 36, 0], [250, 36, 0], [0, -6, 34], [GATE, -6, TOP + 6], [250, 36, 0]], 200, 166);
  const P = proj(C), front = facing(C);

  function block(parent, x0, y0, x1, y1, z0, z1, r, cls) {
    const s = solid(parent), [ring, inner] = rings(x0, y0, x1, y1, r, 1.4);
    put(s, prism(P, front, ring, inner, z0, z1));
    s.sil.setAttribute("class", cls || "sil");
    return s;
  }

  const g = mk("g", {}, svg);
  block(g, 0, 0, 250, BW, 0, DECK, 4);
  for (let x = 40; x < 210; x += 16) place(flatDot(g, C, .8, "dot off"), P(x, BW / 2, DECK));

  // back to front: the hopper the parcels leave, the gate, the receiver that takes them
  const hidden = mk("g", {}, g);
  const hopper = mk("g", {}, g);
  block(hopper, -4, -5, 27, BW + 5, 0, 34, 6);
  // the mouth the parcels come out of
  mk("path", { d: poly(rrect(4, DECK, BW - 4, 25, 5, 5).map((q) => P(27, q.u, q.v))), class: "nf" }, hopper);
  const behind = mk("g", {}, g);
  const gate = mk("g", {}, g);
  block(gate, GATE - 3, -7, GATE + 3, -1, 0, TOP, 2);
  const bar = block(gate, GATE - 1.5, 1, GATE + 1.5, BW - 1, DECK, TOP - 4, 1);
  block(gate, GATE - 3, BW + 1, GATE + 3, BW + 7, 0, TOP, 2);
  block(gate, GATE - 4, -8, GATE + 4, BW + 8, TOP, TOP + 6, 2.5);
  const beyond = mk("g", {}, g);
  const receiver = mk("g", {}, g);
  block(receiver, 205, -5, 254, BW + 5, 0, 34, 6);

  // vent slots on the receiving server
  for (const z of [10, 17, 24]) mk("path", { d: seg(P(214, BW + 5, z), P(244, BW + 5, z)), class: "nf lo" }, receiver);

  const parcels = SLOTS.map(() => {
    const grp = mk("g", {}, behind), body = solid(grp);
    const pips = [0, 1, 2].map(() => flatDot(grp, C, 1.5, "dot off"));
    return { grp, body, pips, key: "" };
  });

  function drawParcel(p, x, tries, lead) {
    const layer = x < 36 ? hidden : x > GATE + 4 ? beyond : behind;
    if (p.grp.parentNode !== layer) layer.appendChild(p.grp);
    const key = `${x.toFixed(2)} ${tries} ${lead}`;
    if (key === p.key) return;
    p.key = key;
    const [ring, inner] = rings(x - SIZE / 2, 4, x + SIZE / 2, BW - 4, 5, 1.4);
    put(p.body, prism(P, front, ring, inner, DECK, DECK + TALL));
    p.body.sil.setAttribute("class", lead ? "sil hi" : "sil");
    p.pips.forEach((el, i) => {
      place(el, P(x + (i - 1) * 6, BW / 2, DECK + TALL));
      el.setAttribute("class", i < tries ? "dot" : "dot off");
    });
  }

  let t = 2.0, turn = 0, barKey = -1, over = false;
  const rate = spring(1);

  function draw() {
    const shift = t < 7 ? 0 : EASE_LIFT((t - 7) / (LOOP - 7));
    parcels.forEach((p, k) => {
      const role = (k + 3 - (turn % 3)) % 3;
      if (role === 0) drawParcel(p, frontAt(t), triesAt(t), true);
      else drawParcel(p, lerp(SLOTS[role], SLOTS[role - 1], shift), 0, false);
    });
    const lift = liftAt(t);
    if (lift !== barKey) {
      barKey = lift;
      const [ring, inner] = rings(GATE - 1.5, 1, GATE + 1.5, BW - 1, 1, .6);
      put(bar, prism(P, front, ring, inner, DECK + lift * 20, TOP - 4 + lift * 4));
    }
    read.textContent = over ? nameAt(t) : "rest";
  }

  const B = register(stage, (dt) => {
    if (reducedMotion()) { draw(); return false; }
    stepS(rate, dt);
    t += dt * rate.x;
    if (t >= LOOP) { t -= LOOP; turn++; }
    draw();
    return true;
  });
  bag.add(B.unregister);
  draw();
  B.wake();

  let slow = value;
  bag.add(pointer(stage, {
    move: () => { over = true; rate.t = slow; B.wake(); },
    leave: () => { over = false; rate.t = 1; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { slow = v; if (over) rate.t = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "retry-gate",
  means: "A delivery parcel is turned back twice at a gate and gets through on the third try; the pointer slows time.",
  rules: [4, 6, 7, 9, 10],
  range: [.5, .2, .06],
  tour: [[120, 130], [215, 170], [285, 215], null],
  mount,
});
