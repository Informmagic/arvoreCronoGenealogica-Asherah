import type { SVGProps } from 'react'
const paths = {
  tree: <><rect x="9" y="2.5" width="6" height="5" rx="1"/><rect x="2.5" y="16.5" width="6" height="5" rx="1"/><rect x="15.5" y="16.5" width="6" height="5" rx="1"/><path d="M12 7.5v5m-6.5 4v-4h13v4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  people: <><circle cx="9" cy="7.5" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m2-15.4a3 3 0 0 1 0 5.8m1 3.7a4 4 0 0 1 3 3.9v2"/></>,
  rings: <><circle cx="9" cy="13" r="5"/><circle cx="15" cy="11" r="5"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/></>,
  upload: <path d="M12 16V4m-4 4 4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>,
  download: <path d="M12 4v12m-4-4 4 4 4-4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>,
  timeline: <path d="M4 5v14h16M7 8h6m-3 4h8m-5 4h7"/>,
  fit: <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5m-18 4 9 5 9-5"/></>,
  focus: <><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/></>,
  drag: <path d="M12 3v18m-3-3 3 3 3-3M9 6l3-3 3 3M3 12h18m-3-3 3 3-3 3M6 9l-3 3 3 3"/>,
  chevron: <path d="m9 6 6 6-6 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  broken: <path d="m5 15-1 1a3 3 0 0 0 4 4l4-4a3 3 0 0 0 0-4m7-3 1-1a3 3 0 0 0-4-4l-4 4a3 3 0 0 0 0 4M5 9h3M9 5v3m6 11v-3m4-1h-3"/>,
  cross: <path d="M12 4v16M7 9h10"/>,
  child: <><circle cx="12" cy="7" r="3"/><path d="M7 20v-3a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v3"/></>,
  edit: <path d="m15 5 4 4M4 20l4-.8L20 7a2 2 0 0 0-3-3L5 16l-1 4Z"/>,
  trash: <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  alert: <path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>,
  camera: <><path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z"/><circle cx="12" cy="13" r="3.5"/></>,
  chart: <path d="M4 20h16M7 16v-5m5 5V7m5 9v-8"/>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/></>,
  link: <path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1.5 1.5M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1.5-1.5"/>,
  leaf: <path d="M5 19c5-1 10-6 13-13M5 19c-5-9 2-15 15-15 0 12-7 18-15 15Z"/>,
}
export type IconName = keyof typeof paths
export default function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>
}
