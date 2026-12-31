import { useEffect } from 'react';

/** Match a canvas to the screen's real pixels so shapes and text stay sharp. */
export function useSharpCanvas(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const observer = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvasRef]);
}
