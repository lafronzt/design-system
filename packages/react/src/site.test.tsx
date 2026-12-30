import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoAxeViolations } from '../../../tests/axe';
import {
  EntryCard,
  Hero,
  LinkList,
  PageHeader,
  Section,
  SiteFooter,
  SiteHeader,
  TagList,
} from './index';

const items = [
  { label: 'Home', href: '/', current: true },
  { label: 'About', href: '/about' },
];

describe('SiteHeader', () => {
  it('shows the toggle only after mount, expands, and Escape restores focus', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SiteHeader
        brand={{ href: '/', name: 'Tyler La Fronz', secondary: 'he/him' }}
        items={items}
      />,
    );
    const toggle = screen.getByRole('button', { name: 'Menu', hidden: true });
    expect(toggle).not.toHaveAttribute('hidden'); // enhanced after the first effect
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelector('header')).toHaveAttribute('data-enhanced');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(container.querySelector('header')).toHaveAttribute('data-open');

    await user.click(screen.getByRole('link', { name: 'About' }));
    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
    expect(container.querySelector('header')).not.toHaveAttribute('data-open');
  });

  it('marks the current page, shows the brand secondary text and has no axe violations', async () => {
    const { container } = render(
      <SiteHeader
        brand={{ href: '/', name: 'Tyler La Fronz', secondary: 'he/him' }}
        items={items}
      />,
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('he/him')).toHaveClass('om-site-header__brand-secondary');
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('can use the signature rule', () => {
    const { container } = render(
      <SiteHeader signature brand={{ href: '/', name: 'Name' }} items={items} />,
    );
    expect(container.querySelector('header')).toHaveClass('om-site-header--signature');
  });
});

describe('SiteFooter, Section, PageHeader and Hero', () => {
  it('renders contact in an address with optional slots', async () => {
    const { container } = render(
      <SiteFooter
        heading="Get in touch"
        contact={<a href="mailto:a@example.com">a@example.com</a>}
        legal="© 2026"
      />,
    );
    expect(screen.getByRole('heading', { name: 'Get in touch' })).toBeInTheDocument();
    expect(container.querySelector('address')).toContainElement(
      screen.getByRole('link', { name: 'a@example.com' }),
    );
    expect(container.querySelector('.om-site-footer__social')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('labels a Section by its heading and PageHeader renders the h1 and lead', async () => {
    const { container } = render(
      <main>
        <PageHeader title="Projects" lead="Things I built." />
        <Section title="Highlights">
          <p>Body</p>
        </Section>
      </main>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Highlights' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('Hero renders heading, status, actions and portrait slots', async () => {
    const { container } = render(
      <main>
        <Hero
          title="Hello"
          intro="Intro"
          status={{ label: 'Currently', children: 'Platform Engineer' }}
          actions={<a href="/resume">View resume</a>}
          portrait={<img src="/p.jpg" alt="Tyler" width="320" height="320" />}
        />
      </main>,
    );
    expect(screen.getByRole('region', { name: 'Hello' })).toBeInTheDocument();
    expect(screen.getByText('Currently')).toHaveClass('om-hero__status-label');
    expect(screen.getByRole('img', { name: 'Tyler' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe('EntryCard, TagList and LinkList', () => {
  it('EntryCard extends Card with a linked title, status, tags and bottom link row', async () => {
    const { container } = render(
      <EntryCard
        compact
        slide
        title="Project"
        href="/p"
        status={{ label: 'Live', tone: 'success' }}
        date="2026"
        summary="Summary"
        tags={['Go', 'CSS']}
        tagsLabel="Technologies"
        links={
          <a href="/p">
            Open<span className="om-visually-hidden">{' Project'}</span> →
          </a>
        }
      />,
    );
    const card = container.querySelector('article');
    expect(card).toHaveClass(
      'om-card',
      'om-card--accent',
      'om-entry-card',
      'om-entry-card--compact',
    );
    expect(card).toHaveClass('om-carousel__slide');
    expect(screen.getByRole('link', { name: 'Project' })).toHaveAttribute('href', '/p');
    expect(screen.getByRole('list', { name: 'Technologies' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open\s*Project/ })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('TagList is a labelled list of badges', () => {
    render(<TagList aria-label="Tags" tags={['a', 'b']} />);
    const list = screen.getByRole('list', { name: 'Tags' });
    expect(list.querySelectorAll('li.om-badge')).toHaveLength(2);
  });

  it('LinkList icon-only variant names each link and preserves rel="me"', async () => {
    const { container } = render(
      <LinkList
        variant="icons"
        aria-label="Social profiles"
        items={[
          { label: 'GitHub profile', href: 'https://example.com/a', me: true, icon: <svg /> },
          { label: 'Email', href: 'mailto:a@example.com', icon: <svg /> },
        ]}
      />,
    );
    const a = screen.getByRole('link', { name: 'GitHub profile' });
    expect(a).toHaveAttribute('rel', 'me');
    expect(a).toHaveClass('om-button', 'om-button--ghost', 'om-button--icon');
    expect(screen.getByRole('link', { name: 'Email' })).not.toHaveAttribute('rel');
    await expectNoAxeViolations(container);
  });

  it('LinkList inline and tiles variants show visible text', () => {
    render(
      <>
        <LinkList variant="inline" aria-label="Inline" items={[{ label: 'Site', href: '/' }]} />
        <LinkList variant="tiles" aria-label="Tiles" items={[{ label: 'Resume', href: '/r' }]} />
      </>,
    );
    expect(screen.getByRole('list', { name: 'Inline' })).toHaveClass('om-link-list--inline');
    expect(screen.getByRole('list', { name: 'Tiles' })).toHaveClass('om-link-list--tiles');
    expect(screen.getByRole('link', { name: 'Resume' })).toBeInTheDocument();
  });
});
