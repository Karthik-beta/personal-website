"use client";

import dynamic from "next/dynamic";

// Every note shares one route, so a demo imported directly would ship with all of them. Loaded
// through next/dynamic, a demo's code is its own chunk, fetched only by a note that renders it
// (and still rendered on the server, so the first state needs no JavaScript).
export const OvernightShift = dynamic(() =>
  import("./overnight-shift").then((module) => module.OvernightShift),
);
