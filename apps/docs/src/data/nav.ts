export interface NavGroup {
  heading: string;
  items: { label: string; href: string }[];
}
export const nav: NavGroup[] = [
  {
    heading: 'Foundations',
    items: [
      { label: 'Philosophy', href: '/philosophy' },
      { label: 'Color', href: '/color' },
      { label: 'Typography', href: '/typography' },
      { label: 'Themes', href: '/themes' },
    ],
  },
  { heading: 'Brand', items: [{ label: 'Guidelines', href: '/brand' }] },
  {
    heading: 'Build',
    items: [
      { label: 'Components', href: '/components' },
      { label: 'Playground', href: '/playground' },
      { label: 'Installation', href: '/install' },
      { label: 'AI agents', href: '/agents' },
    ],
  },
  {
    heading: 'Examples',
    items: [
      { label: 'Overview', href: '/examples' },
      { label: 'Portfolio', href: '/examples/portfolio' },
      { label: 'Infrastructure', href: '/examples/infrastructure' },
      { label: 'Affordability', href: '/examples/affordability' },
    ],
  },
  {
    heading: 'Project',
    items: [
      { label: 'Accessibility', href: '/accessibility' },
      { label: 'Manual checks', href: '/accessibility-checks' },
      { label: 'Contributing', href: '/contributing' },
      { label: 'Decisions', href: '/decisions' },
      { label: 'Limitations', href: '/limitations' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
];
