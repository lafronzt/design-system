import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoAxeViolations } from '../../../tests/axe';
import {
  Accordion,
  Alert,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardTitle,
  Checkbox,
  Container,
  Cluster,
  Dialog,
  DialogClose,
  Divider,
  DropdownMenu,
  EmptyState,
  FormField,
  Grid,
  IconButton,
  Input,
  Link,
  LoadingState,
  Metric,
  Navigation,
  PageShell,
  Pagination,
  Progress,
  RadioGroup,
  RadioItem,
  Select,
  Skeleton,
  Stack,
  Switch,
  Table,
  Tabs,
  Textarea,
  Tooltip,
  pageWindow,
} from './index';

describe('actions', () => {
  it('Button defaults to type=button and maps variants to classes', () => {
    render(
      <Button variant="secondary" size="lg">
        Save
      </Button>,
    );
    const b = screen.getByRole('button', { name: 'Save' });
    expect(b).toHaveAttribute('type', 'button');
    expect(b).toHaveClass('om-button', 'om-button--secondary', 'om-button--lg');
  });

  it('loading Button announces busy and swallows clicks', async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const b = screen.getByRole('button', { name: 'Save' });
    expect(b).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('IconButton exposes its label as the accessible name', () => {
    render(<IconButton label="Close" icon={<svg />} />);
    expect(screen.getByRole('button', { name: 'Close' })).toHaveClass('om-button--icon');
  });

  it('blocks activation of a busy icon button', async () => {
    const onClick = vi.fn();
    render(<IconButton label="Copy" loading icon={<span />} onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Copy' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('external Link adds rel and a screen-reader hint', () => {
    render(
      <Link external href="https://example.com">
        Docs
      </Link>,
    );
    const a = screen.getByRole('link', { name: /Docs/ });
    expect(a).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(a).toHaveAccessibleName('Docs (opens in a new tab)');
  });
});

describe('forms', () => {
  it('FormField wires label, hint and error to the control', () => {
    render(
      <FormField label="Email" hint="We never share it" error="Enter a valid address" required>
        <Input />
      </FormField>,
    );
    const input = screen.getByLabelText(/Email/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('We never share it Enter a valid address');
    expect(input).toHaveAttribute('aria-required', 'true');
  });

  it('FormField retains an existing control ID and description', () => {
    render(
      <>
        <p id="external-hint">Previous value</p>
        <FormField label="Email" hint="Use your work address">
          <Input id="email" aria-describedby="external-hint" />
        </FormField>
      </>,
    );
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('id', 'email');
    expect(input).toHaveAccessibleDescription('Previous value Use your work address');
  });

  it('FormField supports render props', () => {
    render(<FormField label="Notes">{(p) => <Textarea {...p} />}</FormField>);
    expect(screen.getByLabelText('Notes').tagName).toBe('TEXTAREA');
  });

  it('Checkbox and Switch toggle with the keyboard', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Checkbox label="Agree" />
        <Switch label="Alerts" />
      </>,
    );
    const cb = screen.getByRole('checkbox', { name: 'Agree' });
    cb.focus();
    await user.keyboard(' ');
    expect(cb).toBeChecked();
    const sw = screen.getByRole('switch', { name: 'Alerts' });
    sw.focus();
    await user.keyboard(' ');
    expect(sw).toBeChecked();
  });

  it('RadioGroup supports arrow-key selection', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup aria-label="Plan" defaultValue="a">
        <RadioItem value="a" label="A" />
        <RadioItem value="b" label="B" />
      </RadioGroup>,
    );
    screen.getByRole('radio', { name: 'A' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'B' })).toBeChecked();
  });

  it('Select exposes a labelled combobox trigger', () => {
    render(
      <FormField label="Region">
        {(p) => <Select {...p} options={[{ value: 'us', label: 'US' }]} placeholder="Choose" />}
      </FormField>,
    );
    expect(screen.getByRole('combobox', { name: 'Region' })).toBeInTheDocument();
  });
});

