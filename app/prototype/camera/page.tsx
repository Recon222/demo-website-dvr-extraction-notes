import Bench from './Bench'

export const metadata = { title: 'DVREN | camera bench', robots: { index: false, follow: false } }

/** A bare stage for the 3D camera: used to tune it and to capture its posters. */
export default function Page() {
  return <Bench />
}
