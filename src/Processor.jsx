import { For } from 'solid-js';

export function Processor() {
  return <figure>
    <svg viewBox="0 0 540 490" aria-hidden="true" stroke="currentColor" fill="none" stroke-linejoin="round">
      <defs>
        <pattern id="mesh" width="48" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 12L24 0 48 12 24 24Z" opacity=".16"/>
        </pattern>
        <linearGradient id="plate" x2="1" y2="1">
          <stop stop-color="#335d55"/><stop offset=".65" stop-color="#102722"/><stop offset="1" stop-color="#236358"/>
        </linearGradient>
        <linearGradient id="glass" x2="0" y2="1">
          <stop stop-color="#ffc288"/><stop offset="1" stop-color="#ff6920"/>
        </linearGradient>
        <g id="chip">
          <path fill="#0c211e" d="M-148 0v26L0 100l148-74V0Z"/>
          <path fill="url(#plate)" d="M-148 0L0-74 148 0 0 74Z"/>
          <path opacity=".65" d="M-128 0L0-64 128 0 0 64Z"/>
          <path stroke-width="4" d="M-123 25l7 3.5m6 3 7 3.5m6 3 7 3.5M20 77l106-53"/>
        </g>
        <g id="wire">
          <path d="M160 282l-85-43v-40l-53-27M150 306l-94-47H8M188 348L65 410H25M218 361l-78 39v35l-53 27"/>
          <circle cx="22" cy="172" r="4"/><circle cx="25" cy="410" r="4"/>
          <circle cx="87" cy="462" r="4" fill="currentColor"/>
        </g>
      </defs>
      <path fill="url(#mesh)" stroke="none" d="M0 0h540v490H0z"/>
      <use href="#wire"/><use href="#wire" transform="translate(540) scale(-1 1)"/>
      <g transform="translate(270 285)">
        <use href="#chip"/><use href="#chip" y="-48"/><use href="#chip" y="-96"/>
        <g class="core" stroke="#ffcc96">
          <path d="M-69-108L0-74 69-108v-83L0-157l-69-34Z" fill="url(#glass)"/>
          <path d="M0-74l69-34v-83L0-157Z" fill="#ca5014"/>
          <path d="M-69-191L0-225 69-191 0-157Z" fill="#ffd4a2"/>
          <path d="M-51-191L0-216 51-191 0-166Z" stroke="#ec711f"/>
          <path d="M-52-155l13 18-13 5m19 8 17 8" stroke="#512709" stroke-width="5"/>
        </g>
      </g>
    </svg>
    <figcaption><span>FIG. 01</span> CLOUD INFRASTRUCTURE</figcaption>
  </figure>;
}
