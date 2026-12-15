/**
 * TercihAtlas — Apple SF Symbols-Inspired Monochrome Vector Icon Library (v176)
 * Crisp 1.9px rounded-stroke SVGs matching iOS San Francisco typography weight.
 */
const s = (d, size = 15) =>
  `<svg class="sf-sym" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const SF_SYM = {
  cloud: s('<path d="M17.5 19H9a5 5 0 0 1-.5-9.97A6 6 0 0 1 19.8 10.5 4.2 4.2 0 0 1 17.5 19Z"/>', 16),
  mail: s('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>', 15),
  key: s('<circle cx="8" cy="14" r="4"/><path d="m11 11 9-9m-2 2 2.5 2.5M15 7l2 2"/>', 15),
  signOut: s('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>', 15),
  warning: s('<path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>', 15),
  wand: s('<path d="m15 4 5 5L8 21l-5-5L15 4Z"/><path d="M12 7l5 5"/><path d="M5 3v2M3 5h2M19 15v2m-1-1h2"/>', 15),
  chart: s('<path d="M4 19h16"/><rect x="6" y="11" width="3" height="8" rx="1"/><rect x="11" y="7" width="3" height="12" rx="1"/><rect x="16" y="4" width="3" height="15" rx="1"/>', 15),
  doc: s('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', 15),
  layers: s('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16.5 9 5 9-5"/>', 15),
  clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', 15),
  moon: s('<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z"/>', 15),
  palette: s('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="13" cy="8.5" r="1" fill="currentColor"/><circle cx="16" cy="11.5" r="1" fill="currentColor"/><circle cx="10.5" cy="15" r="1.3" fill="currentColor"/>', 15),
  sparkles: s('<path d="m12 3 1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8-4.8-1.7 4.8-1.7L12 3Z"/><path d="M19 16v3M17.5 17.5h3"/>', 15),
  haptics: s('<rect x="7" y="4" width="10" height="16" rx="2.5"/><path d="M4 8.5v7M20 8.5v7M2 10.5v3M22 10.5v3"/>', 15),
  bell: s('<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8H3.5S6 15 6 9Z"/><path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0"/>', 15),
  gem: s('<path d="M6 4h12l4 5-10 11L2 9l4-5Z"/><path d="M2 9h20"/>', 15),
  dollar: s('<path d="M12 2v20M16.5 7.5c0-2-2-3-4.5-3s-4.5 1-4.5 3c0 4 9 2.5 9 7 0 2-2 3.2-4.5 3.2s-4.5-1.2-4.5-3.2"/>', 15),
  upload: s('<path d="M12 15V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>', 15),
  download: s('<path d="M12 4v11"/><path d="m7.5 11.5 4.5 4.5 4.5-4.5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>', 15),
  trash: s('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7"/>', 15),
  shield: s('<path d="M12 3 5 6v5.5c0 4.5 3 8.2 7 9.5 4-1.3 7-5 7-9.5V6l-7-3Z"/>', 15),
  chat: s('<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.2 8.7 8.7 0 0 1-3.8-.9L3 20.5l1.4-4.7a8 8 0 0 1-.9-3.8A8.3 8.3 0 0 1 12 3.8a8.4 8.4 0 0 1 9 7.7Z"/>', 15),
  home: s('<path d="m3 10.5 9-7.5 9 7.5"/><path d="M5.5 9.5V20h13V9.5"/>', 14),
  pin: s('<path d="M12 21s6.5-5.8 6.5-11a6.5 6.5 0 1 0-13 0c0 5.2 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.2"/>', 14),
  bus: s('<rect x="4" y="4" width="16" height="14" rx="3"/><path d="M4 11h16M8 18v2M16 18v2M8 15h.01M16 15h.01"/>', 14),
  plane: s('<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z"/>', 14),
  utensils: s('<path d="M6 3v7a2 2 0 0 0 4 0V3M8 3v18M16 3v18M16 3c2.2 0 3 2 3 5s-.8 4-3 4"/>', 14),
  bed: s('<path d="M3 18v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8"/><path d="M3 14h18M7 11v-1a1.5 1.5 0 0 1 3 0v1"/>', 14),
  building: s('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>', 14),
  bulb: s('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1.2 1.7 1.3 2.5h5.4c.1-.8.5-1.7 1.3-2.5A6 6 0 0 0 12 3Z"/>', 14),
  gradCap: s('<path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>', 15),
  trophy: s('<path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v5M8 20h8"/>', 14),
};
