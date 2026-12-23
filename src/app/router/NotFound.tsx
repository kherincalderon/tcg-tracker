import { Link } from 'react-router'

export const NotFound = () => {
  return (
    <section>
      <h1 className="text-2xl font-semibold">No encontrada</h1>
      <Link className="mt-2 inline-block underline" to="/partidas">
        Ir a partidas
      </Link>
    </section>
  )
}
