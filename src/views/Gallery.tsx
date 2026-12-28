import { DIAGRAMS } from '../diagrams';

/** Development only: every diagram on one page, to spot overlaps. */
export default function Gallery() {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(DIAGRAMS).map(([id, D]) => <figure key={id} className="card p-3" id={`g-${id}`}><D d={{}} /><figcaption className="text-xs text-dim">{id}</figcaption></figure>)}</div>;
}
