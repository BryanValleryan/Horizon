export function PlusIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true" className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function MinusIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true" className={className}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function CompassResetIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      <polygon points="12,7.5 14,12 12,16.5 10,12" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SidebarPanelIcon({ open = true, className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <rect x="3" y="4" width="18" height="16" />
      <path d="M15 4v16" />
      {open ? <path d="M8 9l3 3-3 3" /> : <path d="M11 9l-3 3 3 3" />}
    </svg>
  );
}

export function PlayIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <polygon points="7,5 19,12 7,19" />
    </svg>
  );
}

export function PauseIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="6" y="5" width="4" height="14" />
      <rect x="14" y="5" width="4" height="14" />
    </svg>
  );
}

export function VolumeIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <polygon points="4,9 8.5,9 13.5,5 13.5,19 8.5,15 4,15" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

export function StopIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="6" y="6" width="12" height="12" />
    </svg>
  );
}

export function PinIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <path d="M12 21s-6-6.2-6-11a6 6 0 1 1 12 0c0 4.8-6 11-6 11z" />
      <circle cx="12" cy="10" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function RouteIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <circle cx="6" cy="18" r="2.2" />
      <circle cx="18" cy="6" r="2.2" />
      <path d="M7.5 16.5C10 12 14 12 16.5 7.5" strokeDasharray="3 2.5" />
    </svg>
  );
}

export function TagIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <path d="M4 5h8l8 8-7 7-9-9V5z" />
      <circle cx="8.5" cy="9.5" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function GridIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" className={className}>
      <rect x="4" y="4" width="16" height="16" />
      <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
    </svg>
  );
}

export function QuizScrollIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <rect x="5" y="3.5" width="14" height="17" />
      <path d="M8.5 8.5h7M8.5 12.5h7M8.5 16.5h4.5" />
    </svg>
  );
}

export function AtlasMapIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <polygon points="3,6 9,4 15,6 21,4 21,18 15,20 9,18 3,20" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  );
}

export function CloseIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true" className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function CheckIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}

export function RetryIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <path d="M4 11a8 8 0 1 1 2.2 5.5" />
      <polyline points="4 6 4 11 9 11" />
    </svg>
  );
}

export function ArrowLeftIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <path d="M19 12H6" />
      <polyline points="11 7 6 12 11 17" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
      <path d="M5 12h13" />
      <polyline points="13 7 18 12 13 17" />
    </svg>
  );
}

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.7",
  strokeLinecap: "square",
  strokeLinejoin: "miter",
  "aria-hidden": "true",
};

export function CursorIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...base} className={className}>
      <path d="M5 3l14 7-6 2-2 6z" />
    </svg>
  );
}

export function AddPinIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...base} className={className}>
      <path d="M12 21s-6-5.6-6-10a6 6 0 0 1 12 0c0 4.400-6 10-6 10z" />
      <path d="M12 8.500v5M9.500 11h5" />
    </svg>
  );
}

export function LinkRouteIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...base} className={className}>
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="6" r="2" />
      <path d="M7 17c6 0 4-10 10-10" />
      <path d="M14.500 5.500L17 7l-1.500 2.500" />
    </svg>
  );
}

export function TrashIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
    </svg>
  );
}

export function DownloadIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...base} className={className}>
      <path d="M12 4v11M7 10.500l5 5 5-5M5 20h14" />
    </svg>
  );
}

export function UploadIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...base} className={className}>
      <path d="M12 16V5M7 9.500l5-5 5 5M5 20h14" />
    </svg>
  );
}

export function SwapIcon({ className = "w-4 h-4" }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" />
    </svg>
  );
}

export function MenuIcon({ className = "w-5 h-5" }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}
