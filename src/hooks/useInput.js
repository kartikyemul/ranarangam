import { useEffect, useRef } from 'react';

// Tracks keyboard + mouse in a ref (no re-renders), so the game loop can just read it.
export function useInput(canvasRef) {
  const state = useRef({ keys: new Set(), mx: 0, my: 0, left: false, right: false });

  useEffect(() => {
    const s = state.current;
    const canvas = canvasRef.current;
    const blockKeys = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

    const keyDown = (e) => {
      s.keys.add(e.code);
      if (blockKeys.includes(e.code)) e.preventDefault(); // stop page scrolling
    };
    const keyUp = (e) => s.keys.delete(e.code);
    const mouseMove = (e) => {
      const r = canvas.getBoundingClientRect();
      s.mx = e.clientX - r.left;
      s.my = e.clientY - r.top;
    };
    const mouseDown = (e) => {
      mouseMove(e);
      if (e.button === 0) s.left = true;
      if (e.button === 2) s.right = true;
    };
    const mouseUp = (e) => {
      if (e.button === 0) s.left = false;
      if (e.button === 2) s.right = false;
    };
    const noMenu = (e) => e.preventDefault();
    const reset = () => {
      s.keys.clear();
      s.left = false;
      s.right = false;
    };

    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('mousemove', mouseMove);
    window.addEventListener('mouseup', mouseUp);
    window.addEventListener('blur', reset);
    canvas.addEventListener('mousedown', mouseDown);
    canvas.addEventListener('contextmenu', noMenu);
    return () => {
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('mousemove', mouseMove);
      window.removeEventListener('mouseup', mouseUp);
      window.removeEventListener('blur', reset);
      canvas.removeEventListener('mousedown', mouseDown);
      canvas.removeEventListener('contextmenu', noMenu);
    };
  }, [canvasRef]);

  return state;
}
