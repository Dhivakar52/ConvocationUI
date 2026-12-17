interface RegistrationNumberButtonProps {
  value?: string | number | null
  onClick: () => void
  className?: string
}

export function RegistrationNumberButton({
  value,
  onClick,
  className = '',
}: RegistrationNumberButtonProps) {
  const label = value == null || value === '' ? '—' : String(value)

  return (
    <button
      type="button"
      className={`table-reg-num registration-number-button ${className}`.trim()}
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
      aria-label={`View student details for registration number ${label}`}
      title="View student details"
      disabled={label === '—'}
    >
      {label}
    </button>
  )
}
