import type { SVGProps } from 'react';

export interface BxIconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number | string;
}

function baseProps(props: BxIconProps, defaultStroke = 1.8) {
  const { size, strokeWidth = defaultStroke, className, style, ...rest } = props;
  return {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    width: size,
    height: size,
    className,
    style,
    'aria-hidden': rest['aria-hidden'] ?? true,
    ...rest,
  };
}

/* -------------------------------------------------------------------------- */
/*  BazarX Signature Navigation & Core Icons (subtle duotone architectural)   */
/* -------------------------------------------------------------------------- */

export function Home(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M3.6 10.6L11.1 4.2a1.4 1.4 0 011.8 0l7.5 6.4V18.8a2.2 2.2 0 01-2.2 2.2H5.8a2.2 2.2 0 01-2.2-2.2v-8.2z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M9.4 21v-5.6a1.4 1.4 0 011.4-1.4h2.4a1.4 1.4 0 011.4 1.4V21" fill="currentColor" fillOpacity="0.2" />
    </svg>
  );
}

export function Search(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="10.7" cy="10.7" r="6.7" fill="currentColor" fillOpacity="0.1" />
      <path d="M15.8 15.8l4.4 4.4" strokeWidth={Number(props.strokeWidth ?? 1.85) + 0.15} />
    </svg>
  );
}

export function Heart(props: BxIconProps) {
  const isFilled = typeof props.className === 'string' && props.className.includes('fill-');
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12 20.1c-.4 0-.8-.15-1.15-.4C6.6 16.55 3.6 13.7 3.6 9.95 3.6 7 5.85 4.8 8.6 4.8c1.55 0 2.75.7 3.4 1.75.65-1.05 1.85-1.75 3.4-1.75 2.75 0 5 2.2 5 5.15 0 3.75-3 6.6-7.25 9.75-.35.25-.75.4-1.15.4z"
        fill={isFilled ? 'currentColor' : 'currentColor'}
        fillOpacity={isFilled ? '1' : '0.1'}
      />
    </svg>
  );
}

export function ShoppingBag(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M5.2 8.2h13.6l1.1 10.6a2 2 0 01-2 2.2H6.1a2 2 0 01-2-2.2L5.2 8.2z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M8.6 8.2V6.6a3.4 3.4 0 016.8 0v1.6" />
      <path d="M9.6 12.2a2.4 2.4 0 004.8 0" opacity="0.72" />
    </svg>
  );
}

export function MessageSquare(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M4.2 6.8A2.8 2.8 0 017 4h10a2.8 2.8 0 012.8 2.8v7A2.8 2.8 0 0117 16.6H9.8L5.4 20a.65.65 0 01-1.2-.38V6.8z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M8.4 9.5h7.2M8.4 12.7h4.4" opacity="0.78" />
    </svg>
  );
}

export function MessageCircle(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12 3.8a8.2 8.2 0 00-7.05 12.4L3.8 20.2l4.15-1.1A8.2 8.2 0 1012 3.8z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="8.8" cy="12" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15.2" cy="12" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function User(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="8.2" r="3.6" fill="currentColor" fillOpacity="0.14" />
      <path
        d="M4.8 19.6c0-3.2 3.2-5.4 7.2-5.4s7.2 2.2 7.2 5.4"
        fill="currentColor"
        fillOpacity="0.1"
      />
    </svg>
  );
}

export function UserCheck(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="9.6" cy="8.2" r="3.4" fill="currentColor" fillOpacity="0.14" />
      <path d="M3.8 19.4c0-3 2.6-5.2 5.8-5.2 1.4 0 2.7.4 3.7 1.1" />
      <path d="M15.4 16.8l1.9 1.9 3.6-3.8" />
    </svg>
  );
}

export function Users(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="9.2" cy="8.4" r="3.2" fill="currentColor" fillOpacity="0.14" />
      <path d="M3.5 19.2c0-2.8 2.5-4.9 5.7-4.9s5.7 2.1 5.7 4.9" />
      <circle cx="16.4" cy="9.2" r="2.4" opacity="0.7" />
      <path d="M17 14.5c2 .5 3.6 2 3.6 4.4" opacity="0.7" />
    </svg>
  );
}

