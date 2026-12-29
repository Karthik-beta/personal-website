import { useEffect } from "react";

type Closable = { onClose?: () => void };

function Nothing({ onClose }: Closable) {
  useEffect(() => onClose?.(), [onClose]);
  return null;
}

/**
 * For an extra whose code loads later. If it can't be downloaded (a dropped connection, or a tab
 * left open across a deploy) React would replace the whole page with an error, so the extra closes
 * instead.
 */
export function orNothing<Module extends { default: unknown }>(part: Promise<Module>) {
  return part.catch(() => ({ default: Nothing }) as unknown as Module);
}
