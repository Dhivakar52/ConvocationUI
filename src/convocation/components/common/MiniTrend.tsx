interface MiniTrendProps {
  color?: string
}

export function MiniTrend({ color = '#166fe5' }: MiniTrendProps) {
  return (
    <svg viewBox="0 0 102 26" className="spark">
      <polyline
        points="1,22 16,18 30,20 44,10 58,14 72,7 86,9 100,2"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default MiniTrend