export function Bell(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12 3.8a5.4 5.4 0 00-5.4 5.4v3.9l-1.9 2.7a.8.8 0 00.65 1.25h13.3a.8.8 0 00.65-1.25l-1.9-2.7V9.2A5.4 5.4 0 0012 3.8z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M9.8 19.2a2.4 2.4 0 004.4 0" />
    </svg>
  );
}

export function BellOff(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M9.2 4.6A5.4 5.4 0 0117.4 9.2v3.9l1.2 1.7" />
      <path d="M6.6 9.2v3.9l-1.9 2.7a.8.8 0 00.65 1.25h10.8" fill="currentColor" fillOpacity="0.08" />
      <path d="M9.8 19.2a2.4 2.4 0 004.4 0" />
      <path d="M3.6 3.6l16.8 16.8" />
    </svg>
  );
}

export function Store(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M4.2 9.2l1.6-4.7h12.4l1.6 4.7"
        fill="currentColor"
        fillOpacity="0.15"
      />
      <path d="M3.8 9.2a2.7 2.7 0 005.4 0 2.8 2.8 0 005.6 0 2.7 2.7 0 005.4 0" />
      <path d="M5.4 11.8v6.8a1.6 1.6 0 001.6 1.6h10a1.6 1.6 0 001.6-1.6v-6.8" fill="currentColor" fillOpacity="0.08" />
      <rect x="9.6" y="14.2" width="4.8" height="6" rx="1" fill="currentColor" fillOpacity="0.18" />
    </svg>
  );
}

export function Bookmark(props: BxIconProps) {
  const isFilled = typeof props.className === 'string' && props.className.includes('fill-');
  return (
    <svg {...baseProps(props)}>
      <path
        d="M6.2 4.8A1.8 1.8 0 018 3h8a1.8 1.8 0 011.8 1.8V20.5L12 16.8l-5.8 3.7V4.8z"
        fill="currentColor"
        fillOpacity={isFilled ? '1' : '0.12'}
      />
    </svg>
  );
}

export function MapPin(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12 20.6s6.4-5.7 6.4-10.4a6.4 6.4 0 10-12.8 0c0 4.7 6.4 10.4 6.4 10.4z"
        fill="currentColor"
        fillOpacity="0.13"
      />
      <circle cx="12" cy="10.1" r="2.2" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}

export function Send(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M20.6 4.2L3.5 10.8l6.8 2.6 2.6 6.8 7.7-16z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M10.3 13.4l5.2-5.2" opacity="0.8" />
    </svg>
  );
}

export function Phone(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M6.8 3.8h3.1l1.4 3.9-2 1.6a12.5 12.5 0 005.4 5.4l1.6-2 3.9 1.4v3.1a2 2 0 01-2.2 2C9.7 18.6 5.4 14.3 4.8 6a2 2 0 012-2.2z"
        fill="currentColor"
        fillOpacity="0.12"
      />
    </svg>
  );
}

export function Mail(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.6" fill="currentColor" fillOpacity="0.12" />
      <path d="M4.3 6.8l7.05 5.1a1.1 1.1 0 001.3 0l7.05-5.1" />
    </svg>
  );
}

export function LogOut(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M9.6 4.2H6.4A2.2 2.2 0 004.2 6.4v11.2a2.2 2.2 0 002.2 2.2h3.2" />
      <path d="M15.4 8.2L19.6 12l-4.2 3.8" />
      <path d="M9.5 12h10" />
    </svg>
  );
}

export function Smartphone(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="6.6" y="2.8" width="10.8" height="18.4" rx="2.8" fill="currentColor" fillOpacity="0.12" />
      <path d="M10.2 5.6h3.6" opacity="0.65" />
      <circle cx="12" cy="18.1" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Globe(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="8.6" fill="currentColor" fillOpacity="0.1" />
      <ellipse cx="12" cy="12" rx="3.7" ry="8.6" />
      <path d="M3.8 12h16.4" />
    </svg>
  );
}

export function Globe2(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="8.6" fill="currentColor" fillOpacity="0.1" />
      <path d="M4.2 9.4h4.4l2 2.3-1.4 3.4 2.4 2.2v2.9" />
      <path d="M19.8 10.6h-3.6l-1.5 2.4 1.8 2.2-.8 3.2" />
    </svg>
  );
}

export function Sun(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="4.1" fill="currentColor" fillOpacity="0.18" />
      <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5L17 7M7 17l-1.5 1.5" />
    </svg>
  );
}

