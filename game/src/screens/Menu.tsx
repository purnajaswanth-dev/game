import { Fragment, type ReactNode } from 'react'

// Shared controls across Sacred Realms: deep midnight blue, warm ivory, antique gold, and subtle saffron.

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

export function SacredEmblem({ className = 'h-7 w-7 text-[#d4a84f]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
      <path d="M16 3.5 L19.5 12.5 L28.5 16 L19.5 19.5 L16 28.5 L12.5 19.5 L3.5 16 L12.5 12.5 Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 8.5 L18.2 13.8 L23.5 16 L18.2 18.2 L16 23.5 L13.8 18.2 L8.5 16 L13.8 13.8 Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
    </svg>
  )
}

export function Menu({ items, selected, onSelect, onActivate, row = false, className = '' }: MenuProps) {
  return (
    <nav className={`flex font-sans ${row ? 'flex-wrap gap-x-10 gap-y-3' : 'flex-col gap-3.5'} ${className}`}>
      {items.map((item, i) => {
        const chosen = i === selected
        return (
          <button
            key={item.label}
            disabled={item.disabled}
            onClick={() => onActivate(i)}
            onMouseEnter={() => !item.disabled && onSelect(i)}
            onFocus={() => onSelect(i)}
            className="group relative flex items-start gap-4 text-left transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
          >
            {!row && (
              <span
                className={`absolute top-2.5 -left-6 h-7 w-0.5 -translate-y-1/2 transition-opacity ${
                  item.danger ? 'bg-[#c23b2b] shadow-[0_0_10px_rgba(194,59,43,0.85)]' : 'bg-[#d4a84f] shadow-[0_0_10px_rgba(212,168,79,0.85)]'
                } ${chosen ? 'opacity-100' : 'opacity-0'}`}
              />
            )}
            <span className="flex h-5 w-3 shrink-0 items-center justify-center">
              <span
                className={
                  chosen
                    ? item.danger
                      ? 'h-2.5 w-2.5 rotate-45 bg-[#c23b2b] shadow-[0_0_10px_rgba(194,59,43,0.9)]'
                      : 'h-2.5 w-2.5 rotate-45 bg-[#e8c26d] shadow-[0_0_10px_rgba(232,194,109,0.9)]'
                    : 'h-2 w-2 rotate-45 border border-[#d4a84f]/55'
                }
              />
            </span>
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <span className="flex flex-col gap-1.5">
                <span
                  className={`text-sm font-bold tracking-[0.16em] whitespace-nowrap uppercase transition-colors ${
                    chosen
                      ? item.danger
                        ? 'text-red-400'
                        : 'text-[#f4ebd9]'
                      : item.disabled
                        ? 'text-[#f4ebd9]/45'
                        : 'text-[#f4ebd9]/65 group-hover:text-[#f4ebd9]'
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className={`h-0.5 transition-[width] duration-200 ${
                    item.danger ? 'bg-[#c23b2b]' : 'bg-linear-to-r from-[#d4a84f] to-[#d97724]'
                  } ${chosen ? 'w-3/4' : 'w-0'}`}
                />
              </span>
              {(chosen || item.disabled) && item.hint && (
                <span className="font-serif text-base whitespace-nowrap text-[#c99c68]/85 italic">{item.hint}</span>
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
  'flex h-10 w-12 items-center justify-center text-[#f4ebd9]/80 transition-colors hover:bg-[#d4a84f]/15 hover:text-[#e8c26d] focus-visible:bg-[#d4a84f]/15 focus-visible:text-[#e8c26d] active:bg-[#d4a84f]/25'

export function Pager({ what, onStep }: { what: string; onStep: (step: number) => void }) {
  return (
    <div className="flex overflow-hidden rounded-sm border border-[#d4a84f]/30 bg-[#0e1526]/85 backdrop-blur-md">
      <button onClick={() => onStep(-1)} aria-label={`Previous ${what}`} title={`Previous ${what} (←)`} className={PAGE}>
        {chevron(true)}
      </button>
      <span className="w-px bg-[#d4a84f]/25" />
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
    ? 'border-2 border-[#d4a84f] bg-linear-to-r from-[#d97724]/25 via-[#d4a84f]/15 to-[#0e1526]/90 shadow-[0_0_24px_rgba(212,168,79,0.28)] hover:border-[#e8c26d] hover:from-[#d97724]/35 hover:via-[#d4a84f]/25 focus-visible:border-[#e8c26d]'
    : 'border border-[#d4a84f]/30 bg-[#0e1526]/80 hover:border-[#d4a84f]/60 hover:bg-[#141e36]/90 focus-visible:border-[#d4a84f]/60'
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      title={note}
      className={`flex items-center gap-5 rounded-sm px-5 py-3.5 text-left text-[#f4ebd9] transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 ${look} ${className}`}
    >
      {icon}
      <span>
        <span className="block font-display text-base font-semibold tracking-[0.12em] uppercase">{title}</span>
        <span className="block font-serif text-base text-[#c99c68] italic">{line}</span>
      </span>
      {chevron(false, 'ml-auto h-5 w-5 text-[#d4a84f]')}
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
      className={`flex w-fit overflow-hidden rounded-sm border bg-[#0e1526]/85 backdrop-blur-md ${focused ? 'border-[#d4a84f] shadow-[0_0_12px_rgba(212,168,79,0.25)]' : 'border-[#d4a84f]/25'}`}
    >
      {options.map((option, i) => (
        <Fragment key={String(option.id)}>
          {i > 0 && <span className="w-px bg-[#d4a84f]/20" />}
          <button
            type="button"
            role="radio"
            aria-checked={option.id === value}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            className={`px-4 py-1.5 text-xs font-bold tracking-[0.18em] whitespace-nowrap uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              option.id === value ? 'bg-[#d4a84f]/25 text-[#e8c26d]' : 'text-[#f4ebd9]/55 enabled:hover:text-[#f4ebd9]'
            }`}
          >
            {option.label}
          </button>
        </Fragment>
      ))}
    </div>
  )
}
