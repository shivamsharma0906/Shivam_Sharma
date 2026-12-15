import './ChevronDivider.css'

export interface ChevronDividerProps {
  label?: string
}

export function ChevronDivider({ label }: ChevronDividerProps) {
  return (
    <div className="rg-divider" aria-hidden="true">
      <span className="rg-divider-line" />
      <span className="rg-divider-chevrons">
        <span className="rg-divider-chev" />
        <span className="rg-divider-chev" />
        <span className="rg-divider-chev is-muted" />
      </span>
      {label && <span className="rg-divider-label">{label}</span>}
      <span className="rg-divider-line" />
    </div>
  )
}
