import React from 'react'
import type { BadgeTone } from '../../types'

interface BadgeProps {
  children: React.ReactNode
  tone?: BadgeTone
}

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return (
    <span className={`badge ${tone}`}>
      <i />
      {children}
    </span>
  )
}

export default Badge
