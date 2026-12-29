import { useEffect, useRef, useState } from "react";
import { createPlayer, type Player } from "@/lib/motion/player";

type Setup = Omit<Parameters<typeof createPlayer>[0], "canvas" | "onRunning">;

/** Runs a canvas loop for as long as the component is on the page. `setup` is read once. */
export function usePlayer(setup: () => Setup) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<Player>(null);
  const first = useRef(setup);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!canvas.current) return;
    const created = createPlayer({
      ...first.current(),
      canvas: canvas.current,
      onRunning: setRunning,
    });
    player.current = created;
    return () => created.destroy();
  }, []);

  return { canvas, player, running };
}
