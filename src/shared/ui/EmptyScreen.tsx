interface EmptyScreenProps {
  title: string
  message: string
}

export function EmptyScreen({ title, message }: EmptyScreenProps) {
  return (
    <section>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 opacity-70">{message}</p>
    </section>
  )
}
