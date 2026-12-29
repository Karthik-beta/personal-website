"use client";

import { useSyncExternalStore } from "react";
import { daylightMessage, type DaylightWords } from "@/lib/daylight";

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 20_000);
  return () => window.clearInterval(timer);
}

/** The page's last words, for the visitor's time of day. The time comes from their own device's
 *  clock and is never sent anywhere. */
export function Daylight({ words }: { words: DaylightWords }) {
  // Joined, because a store snapshot has to be the same value until it changes.
  const message = useSyncExternalStore(
    subscribe,
    () => {
      const { time, ask } = daylightMessage(words, Date.now(), -new Date().getTimezoneOffset());
      return `${time}\n${ask}`;
    },
    () => null,
  );
  const [time, ask] = message?.split("\n") ?? [];
  return (
    <p className="text-lg">
      {time ? (
        <>
          {time}
          <br />
          <strong className="font-semibold">{ask}</strong>
        </>
      ) : (
        words.unknown
      )}
    </p>
  );
}