describe('overlays', () => {
  it('Dialog opens, traps a labelled dialog, and closes on Escape returning focus', async () => {
    const user = userEvent.setup();
    render(
      <Dialog
        trigger={<Button>Open</Button>}
        title="Confirm"
        description="Sure?"
        actions={
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        }
      />,
    );
    const trigger = screen.getByRole('button', { name: 'Open' });
    await user.click(trigger);
    const dlg = await screen.findByRole('dialog', { name: 'Confirm' });
    expect(dlg).toHaveAccessibleDescription('Sure?');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('mounts a dialog inside its supplied theme portal', async () => {
    const scope = document.createElement('div');
    scope.dataset.theme = 'engineering';
    document.body.append(scope);
    try {
      render(
        <Dialog
          portalContainer={scope}
          trigger={<Button>Open scoped dialog</Button>}
          title="Confirm"
        />,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Open scoped dialog' }));
      expect(within(scope).getByRole('dialog', { name: 'Confirm' })).toBeVisible();
    } finally {
      scope.remove();
    }
  });

  it('Tooltip shows on keyboard focus', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="More info">
        <Button>Hint</Button>
      </Tooltip>,
    );
    await user.tab();
    expect((await screen.findAllByText('More info')).length).toBeGreaterThan(0);
  });

  it('DropdownMenu opens with Enter and selects with keyboard', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <DropdownMenu
        trigger={<Button>Actions</Button>}
        items={[
          { label: 'Rename', onSelect },
          { label: 'Delete', danger: true, separatorBefore: true },
        ]}
      />,
    );
    screen.getByRole('button', { name: 'Actions' }).focus();
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalled();
  });
});

