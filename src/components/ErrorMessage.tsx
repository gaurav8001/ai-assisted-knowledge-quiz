import React from 'react'

export default function ErrorMessage({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div className="card error fade-in" role="alert">
      {message}
    </div>
  )
}
