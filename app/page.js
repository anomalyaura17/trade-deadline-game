"use client";

import Script from "next/script";

export default function Home() {
  return (
    <>
      <div id="app" />
      <div id="toasts" className="toasts" aria-live="polite" />
      <Script src="/game.js" strategy="afterInteractive" />
    </>
  );
}
