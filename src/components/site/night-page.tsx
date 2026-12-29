"use client";

import { useLayoutEffect } from "react";

/** Makes the page it is on night in both themes, header and footer included, while it's on screen. */
export function NightPage() {
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.night = "";
    return () => {
      delete dataset.night;
    };
  }, []);
  return null;
}