export function Moon(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M19.4 14.3A7.8 7.8 0 019.7 4.6a8.2 8.2 0 109.7 9.7z"
        fill="currentColor"
        fillOpacity="0.15"
      />
    </svg>
  );
}

export function LayoutGrid(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2.1" fill="currentColor" fillOpacity="0.15" />
      <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2.1" />
      <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2.1" />
      <rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2.1" fill="currentColor" fillOpacity="0.15" />
    </svg>
  );
}

export function LayoutDashboard(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="3.5" y="3.5" width="7.5" height="9.2" rx="2" fill="currentColor" fillOpacity="0.15" />
      <rect x="13.5" y="3.5" width="7" height="5.5" rx="1.8" />
      <rect x="13.5" y="11.3" width="7" height="9.2" rx="2" fill="currentColor" fillOpacity="0.15" />
      <rect x="3.5" y="15" width="7.5" height="5.5" rx="1.8" />
    </svg>
  );
}

export function Settings(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="3.1" fill="currentColor" fillOpacity="0.18" />
      <path d="M12 3.4l1.3 2.1 2.4-.2 1.2 2.1 2.2 1-.3 2.5 1.4 2-1.4 2 .3 2.5-2.2 1-1.2 2.1-2.4-.2L12 20.6l-1.3-2.1-2.4.2-1.2-2.1-2.2-1 .3-2.5-1.4-2 1.4-2-.3-2.5 2.2-1 1.2-2.1 2.4.2L12 3.4z" fill="currentColor" fillOpacity="0.06" />
    </svg>
  );
}

export function Activity(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M3.2 12h3.4l2.4-6.2 4 12.4 2.8-6.2h5" />
      <circle cx="12" cy="12" r="9" opacity="0.14" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Trust, Status & Marketplace Domain Icons                                  */
/* -------------------------------------------------------------------------- */

export function BadgeCheck(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12 2.6l2.4 1.9 3 .2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3 .2L12 21.4l-2.4-1.9-3-.2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3-.2L12 2.6z"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path d="M8.7 12.2l2.2 2.2 4.5-4.7" strokeWidth={Number(props.strokeWidth ?? 1.9) + 0.15} />
    </svg>
  );
}

export function ShieldCheck(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12 3.2l7.6 3v6.1c0 4.6-3.2 7.8-7.6 9.3-4.4-1.5-7.6-4.7-7.6-9.3V6.2l7.6-3z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M8.9 12.3l2.1 2.1 4.2-4.4" />
    </svg>
  );
}

export function ShieldAlert(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12 3.2l7.6 3v6.1c0 4.6-3.2 7.8-7.6 9.3-4.4-1.5-7.6-4.7-7.6-9.3V6.2l7.6-3z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M12 8.6v4.6" />
      <circle cx="12" cy="16.2" r="0.95" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CheckCircle2(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.13" />
      <path d="M8.4 12.2l2.4 2.4 4.8-5" />
    </svg>
  );
}

export function AlertCircle(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.12" />
      <path d="M12 8v4.8" />
      <circle cx="12" cy="15.8" r="0.95" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function AlertTriangle(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M10.45 4.4L3.2 17.2a1.75 1.75 0 001.55 2.6h14.5a1.75 1.75 0 001.55-2.6L13.55 4.4a1.75 1.75 0 00-3.1 0z"
        fill="currentColor"
        fillOpacity="0.13"
      />
      <path d="M12 9.4v4.2" />
      <circle cx="12" cy="16.5" r="0.95" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Lock(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="5" y="10.6" width="14" height="9.4" rx="2.6" fill="currentColor" fillOpacity="0.13" />
      <path d="M8.4 10.6V8a3.6 3.6 0 017.2 0v2.6" />
      <circle cx="12" cy="15.3" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Star(props: BxIconProps) {
  const isFilled = typeof props.className === 'string' && props.className.includes('fill-');
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12 3.3l2.55 5.2 5.75.85-4.15 4.05.98 5.7L12 16.4l-5.13 2.7.98-5.7L3.7 9.35l5.75-.85L12 3.3z"
        fill="currentColor"
        fillOpacity={isFilled ? '1' : '0.1'}
      />
    </svg>
  );
}

export function Flame(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12.4 3.2c.6 3.4-2.1 5.4-2.1 8.1a2.7 2.7 0 005.4 0c0-1.3-.5-2.6-1.3-3.7 2.5 1.8 4.4 4.8 4.4 7.7a6.8 6.8 0 01-13.6 0c0-3.8 2.6-6.9 5.2-9.5.7-.7 1.4-1.6 2-2.6z"
        fill="currentColor"
        fillOpacity="0.16"
      />
    </svg>
  );
}

export function Zap(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M13.2 3L4.8 13.4h6.4l-.8 7.6 8.8-10.6h-6.4l.4-7.4z"
        fill="currentColor"
        fillOpacity="0.16"
      />
    </svg>
  );
}

