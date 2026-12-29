import { bySlug } from '../data/components';

/** Island: renders the live demo for a component slug. */
export default function ComponentDemo({ slug }: { slug: string }) {
  const c = bySlug[slug];
  if (!c) return null;
  const { Demo } = c;
  return <Demo />;
}
