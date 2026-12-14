import { useRef, useState } from 'react';

const R = 56; // how far (px) a thumb can drag the stick

// One virtual stick: remembers where the thumb landed, reports a vector in -1..1.
function useStick(onChange) {
  const origin = useRef(null);
  const [vis, setVis] = useState(null);

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    origin.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    setVis({ ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY });
    onChange({ x: 0, y: 0, active: true });
  };
  const onPointerMove = (e) => {
    const o = origin.current;
    if (!o || e.pointerId !== o.id) return;
    let dx = e.clientX - o.x;
    let dy = e.clientY - o.y;
    const l = Math.hypot(dx, dy);
    if (l > R) {
      dx = (dx / l) * R;
      dy = (dy / l) * R;
    }
    setVis({ ox: o.x, oy: o.y, x: o.x + dx, y: o.y + dy });
    onChange({ x: dx / R, y: dy / R, active: true });
  };
  const onPointerUp = (e) => {
    if (origin.current?.id !== e.pointerId) return;
    origin.current = null;
    setVis(null);
    onChange({ x: 0, y: 0, active: false });
  };
  return [vis, { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp }];
}

function Stick({ vis, cls }) {
  if (!vis) return null;
  return (
    <>
      <div className={`stick-base ${cls}`} style={{ left: vis.ox, top: vis.oy }} />
      <div className={`stick-knob ${cls}`} style={{ left: vis.x, top: vis.y }} />
    </>
  );
}

// Twin-stick touch controls: left thumb moves, right thumb aims + fires, button = ability.
export default function TouchControls({ input }) {
  const [moveVis, moveHandlers] = useStick((a) => {
    const s = input.current;
    s.touch = true;
    s.stick = a.active ? { x: a.x, y: a.y } : null;
  });
  const [aimVis, aimHandlers] = useStick((a) => {
    const s = input.current;
    s.touch = true;
    s.touchFire = a.active; // just holding the right thumb fires
    if (!a.active) s.aimDir = null;
    else if (Math.hypot(a.x, a.y) > 0.15) s.aimDir = { x: a.x, y: a.y };
  });

  const abilityDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    input.current.touch = true;
    input.current.touchAbility = true;
  };
  const abilityUp = () => {
    input.current.touchAbility = false;
  };

  return (
    <>
      <div className="touch-zone left" {...moveHandlers} />
      <div className="touch-zone right" {...aimHandlers} />
      <button className="ability-btn" onPointerDown={abilityDown} onPointerUp={abilityUp} onPointerCancel={abilityUp}>
        SKILL
      </button>
      <Stick vis={moveVis} cls="move" />
      <Stick vis={aimVis} cls="aim" />
    </>
  );
}
