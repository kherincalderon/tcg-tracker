import type { ReactNode } from 'react'

interface EmptyScreenProps {
  title: string
  message: string
  children?: ReactNode
}

export const EmptyScreen = ({ title, message, children }: EmptyScreenProps) => {
  return (
    <section>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 opacity-70">{message}</p>
      {children}
    </section>
  )
}
