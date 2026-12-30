import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { expectNoAxeViolations } from '../../../tests/axe';
import { ArticleHeader, ArticleMeta, Series } from './index';

const published = { date: '2026-01-12', label: 'January 12, 2026' };

describe('ArticleMeta', () => {
  it('renders author and <time> elements, and omits Updated when absent', () => {
    const { container, rerender } = render(
      <ArticleMeta author={{ name: 'Tyler', href: '/me' }} published={published} />,
    );
    expect(screen.getByRole('link', { name: 'Tyler' })).toHaveAttribute('href', '/me');
    expect(container.querySelectorAll('time')).toHaveLength(1);
    expect(container.querySelector('time')).toHaveAttribute('datetime', '2026-01-12');
    expect(container).not.toHaveTextContent('Updated');
    rerender(
      <ArticleMeta
        published={published}
        updated={{ date: '2026-02-01', label: 'February 1, 2026' }}
      />,
    );
    expect(container).toHaveTextContent('Updated February 1, 2026');
  });
});

describe('ArticleHeader', () => {
  it('renders a plain title, source link, named topic list and byline', async () => {
    const { container } = render(
      <main>
        <ArticleHeader
          title="Designing for the timetable"
          source={{ href: 'https://github.com/x/y', label: 'View source on GitHub →' }}
          topics={{
            label: 'Topics',
            items: [
              { href: '/t/design/', label: 'Design' },
              { href: '/t/rail/', label: 'Rail' },
            ],
          }}
          meta={<ArticleMeta published={published} />}
          printSource={{ href: 'https://example.com/p', label: 'example.com/p' }}
        />
      </main>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Designing for the timetable',
    );
    expect(screen.getByRole('heading', { level: 1 }).querySelector('a')).toBeNull();
    expect(screen.getByRole('list', { name: 'Topics' })).toHaveClass('om-tag-list--links');
    expect(screen.getAllByRole('link', { name: /Design|Rail/ })).toHaveLength(2);
    expect(screen.getByRole('list', { name: 'Topics' }).textContent).not.toMatch(/[#,]/);
    expect(container.querySelector('.om-print-only')).toHaveTextContent('Read online');
    await expectNoAxeViolations(container);
  });

  it('omits the topics block without topics', () => {
    const { container } = render(<ArticleHeader title="T" />);
    expect(container.querySelector('.om-article-header__topics')).toBeNull();
  });
});

describe('Series', () => {
  const parts = [
    { title: 'One', href: '/a/' },
    { title: 'Two', href: '/b/' },
    { title: 'Three', href: '/c/' },
  ];

  it('renders nothing with fewer than two parts', () => {
    const { container } = render(<Series title="S" href="/s/" current="/a/" parts={[parts[0]!]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('marks the current part with aria-current and an h2 by default', async () => {
    const { container } = render(
      <main>
        <h1>Title</h1>
        <Series title="Railway" href="/s/" current="/b/" parts={parts} />
      </main>,
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Series: Railway');
    const current = container.querySelector('[aria-current="page"]')!;
    expect(current.tagName).toBe('SPAN');
    expect(current).toHaveTextContent('Two');
    expect(screen.getAllByRole('link', { name: /One|Three|Railway/ })).toHaveLength(3);
    expect(screen.getByRole('navigation', { name: /Series: Railway/ })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('supports another heading level', () => {
    render(<Series title="S" href="/s/" current="/a/" parts={parts} headingLevel={3} />);
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });
});