export function Clock(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="8.6" fill="currentColor" fillOpacity="0.1" />
      <path d="M12 7.2V12l3.3 2" />
    </svg>
  );
}

export function Percent(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M18.2 5.8L5.8 18.2" />
      <circle cx="7.4" cy="7.4" r="2.7" fill="currentColor" fillOpacity="0.16" />
      <circle cx="16.6" cy="16.6" r="2.7" fill="currentColor" fillOpacity="0.16" />
    </svg>
  );
}

export function Tag(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M4 11.4V5.6A1.6 1.6 0 015.6 4h5.8l8.2 8.2a1.9 1.9 0 010 2.7l-4.7 4.7a1.9 1.9 0 01-2.7 0L4 11.4z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="8.6" cy="8.6" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CreditCard(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.6" fill="currentColor" fillOpacity="0.12" />
      <path d="M3 10.2h18" />
      <path d="M7.2 14.6h3.6" opacity="0.7" />
    </svg>
  );
}

export function Truck(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="2.8" y="6.2" width="11.4" height="9.4" rx="1.6" fill="currentColor" fillOpacity="0.12" />
      <path d="M14.2 9.4h3.5l2.7 3.2v3h-6.2V9.4z" fill="currentColor" fillOpacity="0.18" />
      <circle cx="7.4" cy="17.2" r="2" fill="currentColor" fillOpacity="0.12" />
      <circle cx="17.2" cy="17.2" r="2" fill="currentColor" fillOpacity="0.12" />
    </svg>
  );
}

export function Package(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M12 3.2l7.8 4.4v8.8L12 20.8l-7.8-4.4V7.6L12 3.2z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M4.2 7.6L12 12l7.8-4.4M12 12v8.8M8.1 5.4l7.8 4.4" opacity="0.82" />
    </svg>
  );
}

export function Building2(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="4.5" y="3.8" width="9.8" height="16.4" rx="1.8" fill="currentColor" fillOpacity="0.12" />
      <path d="M14.3 9.8h3.6a1.6 1.6 0 011.6 1.6v8.8h-5.2" fill="currentColor" fillOpacity="0.18" />
      <path d="M8 8h2.8M8 11.6h2.8M9.4 20.2v-3.8" />
    </svg>
  );
}

export function Flag(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5.4 20.4V4.2" />
      <path
        d="M5.4 5h12.2l-2.3 4.1 2.3 4.1H5.4V5z"
        fill="currentColor"
        fillOpacity="0.14"
      />
    </svg>
  );
}

export function BookOpen(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4 5.8A2 2 0 016 4h5.8v15.4H6a2 2 0 00-2 1.1V5.8z" fill="currentColor" fillOpacity="0.1" />
      <path d="M20 5.8A2 2 0 0018 4h-6.2v15.4H18a2 2 0 012 1.1V5.8z" fill="currentColor" fillOpacity="0.16" />
    </svg>
  );
}

export function Megaphone(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M4.2 10.6h3.2L17.4 5.4v13.2L7.4 13.4H4.2a1.2 1.2 0 01-1.2-1.2v-.4a1.2 1.2 0 011.2-1.2z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M7.6 13.4l1.1 4.6a1.4 1.4 0 002.7-.6l-.7-2.8" />
      <path d="M20.2 9.8a3.2 3.2 0 010 4.4" />
    </svg>
  );
}

export function FileText(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M6.4 3.4h7.8l4.4 4.4v11.6a1.8 1.8 0 01-1.8 1.8H6.4a1.8 1.8 0 01-1.8-1.8V5.2a1.8 1.8 0 011.8-1.8z"
        fill="currentColor"
        fillOpacity="0.11"
      />
      <path d="M14 3.4V8h4.6M8.6 12.2h6.8M8.6 15.8h4.6" />
    </svg>
  );
}