describe('navigation', () => {
  it('Tabs: roving focus with arrows, one tabpanel visible', async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        label="Views"
        items={[
          { value: 'a', label: 'One', content: 'Panel one' },
          { value: 'b', label: 'Two', content: 'Panel two' },
        ]}
      />,
    );
    screen.getByRole('tab', { name: 'One' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel two');
  });

  it('Accordion toggles aria-expanded', async () => {
    const user = userEvent.setup();
    render(
      <Accordion
        type="single"
        collapsible
        items={[{ value: 'x', title: 'Question', content: 'Answer' }]}
      />,
    );
    const t = screen.getByRole('button', { name: 'Question' });
    expect(t).toHaveAttribute('aria-expanded', 'false');
    await user.click(t);
    expect(t).toHaveAttribute('aria-expanded', 'true');
  });

  it('Navigation marks the current page', () => {
    render(
      <Navigation
        aria-label="Main"
        items={[
          { label: 'Home', href: '/', current: true },
          { label: 'About', href: '/about' },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  });

  it('Breadcrumbs marks the last crumb as current', () => {
    render(
      <Breadcrumbs
        items={[{ label: 'Home', href: '/' }, { label: 'Docs', href: '/docs' }, { label: 'Page' }]}
      />,
    );
    expect(screen.getByText('Page')).toHaveAttribute('aria-current', 'page');
  });

  it('Pagination windows pages and disables edges', () => {
    expect(pageWindow(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(10, 20)).toEqual([1, 2, '…', 9, 10, 11, '…', 19, 20]);
    render(<Pagination page={1} pageCount={20} hrefFor={(p) => `?p=${p}`} />);
    expect(screen.getByRole('link', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('Previous page')).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('data & feedback', () => {
  it('Table is a labelled, focusable scroll region with a caption', () => {
    render(
      <Table caption="Services">
        <thead>
          <tr>
            <th scope="col">Name</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>api</td>
          </tr>
        </tbody>
      </Table>,
    );
    expect(screen.getByRole('region', { name: 'Services' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('table', { name: 'Services' })).toBeInTheDocument();
  });

  it('names a scrolling table with rich caption content or a separate region label', () => {
    const caption = <strong>Results</strong>;
    const { rerender } = render(<Table caption={caption} />);
    expect(screen.getByRole('region', { name: 'Results' })).toBeVisible();
    rerender(<Table caption={caption} wrapLabel="Scrollable results" />);
    expect(screen.getByRole('region', { name: 'Scrollable results' })).toBeVisible();
    expect(screen.getByRole('table', { name: 'Results' })).not.toHaveAttribute('wraplabel');
  });

  it('scales progress to its max and distinguishes indeterminate progress', () => {
    const { rerender } = render(<Progress label="Upload" value={5} max={10} />);
    const progress = screen.getByRole('progressbar', { name: 'Upload' });
    expect(progress).toHaveAttribute('aria-valuemax', '10');
    expect(progress.firstChild).toHaveStyle({ transform: 'translateX(-50%)' });
    rerender(<Progress label="Upload" />);
    expect(progress).not.toHaveAttribute('aria-valuenow');
    expect(progress.firstChild).toHaveAttribute('data-state', 'indeterminate');
  });

  it('Progress reports its value', () => {
    render(<Progress label="Upload" value={40} />);
    expect(screen.getByRole('progressbar', { name: 'Upload' })).toHaveAttribute(
      'aria-valuenow',
      '40',
    );
  });

  it('Alert uses assertive role for danger and polite for info', () => {
    render(
      <>
        <Alert tone="danger" title="Failed">
          Nope
        </Alert>
        <Alert tone="info">FYI</Alert>
      </>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Failed');
    expect(screen.getByRole('status')).toHaveTextContent('FYI');
  });

  it('LoadingState is a status region; Skeleton is hidden from AT', () => {
    render(
      <>
        <LoadingState />
        <Skeleton data-testid="s" />
      </>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(screen.getByTestId('s')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('axe', () => {
  it('a composed page has no detectable violations', async () => {
    const { container } = render(
      <PageShell
        header={
          <Container>
            <Navigation
              aria-label="Primary"
              orientation="horizontal"
              items={[{ label: 'Home', href: '/', current: true }]}
            />
          </Container>
        }
        footer={<Container>Footer</Container>}
      >
        <Container>
          <Stack>
            <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Now' }]} />
            <h1>Title</h1>
            <Grid columns="auto">
              <Card>
                <CardTitle as="h2">Card</CardTitle>
                <Badge tone="success">Healthy</Badge>
              </Card>
              <Metric label="Latency" value="182" unit="ms" delta="4% faster" trend="down" />
            </Grid>
            <Divider />
            <FormField label="Name" hint="Required">
              <Input />
            </FormField>
            <Cluster>
              <Button>Go</Button>
              <IconButton label="More" icon={<svg />} />
            </Cluster>
            <Alert tone="warning" title="Heads up">
              Careful
            </Alert>
            <Table caption="Data" hover>
              <thead>
                <tr>
                  <th scope="col">A</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                </tr>
              </tbody>
            </Table>
            <Tabs label="Tabs" items={[{ value: 'a', label: 'A', content: 'a' }]} />
            <Accordion
              type="single"
              collapsible
              items={[{ value: 'q', title: 'Q', content: 'A' }]}
            />
            <Checkbox label="Check" />
            <Switch label="Switch" />
            <Progress label="Progress" value={20} />
            <EmptyState title="Nothing here" description="Add something" />
          </Stack>
        </Container>
      </PageShell>,
    );
    await expectNoAxeViolations(container);
    expect(within(container).getByRole('main')).toBeInTheDocument();
  });
});

describe('Badge brand tones', () => {
  it('renders signature (La Fronz Red) and expression (Oxblood) tones with text', () => {
    render(
      <>
        <Badge tone="signature">Signature</Badge>
        <Badge tone="expression">Expression</Badge>
      </>,
    );
    expect(screen.getByText('Signature')).toHaveClass('om-badge', 'om-badge--signature');
    expect(screen.getByText('Expression')).toHaveClass('om-badge', 'om-badge--expression');
  });
});
