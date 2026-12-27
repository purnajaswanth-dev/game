import { Fragment, type ReactNode } from 'react'

// Shared controls across RANG: deep royal purple, vibrant magenta, turquoise,
// saffron orange, golden yellow, and ivory white.

export interface MenuItem {
  label: string
  hint?: string
  danger?: boolean
  disabled?: boolean
}

interface MenuProps {
  items: MenuItem[]
  selected: number
  onSelect: (i: number) => void
  onActivate: (i: number) => void
  row?: boolean
  className?: string
}

export function RangEmblem({ className = 'h-8 w-8 text-[#C99A45]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="15" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.5" />
      <path d="M18 3 L22 14 L33 18 L22 22 L18 33 L14 22 L3 18 L14 14 Z" stroke="#E83E8C" strokeWidth="1.4" fill="#E83E8C" fillOpacity="0.18" />
      <path d="M18 8 L20.8 15.2 L28 18 L20.8 20.8 L18 28 L15.2 20.8 L8 18 L15.2 15.2 Z" stroke="#20B9B2" strokeWidth="1.2" fill="#20B9B2" fillOpacity="0.2" />
      <circle cx="18" cy="18" r="3" fill="#F2A83B" />
    </svg>
  )
}

export function Menu({ items, selected, onSelect, onActivate, row = false, className = '' }: MenuProps) {
  return (
    <nav className={`flex font-sans ${row ? 'flex-wrap gap-x-8 gap-y-3' : 'flex-col gap-2.5'} ${className}`}>
      {items.map((item, i) => {
        const chosen = i === selected
        return (
          <button
            key={item.label}
            disabled={item.disabled}
            onClick={() => onActivate(i)}
            onMouseEnter={() => !item.disabled && onSelect(i)}
            onFocus={() => onSelect(i)}
            className="group relative flex items-start gap-3.5 text-left transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
          >
            {!row && (
              <span
                className={`absolute top-2.5 -left-5 h-6 w-0.5 -translate-y-1/2 transition-opacity ${
                  item.danger ? 'bg-[#E83E8C] shadow-[0_0_10px_rgba(232,62,140,0.85)]' : 'bg-[#C99A45] shadow-[0_0_10px_rgba(201,154,69,0.85)]'
                } ${chosen ? 'opacity-100' : 'opacity-0'}`}
              />
            )}
            <span className="flex h-5 w-3 shrink-0 items-center justify-center">
              <span
                className={
                  chosen
                    ? item.danger
                      ? 'h-2.5 w-2.5 rotate-45 bg-[#E83E8C] shadow-[0_0_10px_rgba(232,62,140,0.9)]'
                      : 'h-2.5 w-2.5 rotate-45 bg-[#F2A83B] shadow-[0_0_10px_rgba(242,168,59,0.9)]'
                    : 'h-2 w-2 rotate-45 border border-[#C99A45]/55'
                }
              />
            </span>
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <span className="flex flex-col gap-1">
                <span
                  className={`text-sm font-bold tracking-[0.16em] whitespace-nowrap uppercase transition-colors ${
                    chosen
                      ? item.danger
                        ? 'text-[#E83E8C]'
                        : 'text-[#FFF1D8]'
                      : item.disabled
                        ? 'text-[#FFF1D8]/45'
                        : 'text-[#F7EBDD]/70 group-hover:text-[#FFF1D8]'
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className={`h-0.5 transition-[width] duration-200 ${
                    item.danger ? 'bg-[#E83E8C]' : 'bg-linear-to-r from-[#E83E8C] via-[#F2A83B] to-[#20B9B2]'
                  } ${chosen ? 'w-3/4' : 'w-0'}`}
                />
              </span>
              {(chosen || item.disabled) && item.hint && (
                <span className="font-serif text-base whitespace-nowrap text-[#F7EBDD]/75 italic">{item.hint}</span>
              )}
            </span>
          </button>
        )
      })}
    </nav>
  )
}

const chevron = (left: boolean, className = 'h-5 w-5') => (
  <svg viewBox="0 0 16 16" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={left ? 'm10 3-5 5 5 5' : 'm6 3 5 5-5 5'} />
  </svg>
)

const PAGE =
  'flex h-10 w-12 items-center justify-center text-[#faf6ee]/85 transition-colors hover:bg-[#d9268a]/20 hover:text-[#f5b82e] focus-visible:bg-[#d9268a]/20 focus-visible:text-[#f5b82e] active:bg-[#d9268a]/30'

export function Pager({ what, onStep }: { what: string; onStep: (step: number) => void }) {
  return (
    <div className="flex overflow-hidden rounded-sm border border-[#f5b82e]/35 bg-[#21103d]/85 backdrop-blur-md">
      <button onClick={() => onStep(-1)} aria-label={`Previous ${what}`} title={`Previous ${what} (←)`} className={PAGE}>
        {chevron(true)}
      </button>
      <span className="w-px bg-[#f5b82e]/25" />
      <button onClick={() => onStep(1)} aria-label={`Next ${what}`} title={`Next ${what} (→)`} className={PAGE}>
        {chevron(false)}
      </button>
    </div>
  )
}

interface ActionButtonProps {
  title: string
  line: string
  icon?: ReactNode
  onClick?: () => void
  primary?: boolean
  note?: string
  className?: string
}

export function ActionButton({ title, line, icon, onClick, primary, note, className = '' }: ActionButtonProps) {
  const look = primary
    ? 'border-2 border-[#C99A45] bg-linear-to-r from-[#E83E8C]/35 via-[#F2A83B]/20 to-[#252A32]/90 shadow-[0_0_24px_rgba(232,62,140,0.28)] hover:border-[#FFF1D8] hover:from-[#E83E8C]/45 hover:via-[#F2A83B]/30'
    : 'border border-[#C99A45]/35 bg-[#252A32]/85 hover:border-[#20B9B2]/80 hover:bg-[#2E343E]/90'
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      title={note}
      className={`flex items-center gap-4 rounded-sm px-5 py-3.5 text-left text-[#FFF1D8] transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 ${look} ${className}`}
    >
      {icon}
      <span>
        <span className="block font-display text-base font-semibold tracking-[0.12em] uppercase">{title}</span>
        <span className="block font-serif text-base text-[#F7EBDD]/80 italic">{line}</span>
      </span>
      {chevron(false, 'ml-auto h-5 w-5 text-[#F2A83B]')}
    </button>
  )
}

interface SegmentedProps<T> {
  label: string
  options: ReadonlyArray<{ id: T; label: string }>
  value: T
  onChange: (id: T) => void
  focused?: boolean
  disabled?: boolean
}

export function Segmented<T extends string | number | boolean>({ label, options, value, onChange, focused, disabled }: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`flex w-fit overflow-hidden rounded-sm border bg-[#21103d]/85 backdrop-blur-md ${focused ? 'border-[#f5b82e] shadow-[0_0_12px_rgba(245,184,46,0.3)]' : 'border-[#f5b82e]/25'}`}
    >
      {options.map((option, i) => (
        <Fragment key={String(option.id)}>
          {i > 0 && <span className="w-px bg-[#f5b82e]/20" />}
          <button
            type="button"
            role="radio"
            aria-checked={option.id === value}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            className={`px-4 py-1.5 text-xs font-bold tracking-[0.18em] whitespace-nowrap uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              option.id === value ? 'bg-[#d9268a]/35 text-[#f5b82e]' : 'text-[#faf6ee]/60 enabled:hover:text-[#faf6ee]'
            }`}
          >
            {option.label}
          </button>
        </Fragment>
      ))}
    </div>
  )
}