export function FileSpreadsheet(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M6.4 3.4h7.8l4.4 4.4v11.6a1.8 1.8 0 01-1.8 1.8H6.4a1.8 1.8 0 01-1.8-1.8V5.2a1.8 1.8 0 011.8-1.8z"
        fill="currentColor"
        fillOpacity="0.11"
      />
      <path d="M14 3.4V8h4.6M8.4 12.4h7.2M8.4 16h7.2M12 12.4v7.2" />
    </svg>
  );
}

export function FolderOpen(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M3.6 7.4a2 2 0 012-2h3.8l1.9 2.2h7.1a2 2 0 012 2v1.2H5.6l-2 7.2V7.4z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M4.6 18.6l1.7-7.8h14.1l-1.7 7.8a1.6 1.6 0 01-1.6 1.2H6.2a1.6 1.6 0 01-1.6-1.2z"
        fill="currentColor"
        fillOpacity="0.18"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Clean Optical UI Controls (light, sharp, restrained)                      */
/* -------------------------------------------------------------------------- */

export function X(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6.4 6.4l11.2 11.2M17.6 6.4L6.4 17.6" />
    </svg>
  );
}

export function Check(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5 12.6l4.4 4.4L19 7.2" />
    </svg>
  );
}

export function CheckCheck(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M3.2 12.6l4 4L15.4 7.8" />
      <path d="M9.6 16.6l1.2 1.2L20.8 7.8" opacity="0.72" />
    </svg>
  );
}

export function ChevronRight(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M9.5 6.4L15.1 12l-5.6 5.6" />
    </svg>
  );
}

export function ChevronLeft(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M14.5 6.4L8.9 12l5.6 5.6" />
    </svg>
  );
}

export function ChevronDown(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6.4 9.5L12 15.1l5.6-5.6" />
    </svg>
  );
}

export function ChevronUp(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6.4 14.5L12 8.9l5.6 5.6" />
    </svg>
  );
}

export function ArrowRight(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5 12h14M13.6 6.6L19 12l-5.4 5.4" />
    </svg>
  );
}

export function ArrowLeft(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M19 12H5M10.4 6.6L5 12l5.4 5.4" />
    </svg>
  );
}

export function ArrowDown(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 5v14M6.6 13.6L12 19l5.4-5.4" />
    </svg>
  );
}

export function ArrowUpCircle(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.12" />
      <path d="M12 15.8V8.4M8.6 11.8L12 8.4l3.4 3.4" />
    </svg>
  );
}

export function Plus(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 5.4v13.2M5.4 12h13.2" />
    </svg>
  );
}

export function Minus(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5.6 12h12.8" />
    </svg>
  );
}

export function PlusSquare(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="4" y="4" width="16" height="16" rx="4" fill="currentColor" fillOpacity="0.12" />
      <path d="M12 8.4v7.2M8.4 12h7.2" />
    </svg>
  );
}

export function MoreVertical(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="6" r="1.45" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.45" fill="currentColor" stroke="none" />
      <circle cx="12" cy="18" r="1.45" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ExternalLink(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M14.2 4.6h5.2v5.2M19.2 4.8L11 13" />
      <path d="M10.4 5.8H6.4a2 2 0 00-2 2v9.8a2 2 0 002 2h9.8a2 2 0 002-2v-4" />
    </svg>
  );
}

export function Download(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 4.4v10.2M7.8 10.6L12 14.8l4.2-4.2" />
      <path d="M4.6 16.4v1.8a1.8 1.8 0 001.8 1.8h11.2a1.8 1.8 0 001.8-1.8v-1.8" />
    </svg>
  );
}

export function Upload(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 14.8V4.6M7.8 8.6L12 4.4l4.2 4.2" />
      <path d="M4.6 16.4v1.8a1.8 1.8 0 001.8 1.8h11.2a1.8 1.8 0 001.8-1.8v-1.8" />
    </svg>
  );
}

export function Copy(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="8.8" y="8.8" width="11.2" height="11.2" rx="2.4" fill="currentColor" fillOpacity="0.12" />
      <path d="M15.2 8.8V6.2A2.2 2.2 0 0013 4H6.2A2.2 2.2 0 004 6.2V13a2.2 2.2 0 002.2 2.2h2.6" />
    </svg>
  );
}

