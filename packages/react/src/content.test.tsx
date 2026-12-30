import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { expectNoAxeViolations } from '../../../tests/axe';
import {
  Card,
  CardDescription,
  CardTitle,
  CheckList,
  DescriptionItem,
  DescriptionList,
  EditorialList,
  EditorialListItem,
  IconTile,
  Media,
  PrintHeader,
  SkillGrid,
} from './index';

describe('DescriptionList', () => {
  it('renders dt/dd pairs and the side and divided modifiers', async () => {
    const { container } = render(
      <DescriptionList variant="side" divided>
        <DescriptionItem term="Why">Because.</DescriptionItem>
        <DescriptionItem term="Where">Here.</DescriptionItem>
      </DescriptionList>,
    );
    const dl = container.querySelector('dl')!;
    expect(dl).toHaveClass('om-dl', 'om-dl--side', 'om-dl--divided');
    expect(container.querySelectorAll('dt.om-dl__term')).toHaveLength(2);
    expect(container.querySelectorAll('dd.om-dl__description')).toHaveLength(2);
    await expectNoAxeViolations(container);
  });
});

describe('Card variant="link"', () => {
  it('renders one anchor for the whole card with a title and description', async () => {
    const { container } = render(
      <nav aria-label="Explore">
        <Card variant="link" href="/about/">
          <CardTitle as="span">About</CardTitle>
          <CardDescription as="span">Who I am.</CardDescription>
        </Card>
      </nav>,
    );
    const a = screen.getByRole('link', { name: /About/ });
    expect(a.tagName).toBe('A');
    expect(a).toHaveClass('om-card', 'om-card--link');
    expect(a.querySelectorAll('a, button')).toHaveLength(0);
    await expectNoAxeViolations(container);
  });

  it('stays a div without an href', () => {
    const { container } = render(<Card variant="link">x</Card>);
    expect(container.firstElementChild!.tagName).toBe('DIV');
  });
});

describe('EditorialList variants', () => {
  it('compact uses a <time> in the meta slot', async () => {
    const { container } = render(
      <EditorialList variant="compact" aria-label="Latest writing">
        <EditorialListItem
          meta={<time dateTime="2026-01-12">Jan 2026</time>}
          title={<a href="/p">Quiet infrastructure</a>}
        />
      </EditorialList>,
    );
    expect(container.querySelector('ul')).toHaveClass('om-editorial-list--compact');
    expect(container.querySelector('time')).toHaveAttribute('datetime', '2026-01-12');
    await expectNoAxeViolations(container);
  });

  it('dated shows badge, inline print date, linked organisation with a logo and bullets', async () => {
    const { container } = render(
      <EditorialList variant="dated" aria-label="Experience">
        <EditorialListItem
          meta="Mar 2021 – Present"
          title="Senior Platform Engineer"
          badge="Renewed"
          printDate="Mar 2021 - Present"
          org="Acme Cloud"
          orgHref="https://example.com"
          orgLogo={<svg viewBox="0 0 1 1" />}
          summary="Led the platform."
          bullets={['One', 'Two']}
        />
      </EditorialList>,
    );
    expect(container.querySelector('ul')).toHaveClass('om-editorial-list--dated');
    expect(container.querySelector('.om-badge')).toHaveTextContent('Renewed');
    expect(container.querySelector('.om-editorial-list__print-date')).toHaveTextContent(
      '| Mar 2021 - Present',
    );
    const org = screen.getByRole('link', { name: 'Acme Cloud' });
    expect(org.querySelector('.om-editorial-list__logo')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.om-editorial-list__bullets li')).toHaveLength(2);
    await expectNoAxeViolations(container);
  });
});

describe('IconTile, Media, SkillGrid, CheckList and PrintHeader', () => {
  it('IconTile is decorative unless it is a link', () => {
    const { container } = render(
      <>
        <IconTile>
          <svg />
        </IconTile>
        <IconTile href="/" aria-label="Website">
          <svg />
        </IconTile>
      </>,
    );
    expect(container.querySelector('span.om-icon-tile')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('link', { name: 'Website' })).toHaveClass('om-icon-tile');
  });

  it('Media renders tile, heading, text and actions', async () => {
    const { container } = render(
      <Media icon={<svg />} title="Project" actions={<a href="/">Open</a>}>
        Summary.
      </Media>,
    );
    expect(screen.getByRole('heading', { name: 'Project' })).toHaveClass('om-media__title');
    expect(container.querySelector('.om-media__actions')).toContainElement(
      screen.getByRole('link', { name: 'Open' }),
    );
    await expectNoAxeViolations(container);
  });

  it('SkillGrid always shows a label, hides icons and supports links', async () => {
    const { container } = render(
      <SkillGrid
        aria-label="Languages"
        items={[
          { label: 'Go', icon: <svg /> },
          { label: 'Python', icon: <svg />, href: '/py' },
        ]}
      />,
    );
    expect(screen.getByText('Go')).toHaveClass('om-skill-grid__label');
    expect(screen.getByRole('link', { name: 'Python' })).toHaveAttribute('href', '/py');
    expect(container.querySelectorAll('.om-skill-grid__icon[aria-hidden="true"]')).toHaveLength(2);
    await expectNoAxeViolations(container);
  });

  it('CheckList and PrintHeader render their content', async () => {
    const { container } = render(
      <main>
        <CheckList items={['A', 'B']} />
        <PrintHeader
          name="Tyler La Fronz"
          site={{ href: '/', label: 'example.com' }}
          jobTitle="Platform Engineer"
          summary="Summary."
        />
      </main>,
    );
    expect(container.querySelectorAll('.om-check-list li')).toHaveLength(2);
    expect(container.querySelector('.om-print-header__name')).toHaveTextContent('Tyler La Fronz');
    expect(container.querySelector('.om-print-header__role')).toHaveTextContent(
      'Platform Engineer',
    );
    await expectNoAxeViolations(container);
  });
});
