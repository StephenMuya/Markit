import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

function FormPanelArc() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 500 800"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <path
        d="M -50 880 C 150 640, 300 240, 550 -80"
        fill="none"
        stroke="rgba(255,255,255,0.09)"
        strokeWidth="1.5"
      />
      <path
        d="M -50 1040 C 125 760, 325 360, 575 80"
        fill="none"
        stroke="rgba(255,255,255,0.05)"
        strokeWidth="1"
      />
    </svg>
  );
}

console.log(renderToStaticMarkup(<FormPanelArc />));