export function Save(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M5.6 3.8h10.8l3.8 3.8v11a1.8 1.8 0 01-1.8 1.8H5.6a1.8 1.8 0 01-1.8-1.8v-13a1.8 1.8 0 011.8-1.8z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <rect x="7.8" y="13.2" width="8.4" height="7" rx="1.2" fill="currentColor" fillOpacity="0.16" />
      <path d="M8.6 3.8v4.4h6.4" />
    </svg>
  );
}

export function Trash2(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.2 6.8h15.6" />
      <path d="M9.4 6.8V5.1a1.4 1.4 0 011.4-1.4h2.4a1.4 1.4 0 011.4 1.4v1.7" />
      <path d="M6.4 6.8l.9 11.6a2 2 0 002 1.8h5.4a2 2 0 002-1.8l.9-11.6" fill="currentColor" fillOpacity="0.11" />
      <path d="M10.4 11v5M13.6 11v5" opacity="0.7" />
    </svg>
  );
}

export function Pencil(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path
        d="M15.8 4.4l3.8 3.8L8.8 19l-4.6 1 1-4.6L15.8 4.4z"
        fill="currentColor"
        fillOpacity="0.13"
      />
      <path d="M13.6 6.6l3.8 3.8" opacity="0.75" />
    </svg>
  );
}

export function RefreshCw(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M19.4 11.2a7.5 7.5 0 00-13.2-4.2L4.2 9.2" />
      <path d="M4.2 4.8v4.4h4.4" />
      <path d="M4.6 12.8a7.5 7.5 0 0013.2 4.2l2-2.2" />
      <path d="M19.8 19.2v-4.4h-4.4" />
    </svg>
  );
}

export function RotateCcw(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.6 10.6a7.6 7.6 0 111.7 5.2" />
      <path d="M4.4 5.8v4.8h4.8" />
    </svg>
  );
}

export function Loader2(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="8.4" opacity="0.2" />
      <path d="M12 3.6a8.4 8.4 0 018.4 8.4" />
    </svg>
  );
}

export function SlidersHorizontal(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4 7.4h16M4 16.6h16" />
      <circle cx="9" cy="7.4" r="2.3" fill="currentColor" fillOpacity="0.22" />
      <circle cx="15" cy="16.6" r="2.3" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}

export function ImagePlus(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="3.5" y="4.5" width="14" height="14" rx="2.8" fill="currentColor" fillOpacity="0.11" />
      <path d="M3.8 15l3.6-3.6 3.2 3.2 2.4-2.4 4.2 4.2" />
      <circle cx="8.3" cy="8.7" r="1.3" fill="currentColor" stroke="none" />
      <path d="M19.2 4.6v4.6M16.9 6.9h4.6" />
    </svg>
  );
}

export function Share(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3.8v11M8.2 7.6L12 3.8l3.8 3.8" />
      <path d="M5.4 11.4v6.8a2 2 0 002 2h9.2a2 2 0 002-2v-6.8" />
    </svg>
  );
}

export function Share2(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="6.2" cy="12" r="2.4" fill="currentColor" fillOpacity="0.18" />
      <circle cx="17.8" cy="6.2" r="2.4" fill="currentColor" fillOpacity="0.18" />
      <circle cx="17.8" cy="17.8" r="2.4" fill="currentColor" fillOpacity="0.18" />
      <path d="M8.4 10.9l7.2-3.6M8.4 13.1l7.2 3.6" />
    </svg>
  );
}

export function WifiOff(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.2 4.2l15.6 15.6" />
      <path d="M8.6 15.2a5.4 5.4 0 016.2-.5" />
      <path d="M5.2 11.8a9.8 9.8 0 013.4-2.1M14 9.5a9.8 9.8 0 014.8 2.3" />
      <circle cx="12" cy="18.6" r="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* Social Brand Marks (clean vector marks) */
export function Instagram(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="currentColor" fillOpacity="0.1" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="16.9" cy="7.1" r="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Music2(props: BxIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M13.5 4.2v11.6a3.4 3.4 0 11-2.5-3.28" fill="currentColor" fillOpacity="0.12" />
      <path d="M13.5 4.2c.6 2.5 2.4 4.1 5 4.3" />
    </svg>
  );
}
