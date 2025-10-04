import React from 'react'

export default function ProgressBar({ value }: { value: number }) {
  const clampedValue = Math.min(100, Math.max(0, value))
  
  return (
    <div 
      className="progress transition-all" 
      role="progressbar"
      aria-valuemin={0} 
      aria-valuemax={100} 
      aria-valuenow={clampedValue}
    >
      <div 
        className="progress-bar-fill transition-transform" 
        style={{ width: `${clampedValue}%` }} 
      />
    </div>
  )
}