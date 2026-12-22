interface LogoMarkProps {
  className?: string
}

export function LogoMark({ className = 'h-8 w-8' }: LogoMarkProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="15" fill="#1c1b18" />
      <path
        d="M19 45V19l26 26V19"
        fill="none"
        stroke="#f4efe4"
        strokeWidth="6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <circle cx="48" cy="16" r="5" fill="#d65138" />
    </svg>
  )
}
