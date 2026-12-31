import { useState, type ReactNode } from 'react';
import {
  Cloud,
  Code,
  Database,
  FileText,
  Globe,
  Inbox,
  Mail,
  Plus,
  Rocket,
  Settings,
  Trash2,
} from 'lucide-react';
import {
  Accordion,
  Alert,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardFooter,
  CardTitle,
  Checkbox,
  Cluster,
  Container,
  Dialog,
  DialogClose,
  Divider,
  DropdownMenu,
  EmptyState,
  FormField,
  Grid,
  GridItem,
  IconButton,
  Input,
  Link,
  LoadingState,
  Metric,
  Navigation,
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
  EditorialList,
  EditorialListItem,
  Feature,
  Prose,
  EntryCard,
  Hero,
  LinkList,
  PageHeader,
  Section,
  SiteFooter,
  SiteHeader,
  TagList,
  ArticleHeader,
  ArticleMeta,
  Series,
  CardDescription,
  CheckList,
  DescriptionItem,
  DescriptionList,
  IconTile,
  Media,
  PrintHeader,
  SkillGrid,
} from '@lafronzt/react';

export type Group =
  'Actions' | 'Forms' | 'Feedback' | 'Overlays' | 'Navigation' | 'Data display' | 'Layout';
export interface PropDoc {
  name: string;
  type: string;
  default?: string;
  description: string;
}
export interface ComponentDoc {
  slug: string;
  name: string;
  group: Group;
  summary: string;
  /** interactive = receives focus/input; decorative = structural/visual only */
  role: 'interactive' | 'structural' | 'informational';
  /** css-only: works with core CSS alone (plain HTML). needs-js: requires React/Radix or a headless lib. */
  support: 'css-only' | 'needs-js';
  html?: string;
  props: PropDoc[];
  keyboard?: [string, string][];
  a11y: string[];
  guidance: string[];
  code: string;
  Demo: () => ReactNode;
}

const Pager = () => {
  const [p, setP] = useState(4);
  return <Pagination page={p} pageCount={12} hrefFor={(n) => `#page-${n}`} onPageChange={setP} />;
};
const ControlledSwitch = () => {
  const [on, setOn] = useState(true);
  return <Switch label={on ? 'Alerts on' : 'Alerts off'} checked={on} onCheckedChange={setOn} />;
};

export const components: ComponentDoc[] = [
  {
    slug: 'button',
    name: 'Button',
    group: 'Actions',
    role: 'interactive',
    support: 'css-only',
    summary: 'Triggers an action. One primary per view; verb + object labels.',
    html: '<button class="om-button om-button--secondary" type="button">Save changes</button>',
    props: [
      {
        name: 'variant',
        type: "'primary' | 'secondary' | 'ghost' | 'danger'",
        default: "'primary'",
        description: 'Visual emphasis.',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md'",
        description:
          'sm = 24px (AA minimum), md = theme control height (44px, 32px in Engineering), lg = 48px.',
      },
      {
        name: 'loading',
        type: 'boolean',
        description: 'Shows a spinner, sets aria-busy and swallows clicks.',
      },
      {
        name: 'leadingIcon / trailingIcon',
        type: 'ReactNode',
        description: 'Decorative icon beside the label (aria-hidden by Lucide).',
      },
    ],
    keyboard: [['Enter / Space', 'Activate']],
    a11y: [
      'Native <button>; type defaults to "button" to avoid accidental submits.',
      'Disabled uses the native attribute. Prefer explaining why an action is unavailable over disabling.',
      'Contrast of every variant verified in all themes and modes.',
    ],
    guidance: [
      'One primary action per view.',
      'Labels: verb + object ("Download report"). Sentence case.',
      'Use Link for navigation, Button for actions.',
    ],
    code: `<Cluster>\n  <Button>Primary</Button>\n  <Button variant="secondary">Secondary</Button>\n  <Button variant="ghost">Ghost</Button>\n  <Button variant="danger" leadingIcon={<Trash2 size={16} />}>Delete</Button>\n  <Button loading>Saving</Button>\n</Cluster>`,
    Demo: () => (
      <Cluster>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger" leadingIcon={<Trash2 size={16} />}>
          Delete
        </Button>
        <Button loading>Saving</Button>
        <Button disabled>Disabled</Button>
      </Cluster>
    ),
  },
  {
    slug: 'icon-button',
    name: 'Icon button',
    group: 'Actions',
    role: 'interactive',
    support: 'css-only',
    summary: 'A button with only an icon. The accessible name is mandatory.',
    html: '<button class="om-button om-button--ghost om-button--icon" aria-label="Settings">…svg…</button>',
    props: [
      {
        name: 'label',
        type: 'string',
        description:
          'Required accessible name (aria-label). Also use a Tooltip when meaning is not obvious.',
      },
      { name: 'icon', type: 'ReactNode', description: 'Lucide icon.' },
      { name: 'variant, size', type: 'as Button', default: "'ghost', 'md'", description: '' },
    ],
    keyboard: [['Enter / Space', 'Activate']],
    a11y: ['TypeScript requires `label`.', 'Target size matches Button (≥24px, default 44px).'],
    guidance: [
      'Prefer a text label when space allows.',
      'Wrap in <Tooltip> for discoverability, never as the only name.',
    ],
    code: `<Tooltip content="Settings">\n  <IconButton label="Settings" icon={<Settings size={20} />} />\n</Tooltip>`,
    Demo: () => (
      <Cluster>
        <Tooltip content="Settings">
          <IconButton label="Settings" icon={<Settings size={20} />} />
        </Tooltip>
        <IconButton label="Add item" variant="secondary" icon={<Plus size={20} />} />
        <IconButton label="Delete" variant="danger" icon={<Trash2 size={20} />} />
      </Cluster>
    ),
  },
  {
    slug: 'link',
    name: 'Link',
    group: 'Actions',
    role: 'interactive',
    support: 'css-only',
    summary: 'Navigates. Always underlined in running text.',
    html: '<a class="om-link" href="/docs">Read the docs</a>',
    props: [
      {
        name: 'external',
        type: 'boolean',
        description:
          'Adds rel="noopener noreferrer", target=_blank and a screen-reader "(opens in a new tab)" hint.',
      },
    ],
    keyboard: [['Enter', 'Follow link']],
    a11y: [
      'Link text describes the destination; never "click here".',
      'Underline is the non-colour cue and is not removed.',
    ],
    guidance: ['Use sparingly for external links; most links should stay in the same tab.'],
    code: `<p>Read the <Link href="/install">installation guide</Link> or <Link external href="https://example.com">an external source</Link>.</p>`,
    Demo: () => (
      <p>
        Read the <Link href="#link">installation guide</Link> or{' '}
        <Link external href="https://example.com">
          an external source
        </Link>
        .
      </p>
    ),
  },
  {
    slug: 'form-field',
    name: 'Form field',
    group: 'Forms',
    role: 'structural',
    support: 'css-only',
    summary: 'Wires label, hint and error message to any control.',
    html: '<div class="om-field"><label class="om-field__label" for="e">Email</label><input class="om-input" id="e" aria-describedby="e-h"><span class="om-field__hint" id="e-h">…</span></div>',
    props: [
      { name: 'label', type: 'ReactNode', description: 'Visible label (required).' },
      { name: 'hint', type: 'ReactNode', description: 'Help text, linked by aria-describedby.' },
      {
        name: 'error',
        type: 'ReactNode',
        description: 'Marks control invalid and renders icon + message.',
      },
      {
        name: 'required',
        type: 'boolean',
        description: 'Adds aria-required and a visible asterisk + hidden "(required)".',
      },
      {
        name: 'children',
        type: '(props) => ReactNode | Element',
        description: 'Control, or render prop receiving id/aria-*.',
      },
    ],
    a11y: [
      'Label is programmatically associated (for/id).',
      'Error text is not colour-only: icon + message, and a thicker start border.',
      'Never use placeholder as a label.',
    ],
    guidance: [
      'Write errors as help: what happened and how to fix it.',
      'Validate on blur or submit, not on every keystroke.',
    ],
    code: `<FormField label="Email" hint="We reply within two working days." error={error} required>\n  <Input type="email" autoComplete="email" />\n</FormField>`,
    Demo: () => (
      <Stack>
        <FormField label="Email" hint="We reply within two working days." required>
          <Input type="email" autoComplete="email" />
        </FormField>
        <FormField label="Postcode" error="Enter a five-digit ZIP code, like 10001.">
          <Input mono inputMode="numeric" defaultValue="1000" />
        </FormField>
      </Stack>
    ),
  },
  {
    slug: 'input',
    name: 'Input',
    group: 'Forms',
    role: 'interactive',
    support: 'css-only',
    summary: 'Single-line text entry. Use `mono` for identifiers and numbers.',
    html: '<input class="om-input om-input--mono" aria-label="Account ID">',
    props: [{ name: 'mono', type: 'boolean', description: 'IBM Plex Mono with tabular numerals.' }],
    a11y: [
      'Native input; pair with FormField for label and messages.',
      'Border ≥3:1 against surface in every theme.',
      'Set `autocomplete`, `inputMode`, `type` correctly.',
    ],
    guidance: ['Do not restrict input unnecessarily; accept formats users type.'],
    code: `<FormField label="Account ID"><Input mono placeholder="acct_0001" /></FormField>`,
    Demo: () => (
      <FormField label="Account ID">
        <Input mono placeholder="acct_0001" />
      </FormField>
    ),
  },
  {
    slug: 'textarea',
    name: 'Textarea',
    group: 'Forms',
    role: 'interactive',
    support: 'css-only',
    summary: 'Multi-line text entry; vertically resizable.',
    html: '<textarea class="om-textarea"></textarea>',
    props: [
      { name: '…native props', type: 'TextareaHTMLAttributes', description: 'Passes through.' },
    ],
    a11y: ['Resizable so users can enlarge it; do not disable resize.'],
    guidance: ['Show a character count only when there is a limit, and announce it politely.'],
    code: `<FormField label="Message"><Textarea rows={4} /></FormField>`,
    Demo: () => (
      <FormField label="Message">
        <Textarea rows={3} />
      </FormField>
    ),
  },
  {
    slug: 'select',
    name: 'Select',
    group: 'Forms',
    role: 'interactive',
    support: 'needs-js',
    summary:
      'Choose one option from a list (Radix listbox). A native `<select class="om-select">` is also styled.',
    html: '<div class="om-select-wrap"><select class="om-select">…</select></div>',
    props: [
      { name: 'options', type: '{ value, label, disabled? }[]', description: 'Items.' },
      {
        name: 'value / defaultValue / onValueChange',
        type: 'string',
        description: 'Controlled or uncontrolled.',
      },
      { name: 'placeholder', type: 'string', description: 'Shown when no value.' },
    ],
    keyboard: [
      ['Enter / Space / ↓', 'Open'],
      ['↑ ↓', 'Move'],
      ['Type', 'Typeahead'],
      ['Esc', 'Close'],
    ],
    a11y: [
      'role=combobox trigger with listbox popup (Radix).',
      'Use a native select for ≤7 simple options on mobile where the OS picker is better.',
    ],
    guidance: ['Prefer radios for 2–5 options so choices are visible.'],
    code: `<FormField label="Borough">\n  {(p) => <Select {...p} placeholder="Choose…" options={[{ value: 'bk', label: 'Brooklyn' }, { value: 'qn', label: 'Queens' }]} />}\n</FormField>`,
    Demo: () => (
      <FormField label="Borough">
        {(p) => (
          <Select
            {...p}
            placeholder="Choose…"
            options={[
              { value: 'bk', label: 'Brooklyn' },
              { value: 'qn', label: 'Queens' },
              { value: 'bx', label: 'The Bronx' },
              { value: 'mn', label: 'Manhattan' },
              { value: 'si', label: 'Staten Island' },
            ]}
          />
        )}
      </FormField>
    ),
  },
  {
    slug: 'checkbox',
    name: 'Checkbox',
    group: 'Forms',
    role: 'interactive',
    support: 'css-only',
    summary: 'Select any number of options, or one independent yes/no that is submitted later.',
    html: '<label class="om-choice"><input class="om-checkbox" type="checkbox"><span class="om-choice__label">Agree</span></label>',
    props: [
      { name: 'label', type: 'ReactNode', description: 'Associated label.' },
      {
        name: 'checked / onCheckedChange',
        type: "boolean | 'indeterminate'",
        description: 'Controlled state.',
      },
    ],
    keyboard: [['Space', 'Toggle']],
    a11y: ['24px box (≥ target minimum); label is part of the click target.'],
    guidance: ['Phrase labels positively. Use a Switch for settings that apply immediately.'],
    code: `<Checkbox label="Send me product updates" defaultChecked />`,
    Demo: () => (
      <Stack gap="tight">
        <Checkbox label="Send me product updates" defaultChecked />
        <Checkbox label="Accept terms" />
      </Stack>
    ),
  },
  {
    slug: 'radio-group',
    name: 'Radio group',
    group: 'Forms',
    role: 'interactive',
    support: 'css-only',
    summary: 'Choose exactly one of a small set of visible options.',
    html: '<fieldset><legend>Plan</legend><label class="om-choice"><input class="om-radio" type="radio" name="p"> …</label></fieldset>',
    props: [
      {
        name: 'RadioGroup',
        type: 'value, defaultValue, onValueChange, aria-label',
        description: 'Container.',
      },
      { name: 'RadioItem', type: 'value, label', description: 'Option.' },
    ],
    keyboard: [
      ['↑ ↓ ← →', 'Move selection'],
      ['Tab', 'Enter / leave group'],
    ],
    a11y: ['Always give the group an accessible name (legend or aria-label).'],
    guidance: ['2–5 options; otherwise use Select.'],
    code: `<RadioGroup aria-label="Billing" defaultValue="monthly">\n  <RadioItem value="monthly" label="Monthly" />\n  <RadioItem value="annual" label="Annual" />\n</RadioGroup>`,
    Demo: () => (
      <RadioGroup aria-label="Billing" defaultValue="monthly">
        <RadioItem value="monthly" label="Monthly" />
        <RadioItem value="annual" label="Annual" />
      </RadioGroup>
    ),
  },
  {
    slug: 'switch',
    name: 'Switch',
    group: 'Forms',
    role: 'interactive',
    support: 'css-only',
    summary: 'Turns a setting on or off with immediate effect.',
    html: '<label class="om-choice"><input class="om-switch" type="checkbox" role="switch"> …</label>',
    props: [
      { name: 'label', type: 'ReactNode', description: 'Associated label.' },
      { name: 'checked / onCheckedChange', type: 'boolean', description: 'Controlled state.' },
    ],
    keyboard: [['Space', 'Toggle']],
    a11y: [
      'role=switch with aria-checked.',
      'State is conveyed by position and fill, not colour alone.',
    ],
    guidance: ['Label describes the setting, not the action ("Alerts", not "Toggle alerts").'],
    code: `<Switch label="Alerts" defaultChecked />`,
    Demo: ControlledSwitch,
  },
  {
    slug: 'card',
    name: 'Card',
    group: 'Data display',
    role: 'structural',
    support: 'css-only',
    summary: 'Groups related content on a single surface. Never nest cards.',
    html: '<article class="om-card om-card--accent"><h3 class="om-card__title">Title</h3>…</article>',
    props: [
      {
        name: 'variant',
        type: "'default' | 'accent' | 'flat'",
        default: "'default'",
        description: 'Accent adds a 4px top rule.',
      },
      {
        name: 'compact',
        type: 'boolean',
        description:
          'Tighter padding (--om-space-3) and gap (--om-space-2) with no child margins. Combine with any variant (Proposed).',
      },
      {
        name: 'interactive',
        type: 'boolean',
        description:
          'Border emphasis on hover/focus-within. Make one primary link cover it via CSS, not nested links.',
      },
    ],
    a11y: ['Set the heading level with `CardTitle as="h2"` to keep the outline correct.'],
    guidance: [
      'Prefer whitespace and rules to extra containers.',
      'For article and project listings use EditorialList, not a grid of cards.',
      'Do not put cards inside cards.',
    ],
    code: `<Card variant="accent">\n  <p className="om-overline">Essay</p>\n  <CardTitle as="h2">Designing for the timetable</CardTitle>\n  <p>Why railway signage still teaches us about hierarchy.</p>\n  <CardFooter><Link href="#">Read</Link></CardFooter>\n</Card>`,
    Demo: () => (
      <Card variant="accent">
        <p className="om-overline">Essay</p>
        <CardTitle as="h2">Designing for the timetable</CardTitle>
        <p>Why railway signage still teaches us about hierarchy.</p>
        <CardFooter>
          <Link href="#card">Read</Link>
        </CardFooter>
      </Card>
    ),
  },
  {
    slug: 'editorial-list',
    name: 'EditorialList',
    group: 'Data display',
    role: 'structural',
    support: 'css-only',
    summary:
      'Article and project listings without cards: a strong rule, hairline dividers, one link per row.',
    html: '<ul class="om-editorial-list"><li class="om-editorial-list__item">…</li></ul>',
    props: [
      {
        name: 'meta',
        type: 'ReactNode',
        description: 'Small label column: date, category, reading time.',
      },
      { name: 'title', type: 'ReactNode', description: 'Entry title. Put the one link inside it.' },
      {
        name: 'headingLevel',
        type: '2 | 3 | 4',
        default: '3',
        description: 'Heading level of the title.',
      },
      { name: 'summary', type: 'ReactNode', description: 'One or two sentences.' },
      { name: 'aside', type: 'ReactNode', description: 'Tags or status under the summary.' },
      {
        name: 'EditorialList variant',
        type: "'default' | 'compact' | 'dated'",
        default: "'default'",
        description:
          'compact: title and date rows (use a <time datetime> as meta). dated: date column, organisation line, bullets, and a single-column print layout with inline dates.',
      },
      {
        name: 'badge, printDate, org, orgHref, orgLogo, bullets',
        type: 'ReactNode',
        description:
          'Dated variant. orgLogo is one text line tall, uses currentColor and is hidden in print (the organisation name carries the meaning).',
      },
    ],
    a11y: [
      'Dated entries print in one column in reading order with the dates inline after the title (`Title | Mar 2021 - Present`), no logos and no markers, so the PDF text layer stays readable for ATS parsers.',
      'Each row has one link, stretched over the row, so there is one tab stop and one accessible name per entry.',
      'Give the list an `aria-label` and match `headingLevel` to the surrounding outline.',
    ],
    guidance: [
      'Use instead of a card grid for lists of articles, essays and projects.',
      'Lead with the title; keep the summary to two lines of reading text.',
    ],
    code: `<EditorialList aria-label="Essays">\n  <EditorialListItem\n    meta="Mar 2026 · 8 min"\n    title={<a href="#">Designing for the timetable</a>}\n    summary="Why railway signage still teaches us about hierarchy."\n  />\n</EditorialList>`,
    Demo: () => (
      <EditorialList aria-label="Essays">
        <EditorialListItem
          meta="Mar 2026 · 8 min"
          title={<a href="#editorial-list">Designing for the timetable</a>}
          summary="Why railway signage still teaches us about hierarchy."
        />
        <EditorialListItem
          meta="Jan 2026 · 5 min"
          title={<a href="#editorial-list">Quiet infrastructure</a>}
          summary="Systems that run quietly, and the teams that keep them that way."
        />
      </EditorialList>
    ),
  },
  {
    slug: 'prose',
    name: 'Prose',
    group: 'Data display',
    role: 'structural',
    support: 'css-only',
    summary: 'Long-form reading text: fluid 16-18px, about 60-75 characters per line.',
    html: '<div class="om-prose"><h2>…</h2><p>…</p></div>',
    props: [
      {
        name: 'as',
        type: 'ElementType',
        default: "'div'",
        description: 'Rendered element, e.g. "article".',
      },
    ],
    a11y: [
      'Left-aligned, never justified; generous leading and paragraph spacing support readers with low vision, dyslexia or attention differences. No typeface alone solves this.',
      '`data-reading="comfortable"` on an ancestor adds extra spacing for readers who want it.',
    ],
    guidance: [
      'Use for articles, essays and documentation. UI text stays at the base size.',
      'Headings inside prose use IBM Plex Sans; Editorial pages may set h1 and h2 in Fraunces.',
    ],
    code: `<Prose as="article">\n  <h2>Designing for the timetable</h2>\n  <p>Why railway signage still teaches us about hierarchy…</p>\n</Prose>`,
    Demo: () => (
      <Prose>
        <h2>Designing for the timetable</h2>
        <p>
          Railway signage still teaches us about hierarchy: one line of emphasis, a quiet supporting
          line, and generous space between the two so the eye knows where to rest.
        </p>
        <p>
          Good reading text keeps its measure short, its leading open and its paragraphs clearly
          separated.
        </p>
      </Prose>
    ),
  },
  {
    slug: 'feature',
    name: 'Feature',
    group: 'Data display',
    role: 'structural',
    support: 'css-only',
    summary: 'A deep Oxblood panel for one selected editorial moment per view.',
    html: '<section class="om-feature"><p class="om-overline">…</p><h2>…</h2></section>',
    props: [
      { name: 'as', type: 'ElementType', default: "'section'", description: 'Rendered element.' },
    ],
    a11y: [
      'Text on the surface is checked at 7:1 or better in every theme and mode (`brand.expression.surface-fg`).',
    ],
    guidance: [
      'Oxblood is the editorial expression: use one Feature per view, not a pattern of repeated panels.',
      'Do not place La Fronz Red elements on it; do not nest it in a card.',
    ],
    code: `<Feature aria-labelledby="f">\n  <p className="om-overline">Featured</p>\n  <h2 id="f">The long view on platform work</h2>\n</Feature>`,
    Demo: () => (
      <Feature aria-labelledby="feature-demo">
        <p className="om-overline">Featured essay</p>
        <h2 id="feature-demo">The long view on platform work</h2>
        <p>Why the best infrastructure is the kind nobody has to think about.</p>
      </Feature>
    ),
  },
  {
    slug: 'badge',
    name: 'Badge',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary: 'A short status or category label. Always contains text.',
    html: '<span class="om-badge om-badge--success">Healthy</span>',
    props: [
      {
        name: 'tone',
        type: "'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'signature' | 'expression'",
        default: "'neutral'",
        description:
          'Semantic tone. `signature` (La Fronz Red, identity) and `expression` (Oxblood, editorial voice) are fixed brand tones that look the same in every theme.',
      },
    ],
    a11y: [
      'Not interactive. Meaning is in the text; colour is reinforcement.',
      'Square-cornered (2px), not a pill.',
    ],
    guidance: [
      'One or two words. Do not use badges as buttons.',
      'Use `signature` and `expression` sparingly to mark identity or editorial voice, and never rely on one red contrasting with the other to carry meaning: they are deliberately close in value. Each badge must say what it means in its text.',
    ],
    code: `<Cluster>\n  <Badge tone="success">Healthy</Badge>\n  <Badge tone="warning">Degraded</Badge>\n  <Badge tone="danger">Down</Badge>\n</Cluster>`,
    Demo: () => (
      <Cluster>
        <Badge>Draft</Badge>
        <Badge tone="success">Healthy</Badge>
        <Badge tone="warning">Degraded</Badge>
        <Badge tone="danger">Down</Badge>
        <Badge tone="info">Beta</Badge>
        <Badge tone="accent">New</Badge>
        <Badge tone="signature">Signature</Badge>
        <Badge tone="expression">Expression</Badge>
      </Cluster>
    ),
  },
  {
    slug: 'alert',
    name: 'Alert',
    group: 'Feedback',
    role: 'informational',
    support: 'css-only',
    summary: 'Communicates important, in-context information.',
    html: '<div class="om-alert om-alert--warning" role="alert">…</div>',
    props: [
      {
        name: 'tone',
        type: "'info' | 'success' | 'warning' | 'danger'",
        default: "'info'",
        description: 'Also picks the icon.',
      },
      { name: 'title', type: 'ReactNode', description: 'Short heading.' },
    ],
    a11y: [
      'danger/warning → role="alert" (assertive); info/success → role="status" (polite).',
      'Icon + title + body convey severity; the coloured bar is extra.',
    ],
    guidance: ['Use sparingly; one alert per concern. Explain the next step.'],
    code: `<Alert tone="danger" title="Payment failed">Your card was declined. Try another card.</Alert>`,
    Demo: () => (
      <Stack gap="tight">
        <Alert tone="info" title="Scheduled maintenance">
          Saturday 02:00–03:00 UTC.
        </Alert>
        <Alert tone="success" title="Saved">
          Your changes are live.
        </Alert>
        <Alert tone="warning" title="Approaching limit">
          You have used 90% of your quota.
        </Alert>
        <Alert tone="danger" title="Payment failed">
          Your card was declined. Try another card.
        </Alert>
      </Stack>
    ),
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    group: 'Overlays',
    role: 'interactive',
    support: 'css-only',
    summary: 'A modal task or decision. Native `<dialog>` works with core CSS; React uses Radix.',
    html: '<dialog class="om-dialog__content" aria-labelledby="t">…</dialog>',
    props: [
      {
        name: 'trigger',
        type: 'ReactNode',
        description: 'Element that opens it (focus returns here).',
      },
      { name: 'title', type: 'ReactNode', description: 'Required; labels the dialog.' },
      { name: 'description', type: 'ReactNode', description: 'Linked via aria-describedby.' },
      { name: 'actions', type: 'ReactNode', description: 'Right-aligned buttons.' },
    ],
    keyboard: [
      ['Esc', 'Close'],
      ['Tab / Shift+Tab', 'Cycle within dialog'],
    ],
    a11y: [
      'Focus trapped; background inert; focus returns to trigger.',
      'Title is required by the API.',
    ],
    guidance: [
      'Use for decisions that need attention; prefer inline UI otherwise.',
      'Confirm destructive actions with a specific verb ("Delete project").',
    ],
    code: `<Dialog\n  trigger={<Button variant="danger">Delete project</Button>}\n  title="Delete this project?"\n  description="This cannot be undone."\n  actions={<>\n    <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>\n    <DialogClose asChild><Button variant="danger">Delete project</Button></DialogClose>\n  </>}\n/>`,
    Demo: () => (
      <Dialog
        trigger={<Button variant="danger">Delete project</Button>}
        title="Delete this project?"
        description="This cannot be undone."
        actions={
          <>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="danger">Delete project</Button>
            </DialogClose>
          </>
        }
      />
    ),
  },
  {
    slug: 'tooltip',
    name: 'Tooltip',
    group: 'Overlays',
    role: 'interactive',
    support: 'needs-js',
    summary: 'Short supplementary label on hover and keyboard focus.',
    props: [
      { name: 'content', type: 'ReactNode', description: 'Plain text only.' },
      {
        name: 'side',
        type: "'top' | 'right' | 'bottom' | 'left'",
        default: "'top'",
        description: 'Preferred side.',
      },
    ],
    keyboard: [
      ['Focus', 'Show'],
      ['Esc', 'Dismiss'],
    ],
    a11y: [
      'Never place essential information or interactive content inside a tooltip.',
      'Trigger must be focusable.',
    ],
    guidance: ['Prefer visible text. Use for icon-only controls and abbreviations.'],
    code: `<Tooltip content="Copy to clipboard"><IconButton label="Copy" icon={<Copy />} /></Tooltip>`,
    Demo: () => (
      <Tooltip content="Copy to clipboard">
        <Button variant="secondary">Hover or focus me</Button>
      </Tooltip>
    ),
  },
  {
    slug: 'tabs',
    name: 'Tabs',
    group: 'Navigation',
    role: 'interactive',
    support: 'needs-js',
    summary: 'Switch between peer views of the same content.',
    props: [
      {
        name: 'items',
        type: '{ value, label, content, disabled? }[]',
        description: 'Tabs and panels.',
      },
      { name: 'label', type: 'string', description: 'Accessible name for the tab list.' },
    ],
    keyboard: [
      ['← →', 'Move between tabs'],
      ['Home / End', 'First / last'],
      ['Tab', 'Move into the panel'],
    ],
    a11y: [
      'Roving tabindex; tabpanel labelled by its tab.',
      'Not for page navigation — use Navigation.',
    ],
    guidance: ['Keep labels short; avoid more than six.'],
    code: `<Tabs label="Usage" items={[{ value: 'css', label: 'CSS', content: '…' }, { value: 'react', label: 'React', content: '…' }]} />`,
    Demo: () => (
      <Tabs
        label="Usage"
        items={[
          {
            value: 'css',
            label: 'CSS',
            content: (
              <p>
                Link <code>orchestral.css</code> and use <code>.om-*</code> classes.
              </p>
            ),
          },
          {
            value: 'react',
            label: 'React',
            content: (
              <p>
                Import components from <code>@lafronzt/react</code>.
              </p>
            ),
          },
          { value: 'tw', label: 'Tailwind', content: <p>Add the optional theme bridge.</p> },
        ]}
      />
    ),
  },
  {
    slug: 'accordion',
    name: 'Accordion',
    group: 'Navigation',
    role: 'interactive',
    support: 'css-only',
    summary: 'Progressively discloses sections. Native `<details>` works with core CSS.',
    html: '<details class="om-accordion__item"><summary class="om-accordion__trigger">Question</summary>…</details>',
    props: [
      { name: 'type', type: "'single' | 'multiple'", description: 'Required.' },
      { name: 'collapsible', type: 'boolean', description: 'single only.' },
      { name: 'items', type: '{ value, title, content }[]', description: 'Sections.' },
    ],
    keyboard: [
      ['Enter / Space', 'Toggle'],
      ['↑ ↓', 'Move between triggers'],
      ['Home / End', 'First / last'],
    ],
    a11y: ['Triggers are buttons in headings with aria-expanded/aria-controls.'],
    guidance: ['Use for FAQs and secondary detail, not primary content.'],
    code: `<Accordion type="single" collapsible items={[{ value: 'a', title: 'Is it accessible?', content: 'Designed to WCAG 2.2 AA.' }]} />`,
    Demo: () => (
      <Accordion
        type="single"
        collapsible
        defaultValue="a"
        items={[
          {
            value: 'a',
            title: 'Is it accessible?',
            content: 'Designed to WCAG 2.2 AA; manual checks are documented.',
          },
          {
            value: 'b',
            title: 'Does it need React?',
            content: 'No. Core is CSS; React is an adapter.',
          },
        ]}
      />
    ),
  },
  {
    slug: 'dropdown-menu',
    name: 'Dropdown menu',
    group: 'Overlays',
    role: 'interactive',
    support: 'needs-js',
    summary: 'A menu of actions revealed from a trigger.',
    props: [
      { name: 'trigger', type: 'ReactNode', description: 'Focusable element.' },
      {
        name: 'items',
        type: '{ label, onSelect, disabled?, danger?, icon?, separatorBefore? }[]',
        description: 'Actions.',
      },
    ],
    keyboard: [
      ['Enter / Space / ↓', 'Open'],
      ['↑ ↓', 'Move'],
      ['Type', 'Typeahead'],
      ['Esc', 'Close'],
    ],
    a11y: [
      'role=menu / menuitem with managed focus (Radix).',
      'For navigation, use links, not a menu.',
    ],
    guidance: ['Order by frequency; put destructive items last behind a separator.'],
    code: `<DropdownMenu trigger={<Button variant="secondary">Actions</Button>} items={[{ label: 'Rename' }, { label: 'Delete', danger: true, separatorBefore: true }]} />`,
    Demo: () => (
      <DropdownMenu
        trigger={<Button variant="secondary">Actions</Button>}
        label="Project"
        items={[
          { label: 'Rename' },
          { label: 'Duplicate' },
          { label: 'Delete', danger: true, separatorBefore: true, icon: <Trash2 size={16} /> },
        ]}
      />
    ),
  },
  {
    slug: 'navigation',
    name: 'Navigation',
    group: 'Navigation',
    role: 'interactive',
    support: 'css-only',
    summary: 'A labelled list of links; the current page is marked.',
    html: '<nav aria-label="Primary"><ul class="om-nav"><li><a class="om-nav__link" aria-current="page" href="/">Home</a></li></ul></nav>',
    props: [
      { name: 'aria-label', type: 'string', description: 'Required to distinguish landmarks.' },
      { name: 'items', type: '{ label, href, current? }[]', description: 'Links.' },
      {
        name: 'orientation',
        type: "'vertical' | 'horizontal'",
        default: "'vertical'",
        description: '',
      },
    ],
    keyboard: [['Tab', 'Move between links']],
    a11y: ['aria-current="page" plus a heavier weight and an accent bar (not colour alone).'],
    guidance: ['Keep to ≤7 top-level items.'],
    code: `<Navigation aria-label="Primary" orientation="horizontal" items={[{ label: 'Work', href: '/work', current: true }, { label: 'Writing', href: '/writing' }]} />`,
    Demo: () => (
      <Navigation
        aria-label="Primary (demo)"
        orientation="horizontal"
        items={[
          { label: 'Work', href: '#navigation', current: true },
          { label: 'Writing', href: '#navigation' },
          { label: 'About', href: '#navigation' },
        ]}
      />
    ),
  },
  {
    slug: 'breadcrumbs',
    name: 'Breadcrumbs',
    group: 'Navigation',
    role: 'interactive',
    support: 'css-only',
    summary: 'Shows location in a hierarchy.',
    html: '<nav class="om-breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">Page</span></li></ol></nav>',
    props: [
      { name: 'items', type: '{ label, href? }[]', description: 'Last item is the current page.' },
    ],
    a11y: ['Ordered list in a labelled nav; last item has aria-current="page".'],
    guidance: ['Use on deep hierarchies only.'],
    code: `<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Components', href: '/components' }, { label: 'Breadcrumbs' }]} />`,
    Demo: () => (
      <Breadcrumbs
        items={[
          { label: 'Home', href: '#breadcrumbs' },
          { label: 'Components', href: '#breadcrumbs' },
          { label: 'Breadcrumbs' },
        ]}
      />
    ),
  },
  {
    slug: 'pagination',
    name: 'Pagination',
    group: 'Navigation',
    role: 'interactive',
    support: 'css-only',
    summary: 'Moves through a paged set of results.',
    html: '<nav class="om-pagination" aria-label="Pagination"><ul>…<a class="om-pagination__link" aria-current="page">1</a>…</ul></nav>',
    props: [
      { name: 'page, pageCount', type: 'number', description: '1-based.' },
      { name: 'hrefFor', type: '(page) => string', description: 'Link mode (crawlable).' },
      { name: 'onPageChange', type: '(page) => void', description: 'Enhance or use button mode.' },
    ],
    keyboard: [
      ['Tab', 'Move between pages'],
      ['Enter', 'Go'],
    ],
    a11y: [
      'Each page has an aria-label ("Page 4"); the current page uses aria-current.',
      'Previous/Next are disabled with aria-disabled at the edges.',
    ],
    guidance: ['Prefer links so results are shareable.'],
    code: `<Pagination page={4} pageCount={12} hrefFor={(p) => \`?page=\${p}\`} />`,
    Demo: Pager,
  },
  {
    slug: 'table',
    name: 'Table',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary:
      'Legible tabular data, timetable-style: overline headers, hairline rules, tabular numerals.',
    html: '<div class="om-table-wrap" tabindex="0" role="region" aria-label="…"><table class="om-table om-table--hover"><caption>…</caption>…</table></div>',
    props: [
      { name: 'caption', type: 'ReactNode', description: 'Required.' },
      { name: 'hover, striped, compact, stickyHeader', type: 'boolean', description: 'Variants.' },
      { name: 'hideCaption', type: 'boolean', description: 'Visually hide but keep for AT.' },
    ],
    a11y: [
      'Caption + `th scope`. Numeric columns use `className="om-num"` (right-aligned, tabular).',
      'Scroll region is focusable and labelled so keyboard users can pan.',
      'Sort state via aria-sort on the header.',
    ],
    guidance: [
      'Use real tables for data; never for layout.',
      'Right-align numbers; keep units in headers.',
    ],
    code: `<Table caption="Services by region" hover>\n  <thead><tr><th scope="col">Service</th><th scope="col" className="om-num">Requests/s</th></tr></thead>\n  <tbody><tr><th scope="row">gateway</th><td className="om-num">12,480</td></tr></tbody>\n</Table>`,
    Demo: () => (
      <Table caption="Services by region" hover>
        <thead>
          <tr>
            <th scope="col">Service</th>
            <th scope="col">Region</th>
            <th scope="col">Status</th>
            <th scope="col" className="om-num">
              Requests/s
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">gateway</th>
            <td>us-east</td>
            <td>
              <Badge tone="success">Healthy</Badge>
            </td>
            <td className="om-num">12,480</td>
          </tr>
          <tr>
            <th scope="row">ledger</th>
            <td>eu-west</td>
            <td>
              <Badge tone="warning">Degraded</Badge>
            </td>
            <td className="om-num">3,204</td>
          </tr>
        </tbody>
      </Table>
    ),
  },
  {
    slug: 'metric',
    name: 'Metric display',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary: 'A single key figure with label, unit and change.',
    html: '<div class="om-stat"><p class="om-stat__label om-overline">p95</p><p class="om-stat__value om-metric">182<span class="om-stat__unit">ms</span></p></div>',
    props: [
      { name: 'label, value, unit', type: 'ReactNode', description: '' },
      { name: 'delta', type: 'ReactNode', description: 'Describe direction in words.' },
      {
        name: 'trend',
        type: "'up' | 'down' | 'flat'",
        description: 'Arrow is decorative; the delta text carries meaning.',
      },
    ],
    a11y: [
      'Value and label read in order; arrow glyphs are aria-hidden.',
      'Trend colour is reinforcement; "improved/worsened" belongs in the text.',
    ],
    guidance: [
      '"Up" is not always good — colour reflects outcome, set tone explicitly in your data layer.',
    ],
    code: `<Metric label="p95 latency" value="182" unit="ms" delta="4.1% faster than last week" trend="up" />`,
    Demo: () => (
      <Grid columns="auto">
        <Metric
          label="p95 latency"
          value="182"
          unit="ms"
          delta="4.1% faster than last week"
          trend="up"
        />
        <Metric
          label="Error rate"
          value="0.07"
          unit="%"
          delta="2 bp worse than last week"
          trend="down"
        />
      </Grid>
    ),
  },
  {
    slug: 'progress',
    name: 'Progress indicator',
    group: 'Feedback',
    role: 'informational',
    support: 'css-only',
    summary: 'Shows completion of a task or a quantity against a limit.',
    html: '<progress class="om-progress" max="100" value="64" aria-label="Capacity used"></progress>',
    props: [
      { name: 'value', type: 'number | null', description: '0–100; null = indeterminate.' },
      { name: 'label', type: 'string', description: 'Required accessible name.' },
    ],
    a11y: ['role=progressbar with aria-valuenow and a name.', 'Show the number as text nearby.'],
    guidance: ['Use for >1s operations; use LoadingState otherwise.'],
    code: `<Progress label="Upload" value={64} />`,
    Demo: () => (
      <Stack gap="tight">
        <Progress label="Upload" value={64} />
        <span className="om-caption om-tabular">64% complete</span>
      </Stack>
    ),
  },
  {
    slug: 'skeleton',
    name: 'Skeleton',
    group: 'Feedback',
    role: 'structural',
    support: 'css-only',
    summary: 'A decorative placeholder shaped like content that is loading.',
    html: '<span class="om-skeleton" aria-hidden="true" style="inline-size: 12rem"></span>',
    props: [{ name: 'width, height', type: 'CSS length', description: '' }],
    a11y: [
      'aria-hidden: pair with a LoadingState or aria-busy region so assistive tech knows something is loading.',
      'Shimmer stops under reduced motion.',
    ],
    guidance: ['Match the final layout to avoid shift.'],
    code: `<Skeleton width="60%" height="1.5rem" />`,
    Demo: () => (
      <Stack gap="tight">
        <Skeleton width="40%" height="1.5rem" />
        <Skeleton />
        <Skeleton width="85%" />
      </Stack>
    ),
  },
  {
    slug: 'empty-state',
    name: 'Empty state',
    group: 'Feedback',
    role: 'informational',
    support: 'css-only',
    summary: 'Explains absence and offers the next action.',
    html: '<div class="om-empty"><h3 class="om-empty__title">No results</h3>…</div>',
    props: [
      { name: 'icon', type: 'ReactNode', description: 'Decorative.' },
      { name: 'title', type: 'ReactNode', description: 'Heading.' },
      { name: 'description, action', type: 'ReactNode', description: '' },
      {
        name: 'headingLevel',
        type: '2 | 3 | 4',
        default: '3',
        description: 'Keep the outline correct.',
      },
    ],
    a11y: ['Real heading; icon hidden from AT.'],
    guidance: ['Say what is missing and why, then what to do.'],
    code: `<EmptyState icon={<Inbox size={32} />} title="No projects yet" description="Create a project to begin." action={<Button>Create project</Button>} />`,
    Demo: () => (
      <EmptyState
        icon={<Inbox size={32} />}
        title="No projects yet"
        description="Create a project to start tracking its services."
        action={<Button>Create project</Button>}
      />
    ),
  },
  {
    slug: 'loading-state',
    name: 'Loading state',
    group: 'Feedback',
    role: 'informational',
    support: 'css-only',
    summary: 'A polite status announcement with a spinner.',
    html: '<div class="om-loading" role="status"><span class="om-spinner" aria-hidden="true"></span><span>Loading…</span></div>',
    props: [
      { name: 'children', type: 'ReactNode', default: "'Loading…'", description: 'Status text.' },
    ],
    a11y: [
      'role=status announces once, politely.',
      'Static ring under reduced motion; text carries meaning.',
    ],
    guidance: ['Be specific: "Loading services…"'],
    code: `<LoadingState>Loading services…</LoadingState>`,
    Demo: () => <LoadingState>Loading services…</LoadingState>,
  },
  {
    slug: 'container',
    name: 'Container',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary: 'Centres content to a max width with theme-controlled gutters.',
    html: '<div class="om-container om-container--narrow">…</div>',
    props: [
      {
        name: 'size',
        type: "'default' | 'narrow' | 'wide' | 'prose'",
        default: "'default'",
        description: '72 / 48 / 90 / 40rem.',
      },
      { name: 'as', type: 'ElementType', description: 'Rendered element.' },
    ],
    a11y: ['Purely structural.'],
    guidance: ['Use `prose` for long reading; cap text at 45–75 characters.'],
    code: `<Container size="prose"><p>Readable measure.</p></Container>`,
    Demo: () => (
      <Container size="prose">
        <p>
          Readable measure: this paragraph is constrained to the prose width so lines stay
          comfortable.
        </p>
      </Container>
    ),
  },
  {
    slug: 'grid',
    name: 'Grid',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary: 'A 12-column grid, or an intrinsic auto-fit grid for collections.',
    html: '<div class="om-grid"><div style="--om-span-md: 4">…</div><div style="--om-span-md: 8">…</div></div>',
    props: [
      { name: 'columns', type: "12 | 'auto'", default: '12', description: '' },
      {
        name: 'GridItem span / md / lg',
        type: 'number',
        description: 'Column spans, mobile-first.',
      },
    ],
    a11y: ['Source order is reading order; visual reordering is avoided.'],
    guidance: ['Use asymmetric splits (4/8, 3/9) for editorial layouts.'],
    code: `<Grid>\n  <GridItem md={4}>Aside</GridItem>\n  <GridItem md={8}>Main</GridItem>\n</Grid>`,
    Demo: () => (
      <Grid>
        <GridItem md={4}>
          <Card variant="flat">4 columns</Card>
        </GridItem>
        <GridItem md={8}>
          <Card variant="flat">8 columns</Card>
        </GridItem>
      </Grid>
    ),
  },
  {
    slug: 'stack',
    name: 'Stack',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary: 'Vertical rhythm from density tokens. Also `Cluster` for wrapping rows.',
    html: '<div class="om-stack om-stack--loose">…</div>',
    props: [
      {
        name: 'gap',
        type: "'tight' | 'default' | 'loose' | 'section'",
        default: "'default'",
        description: 'Resolved through the theme, so Engineering is denser.',
      },
    ],
    a11y: ['Purely structural.'],
    guidance: ['Prefer Stack over margins on children.'],
    code: `<Stack gap="loose"><h2>Title</h2><p>Body</p></Stack>`,
    Demo: () => (
      <Stack gap="loose">
        <h3>Loose rhythm</h3>
        <p>
          Gaps come from <code>--om-density-*</code>.
        </p>
      </Stack>
    ),
  },
  {
    slug: 'divider',
    name: 'Divider',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary: 'Decorative rules: hairline, strong, heavy, and the ledger-style double rule.',
    html: '<hr class="om-divider om-divider--double">',
    props: [
      {
        name: 'variant',
        type: "'default' | 'strong' | 'heavy' | 'double'",
        default: "'default'",
        description: '',
      },
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
        description: '',
      },
    ],
    a11y: ['Decorative (role=none). Use headings for structure.'],
    guidance: ["A double rule closes a major section. Don't scatter ornaments."],
    code: `<Divider variant="double" />`,
    Demo: () => (
      <Stack gap="loose">
        <Divider />
        <Divider variant="strong" />
        <Divider variant="heavy" />
        <Divider variant="double" />
      </Stack>
    ),
  },
  {
    slug: 'page-shell',
    name: 'Responsive page shell',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary: 'Header, responsive navigation and optional aside, main, footer, and a skip link.',
    html: '<div class="om-shell om-shell--sidebar om-shell--stack-nav"><a class="om-skip-link" href="#main">Skip</a><header class="om-shell__header">…</header>…</div>',
    props: [
      { name: 'header, nav, aside, footer', type: 'ReactNode', description: 'Slots.' },
      { name: 'skipLabel', type: 'string', default: "'Skip to content'", description: '' },
      { name: 'mainId', type: 'string', default: "'main'", description: 'Skip link destination.' },
    ],
    a11y: [
      'Skip link target is `main#main` (focusable).',
      'Landmarks: header, nav, main, aside, footer.',
    ],
    guidance: [
      'Navigation appears above the content on narrow screens and in a sidebar at the large breakpoint.',
    ],
    code: `<PageShell header={<Header />} nav={<SideNav />}>…</PageShell>`,
    Demo: () => (
      <p>
        You are looking at it: the header, sidebar, main and footer of this site use{' '}
        <code>PageShell</code>'s CSS.
      </p>
    ),
  },
  {
    slug: 'site-header',
    name: 'Site header',
    group: 'Navigation',
    role: 'interactive',
    support: 'css-only',
    summary:
      'Accent rule, wordmark with optional secondary text and primary navigation. Collapses behind a labelled toggle on narrow screens once JavaScript runs.',
    html: '<header class="om-shell__header om-site-header" data-om-print-hide><div class="om-container om-site-header__inner"><a class="om-site-header__brand" href="/">Name <span class="om-site-header__brand-secondary">he/him</span></a><button class="om-button om-button--ghost om-site-header__toggle" type="button" hidden aria-expanded="false" aria-controls="site-nav" data-om-site-header-toggle>Menu</button><nav class="om-site-header__nav" id="site-nav" aria-label="Main navigation"><ul class="om-nav om-nav--horizontal">…</ul></nav></div></header>',
    props: [
      {
        name: 'brand',
        type: '{ href; name; secondary? }',
        description: 'Wordmark link and optional supporting text such as pronouns.',
      },
      {
        name: 'items',
        type: 'NavItem[]',
        description:
          'Primary navigation. Set `current` on the active item (renders aria-current="page").',
      },
      {
        name: 'navLabel',
        type: 'string',
        default: "'Main navigation'",
        description: 'Accessible name of the navigation landmark.',
      },
      {
        name: 'menuLabel',
        type: 'string',
        default: "'Menu'",
        description: 'Text of the narrow-screen toggle.',
      },
      {
        name: 'signature',
        type: 'boolean',
        description:
          'Use the La Fronz Red signature for the top rule instead of the default Oxblood (Proposed).',
      },
    ],
    keyboard: [
      ['Tab', 'Moves through the brand link, the toggle (narrow screens, enhanced) and the links.'],
      ['Enter / Space', 'Opens or closes the menu from the toggle.'],
      ['Escape', 'Closes the open menu and returns focus to the toggle.'],
    ],
    a11y: [
      'Without JavaScript every link is visible at every width; the toggle stays hidden until the enhancer (`enhanceSiteHeader`, or the React component) runs.',
      'The toggle is a real button with aria-expanded and aria-controls. The current page uses aria-current="page".',
      'Links keep a 24px minimum target; the open menu uses the full navigation item height. Hidden in print.',
    ],
    guidance: [
      'On narrow screens the brand shrinks (and wraps) so a long name or secondary text never pushes the Menu button onto its own row.',
      'Below md the closed header is one row. From md the links are always shown.',
      'The rule colour is a token (`--om-site-rule-color`, default Oxblood, Proposed). Add `om-site-header--signature` for La Fronz Red, or override the token.',
      'In plain HTML import `enhanceSiteHeader` from `@lafronzt/core/site-header`.',
    ],
    code: `<SiteHeader\n  brand={{ href: '/', name: 'Tyler La Fronz', secondary: 'he/him' }}\n  items={[\n    { label: 'Home', href: '/', current: true },\n    { label: 'Projects', href: '/projects' },\n  ]}\n/>`,
    Demo: () => (
      <div className="docs-demo-chrome">
        <SiteHeader
          brand={{ href: '#site-header', name: 'Tyler La Fronz', secondary: 'he/him' }}
          navLabel="Demo site navigation"
          items={[
            { label: 'Home', href: '#site-header', current: true },
            { label: 'About', href: '#site-header' },
            { label: 'Resume', href: '#site-header' },
            { label: 'Projects', href: '#site-header' },
            { label: 'Lab', href: '#site-header' },
            { label: 'Writing', href: '#site-header' },
            { label: 'Series', href: '#site-header' },
          ]}
        />
      </div>
    ),
  },
  {
    slug: 'site-footer',
    name: 'Site footer',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary:
      'Optional heading, contact address, social link slot, support link and copyright line.',
    html: '<footer class="om-shell__footer om-site-footer" data-om-print-hide><div class="om-container om-site-footer__inner"><div class="om-site-footer__contact-block"><h2 class="om-site-footer__heading">Get in touch</h2><address class="om-site-footer__contact">…</address></div><div class="om-site-footer__social">…</div><p class="om-site-footer__support">…</p><p class="om-site-footer__legal">© …</p></div></footer>',
    props: [
      {
        name: 'heading',
        type: 'ReactNode',
        description: 'Optional heading above the contact details.',
      },
      { name: 'contact', type: 'ReactNode', description: 'Rendered inside an <address>.' },
      {
        name: 'social',
        type: 'ReactNode',
        description: 'Social link slot, typically LinkList variant="icons".',
      },
      {
        name: 'support, legal',
        type: 'ReactNode',
        description: 'Support link and copyright line.',
      },
    ],
    a11y: [
      'Uses <address> for contact details. Icon-only social links need accessible names (LinkList enforces them).',
      'Stacks on narrow screens, two columns from md. Hidden in print.',
    ],
    guidance: [
      'From the md breakpoint the support link and the copyright share a text baseline in the bottom row.',
      'Every slot is optional. Keep the footer short: contact, profiles, one support link, copyright.',
    ],
    code: `<SiteFooter\n  heading="Get in touch"\n  contact={<a href="mailto:hello@example.com">hello@example.com</a>}\n  legal="© 2026 Tyler La Fronz. All rights reserved."\n/>`,
    Demo: () => (
      <div className="docs-demo-chrome">
        <SiteFooter
          heading="Get in touch"
          contact={
            <span>
              <span className="om-visually-hidden">Email:</span>{' '}
              <a href="mailto:hello@example.com">hello@example.com</a>
            </span>
          }
          social={
            <LinkList
              variant="icons"
              aria-label="Footer social profiles"
              items={[
                {
                  label: 'Personal website',
                  href: '#site-footer',
                  me: true,
                  icon: <Globe size={20} />,
                },
                { label: 'Email', href: '#site-footer', icon: <Mail size={20} /> },
              ]}
            />
          }
          support={<a href="#site-footer">Buy me a coffee</a>}
          legal="© 2026 Tyler La Fronz. All rights reserved."
        />
      </div>
    ),
  },
  {
    slug: 'section',
    name: 'Section and page header',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary:
      'Vertical rhythm with a divider between adjacent sections, and a page title with a lead paragraph.',
    html: '<header class="om-page-header"><h1 class="om-page-header__title">…</h1><p class="om-page-header__lead">…</p></header><section class="om-section" aria-labelledby="s1"><h2 class="om-section__title" id="s1">…</h2>…</section>',
    props: [
      {
        name: 'Section title',
        type: 'ReactNode',
        description: 'Section heading, labelled to the section by aria-labelledby.',
      },
      {
        name: 'Section headingLevel',
        type: '2 | 3',
        default: '2',
        description: 'Match the surrounding outline.',
      },
      {
        name: 'PageHeader title, lead',
        type: 'ReactNode',
        description: 'The page h1 and an optional lead at the reading measure.',
      },
    ],
    a11y: [
      'One h1 per page (PageHeader). Each Section is a labelled region whose heading names it.',
    ],
    guidance: [
      'A `.om-section` that is the first child of `.om-shell__main` (or of its first `.om-container`) supplies the whole space above the page title: the shell adds no top padding, so there is one section gap, not two.',
      'Replaces ad hoc `.site-section`, `.page-title`, `.section-title` and `.lead` classes.',
      'Adjacent sections get a hairline divider; do not add extra rules.',
    ],
    code: `<PageHeader title="Projects" lead="Polished things I've built." />\n<Section title="Highlights">…</Section>\n<Section title="More">…</Section>`,
    Demo: () => (
      <div>
        <PageHeader
          title="Projects"
          lead="Polished things I've built, and the stories behind them."
        />
        <Section title="Highlights">
          <p>One divider separates this section from the next.</p>
        </Section>
        <Section title="More">
          <p>Sections share one vertical rhythm.</p>
        </Section>
      </div>
    ),
  },
  {
    slug: 'hero',
    name: 'Hero',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary:
      'Signature rule, display heading, intro, status line, actions and an optional small portrait.',
    html: '<section class="om-hero" aria-labelledby="h"><div class="om-hero__copy"><h1 class="om-display om-hero__title" id="h">…</h1><p class="om-hero__intro">…</p><p class="om-hero__status"><span class="om-hero__status-label">Currently</span> …</p><p class="om-hero__actions">…</p></div><picture class="om-hero__portrait">…</picture></section>',
    props: [
      {
        name: 'title, intro',
        type: 'ReactNode',
        description: 'Display heading (the page h1) and intro paragraph.',
      },
      {
        name: 'status',
        type: '{ label; children }',
        description: 'e.g. "Currently" plus the role.',
      },
      {
        name: 'actions, portrait',
        type: 'ReactNode',
        description: 'Buttons and an optional portrait with its own alt text.',
      },
      {
        name: 'signature',
        type: 'boolean',
        description: 'La Fronz Red rule instead of the default Oxblood (Proposed).',
      },
    ],
    a11y: [
      'The portrait sits beside the copy from 48rem and stays small on mobile. Actions and portrait are omitted in print.',
      'The rule is decorative (a pseudo-element).',
    ],
    guidance: [
      'Below md the actions are a two-column grid: the first spans both columns, the rest share the next row, and a lone last action spans both, so there is never an empty column. The 128px portrait appears above the copy (visual order only; it stays after the copy in the DOM, is not linked or focusable, and the heading is read first). From md nothing changes. Proposed.',
      'One Hero per page. Display type is a brand moment, not a heading level.',
    ],
    code: `<Hero title="Hello" intro="I build reliable infrastructure." status={{ label: 'Currently', children: 'Platform Engineer' }} actions={<Button>View resume</Button>} />`,
    Demo: () => (
      <Hero
        title="Reliable infrastructure, plainly explained."
        intro="I build developer platforms and occasionally things nobody asked for."
        status={{ label: 'Currently', children: 'Platform Engineer · New York, NY' }}
        actions={
          <>
            <Button>View resume</Button>
            <Button variant="secondary">Download PDF</Button>
          </>
        }
      />
    ),
  },
  {
    slug: 'entry-card',
    name: 'Entry card',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary:
      'A Card pattern for projects and lab entries: icon, linked title, status, date, summary, facts, tags and a footer link row.',
    html: '<article class="om-card om-card--accent om-entry-card"><div class="om-entry-card__head"><span class="om-entry-card__icon" aria-hidden="true">…</span><div><h3 class="om-card__title om-entry-card__title"><a href="…">Title</a></h3><p class="om-entry-card__meta"><span class="om-badge">Live</span><span>2026</span></p></div></div><p class="om-entry-card__summary">…</p><ul class="om-tag-list" aria-label="Technologies">…</ul><p class="om-entry-card__links"><a href="…">Open<span class="om-visually-hidden"> Title</span> →</a></p></article>',
    props: [
      {
        name: 'title, href',
        type: 'ReactNode, string',
        description: 'Entry title; when href is set the title is a link.',
      },
      {
        name: 'icon, status, date, summary',
        type: 'ReactNode',
        description: 'Decorative icon, Badge status ({ label, tone }), short metadata, summary.',
      },
      { name: 'facts', type: '{ term; description }[]', description: 'Definition list slot.' },
      {
        name: 'tags, tagsLabel',
        type: 'ReactNode[], string',
        description: 'Rendered as a TagList.',
      },
      {
        name: 'links',
        type: 'ReactNode',
        description: 'Footer link row aligned to the card bottom.',
      },
      {
        name: 'compact, accent, slide',
        type: 'boolean',
        description: 'Tighter variant, accent rule (default), and use as an .om-carousel__slide.',
      },
    ],
    a11y: [
      'Repeated "Open" links keep visually hidden text naming the entry.',
      'One card level only; never nest cards.',
    ],
    guidance: [
      'Prefer an editorial list for long article listings; use cards for self-contained objects such as projects.',
      'Works as a carousel slide: add `om-carousel__slide` (or `slide`).',
    ],
    code: `<EntryCard\n  icon={<Rocket size={20} />}\n  title="Orchestral Modernism"\n  href="/"\n  status={{ label: 'Live', tone: 'success' }}\n  summary="A design system."\n  tags={['CSS', 'React']}\n  tagsLabel="Technologies"\n  links={<a href="/">Open<span className="om-visually-hidden">{' Orchestral Modernism'}</span> →</a>}\n/>`,
    Demo: () => (
      <Grid>
        <GridItem span={6}>
          <EntryCard
            icon={<Rocket size={20} />}
            title="Orchestral Modernism"
            href="#entry-card"
            status={{ label: 'Live', tone: 'success' }}
            date="2026"
            summary="A framework-independent design system."
            facts={[
              { term: 'Why I built it', description: 'One visual language across projects.' },
            ]}
            tags={['CSS', 'React', 'Tokens']}
            tagsLabel="Technologies"
            links={
              <a href="#entry-card">
                Open<span className="om-visually-hidden">{' Orchestral Modernism'}</span> →
              </a>
            }
          />
        </GridItem>
        <GridItem span={6}>
          <EntryCard
            compact
            icon={<FileText size={20} />}
            title="Platform notes"
            summary="A compact entry with no facts or tags."
            links={
              <a href="#entry-card">
                Read<span className="om-visually-hidden">{' Platform notes'}</span> →
              </a>
            }
          />
        </GridItem>
      </Grid>
    ),
  },
  {
    slug: 'tag-list',
    name: 'Tag list',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary: 'A labelled, wrapping, non-interactive list of badges for technologies and tags.',
    html: '<ul class="om-tag-list" aria-label="Technologies"><li class="om-badge">Terraform</li><li class="om-badge">Go</li></ul>',
    props: [
      { name: 'aria-label', type: 'string', description: 'Required accessible name.' },
      {
        name: 'tags',
        type: 'ReactNode[]',
        description: 'Badge contents, or <a> elements with variant="links".',
      },
      {
        name: 'variant',
        type: "'badges' | 'links'",
        default: "'badges'",
        description:
          'links: quiet topic links with no # or comma separators; each target is at least 24px tall.',
      },
    ],
    a11y: [
      'A real list with an accessible name. Non-interactive: use FilterGroup when users can filter by tag.',
    ],
    guidance: ['Do not rely on colour to distinguish tags; the text carries the meaning.'],
    code: `<TagList aria-label="Technologies" tags={['Terraform', 'Go', 'Kubernetes']} />`,
    Demo: () => (
      <TagList aria-label="Technologies" tags={['Terraform', 'Go', 'Kubernetes', 'Postgres']} />
    ),
  },
  {
    slug: 'link-list',
    name: 'Link list (social links)',
    group: 'Navigation',
    role: 'interactive',
    support: 'css-only',
    summary:
      'Profile and social links as icon-only buttons, inline icon and text, or a responsive grid of tiles. Preserves rel="me".',
    html: '<ul class="om-link-list om-link-list--inline"><li><a class="om-link-list__link" rel="me" href="…"><span class="om-link-list__icon" aria-hidden="true">…</span>GitHub</a></li></ul>',
    props: [
      { name: 'aria-label', type: 'string', description: 'Required accessible name of the list.' },
      {
        name: 'variant',
        type: "'icons' | 'inline' | 'tiles'",
        default: "'inline'",
        description: 'Icon-only, icon and text, or tile grid.',
      },
      {
        name: 'items',
        type: 'LinkListItem[]',
        description:
          '`label` (the visible text, or the accessible name for icons), `href`, `icon`, `me` (sets rel="me").',
      },
    ],
    a11y: [
      'Icon-only links take their accessible name from `label` and keep a comfortable target.',
      'Icons are decorative and hidden from assistive technology.',
    ],
    guidance: [
      '`variant="icons"` links are square 44px targets (`--om-size-target-comfortable`) with a centered 20px icon. `variant="tiles"` links fill their grid cell, so tiles have equal widths and even gaps, and the whole tile is the target.',
      'Use `me` on links to your own profiles so identity verification keeps working.',
    ],
    code: `<LinkList variant="tiles" aria-label="Elsewhere" items={[{ label: 'Website', href: '/', me: true, icon: <Globe size={20} /> }]} />`,
    Demo: () => {
      const items = [
        { label: 'Personal website', href: '#link-list', me: true, icon: <Globe size={20} /> },
        { label: 'Email', href: '#link-list', icon: <Mail size={20} /> },
        { label: 'Resume', href: '#link-list', icon: <FileText size={20} /> },
      ];
      return (
        <Stack gap="loose">
          <LinkList variant="icons" aria-label="Icon links" items={items} />
          <LinkList variant="inline" aria-label="Inline links" items={items} />
          <LinkList variant="tiles" aria-label="Tile links" items={items} />
        </Stack>
      );
    },
  },
  {
    slug: 'description-list',
    name: 'Description list',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary: 'A <dl> for facts and FAQs, stacked or side by side.',
    html: '<dl class="om-dl om-dl--side om-dl--divided"><div class="om-dl__item"><dt class="om-dl__term">The problem</dt><dd class="om-dl__description">…</dd></div></dl>',
    props: [
      {
        name: 'variant',
        type: "'stacked' | 'side'",
        default: "'stacked'",
        description:
          'side puts the term in a column beside the description; it stacks below sm so it reflows at 320px.',
      },
      { name: 'divided', type: 'boolean', description: 'Hairline rules between items.' },
      {
        name: 'DescriptionItem term',
        type: 'ReactNode',
        description: 'The <dt>; children are the <dd>.',
      },
    ],
    a11y: [
      'Real <dl>, <dt> and <dd> elements; the optional div wrapper around each pair is valid HTML.',
    ],
    guidance: [
      'Use stacked for narrow columns such as card facts and side for wide FAQ or specification lists.',
    ],
    code: `<DescriptionList variant="side" divided>\n  <DescriptionItem term="Why I built it">One visual language.</DescriptionItem>\n</DescriptionList>`,
    Demo: () => (
      <Stack gap="loose">
        <DescriptionList>
          <DescriptionItem term="The problem">Projects looked unrelated.</DescriptionItem>
          <DescriptionItem term="Why I built it">
            One visual language across all of them.
          </DescriptionItem>
        </DescriptionList>
        <DescriptionList variant="side" divided>
          <DescriptionItem term="Do you take contract work?">
            Selectively, for platform projects.
          </DescriptionItem>
          <DescriptionItem term="Where are you based?">New York, NY.</DescriptionItem>
        </DescriptionList>
      </Stack>
    ),
  },
  {
    slug: 'card-link',
    name: 'Card link',
    group: 'Data display',
    role: 'interactive',
    support: 'css-only',
    summary: 'A whole-card link: a title and a one-line description, with one focus ring.',
    html: '<a class="om-card om-card--link" href="/about/"><span class="om-card__title">About</span><span class="om-card__description">Who I am.</span></a>',
    props: [
      { name: 'variant="link"', type: 'Card', description: 'With `href` the Card renders an <a>.' },
      { name: 'CardDescription', type: 'component', description: 'The one-line description.' },
    ],
    a11y: [
      'The card is the only interactive element: one tab stop, one accessible name, one focus ring. Never put another link or button inside.',
      'It has no heading; put a group in a labelled `nav` or list.',
    ],
    guidance: [
      'Use for gateway links to a few sections. Use an EditorialList for long lists of articles.',
    ],
    code: `<Card variant="link" href="/about/">\n  <CardTitle as="span">About</CardTitle>\n  <CardDescription as="span">Who I am.</CardDescription>\n</Card>`,
    Demo: () => (
      <Grid>
        <GridItem span={6}>
          <Card variant="link" href="#card-link">
            <CardTitle as="span">About</CardTitle>
            <CardDescription as="span">Who I am, and what I care about.</CardDescription>
          </Card>
        </GridItem>
        <GridItem span={6}>
          <Card variant="link" href="#card-link">
            <CardTitle as="span">Projects</CardTitle>
            <CardDescription as="span">Polished things I've built.</CardDescription>
          </Card>
        </GridItem>
      </Grid>
    ),
  },
  {
    slug: 'media',
    name: 'Icon tile and media',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary:
      'A square accent icon tile, and a media object: tile, title, text and actions with clear space between items.',
    html: '<article class="om-media"><span class="om-icon-tile" aria-hidden="true">…</span><div class="om-media__body"><h3 class="om-media__title">…</h3><p class="om-media__text">…</p><p class="om-media__actions"><a href="…">Project</a></p></div></article>',
    props: [
      {
        name: 'icon',
        type: 'ReactNode',
        description: 'Decorative icon in a tile (44px, the comfortable target size).',
      },
      {
        name: 'title, headingLevel',
        type: 'ReactNode, 2 | 3 | 4',
        description: 'Heading text and level.',
      },
      {
        name: 'actions',
        type: 'ReactNode',
        description: 'Link row. It wraps and never touches the next item.',
      },
      {
        name: 'IconTile href',
        type: 'string',
        description: 'Makes the tile a link; give it an aria-label.',
      },
    ],
    a11y: [
      'A linked IconTile needs an accessible name. Decorative tiles are hidden from assistive technology.',
    ],
    guidance: ['Stack media items with `.om-media + .om-media` spacing, or put them in a Stack.'],
    code: `<Media icon={<Rocket size={20} />} title="Orchestral Modernism" actions={<a href="/">Project</a>}>A design system.</Media>`,
    Demo: () => (
      <div>
        <Media
          icon={<Rocket size={20} />}
          title="Orchestral Modernism"
          actions={
            <>
              <a href="#media">Project</a>
              <a href="#media">Write-up</a>
            </>
          }
        >
          A framework-independent design system.
        </Media>
        <Media
          icon={<FileText size={20} />}
          title="Platform notes"
          actions={<a href="#media">Read</a>}
        >
          Notes from running infrastructure.
        </Media>
        <p>
          <IconTile href="#media" aria-label="Personal website">
            <Globe size={20} />
          </IconTile>
        </p>
      </div>
    ),
  },
  {
    slug: 'skill-grid',
    name: 'Skill grid',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary:
      'Icon above a visible label, optionally linked. Prints as an inline, dot-separated text list without icons.',
    html: '<ul class="om-skill-grid" aria-label="Languages"><li class="om-skill-grid__item"><span class="om-skill-grid__content"><span class="om-skill-grid__icon" aria-hidden="true">…</span><span class="om-skill-grid__label">Go</span></span></li></ul>',
    props: [
      { name: 'aria-label', type: 'string', description: 'Required accessible name of the list.' },
      {
        name: 'items',
        type: '{ label; icon?; href? }[]',
        description: 'The label is always visible.',
      },
    ],
    a11y: [
      'Icons are decorative; the label is the accessible name, so no aria-label workaround is needed.',
      'In print the icons are hidden and the labels run inline, separated by `·`.',
    ],
    guidance: ['Use the CheckList for process bullets such as workflow steps.'],
    code: `<SkillGrid aria-label="Languages" items={[{ label: 'Go', icon: <Code size={24} /> }]} />`,
    Demo: () => (
      <SkillGrid
        aria-label="Technologies"
        items={[
          { label: 'Go', icon: <Code size={32} /> },
          { label: 'Postgres', icon: <Database size={32} />, href: '#skill-grid' },
          { label: 'Cloud', icon: <Cloud size={32} /> },
        ]}
      />
    ),
  },
  {
    slug: 'check-list',
    name: 'Check list',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary: 'Bullets with a drawn check mark. Prints as one dot-separated line.',
    html: '<ul class="om-check-list"><li>…</li></ul>',
    props: [{ name: 'items', type: 'ReactNode[]', description: 'The list items.' }],
    a11y: [
      'A real list; the check mark is a decorative pseudo-element, so screen readers hear the list as a list.',
    ],
    guidance: ['Use for workflow or principle bullets, not for status (use a Badge with text).'],
    code: `<CheckList items={['Write the test first', 'Ship small changes']} />`,
    Demo: () => (
      <CheckList items={['Write the test first', 'Ship small changes', 'Review in the open']} />
    ),
  },
  {
    slug: 'print-header',
    name: 'Print header',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary: 'Name, site URL, role and summary at the top of a printed page. Hidden on screen.',
    html: '<header class="om-print-header"><div class="om-print-header__identity"><strong class="om-print-header__name">Name</strong><a class="om-print-header__site" href="…">site.example</a></div><p class="om-print-header__role">…</p><p class="om-print-header__summary">…</p></header>',
    props: [
      { name: 'name, jobTitle, summary', type: 'ReactNode', description: 'Identity lines.' },
      { name: 'site', type: '{ href; label }', description: 'The site URL link.' },
    ],
    a11y: [
      'Hidden on screen with display: none, so it is not read twice. Load `@lafronzt/core/print.css`.',
    ],
    guidance: ['The top rule uses the print ink. Set `--om-print-accent` to tint it (Proposed).'],
    code: `<PrintHeader name="Tyler La Fronz" site={{ href: '/', label: 'example.com' }} jobTitle="Platform Engineer" summary="I build reliable infrastructure." />`,
    Demo: () => (
      <p className="om-body-sm">
        Visible only when printing. Use <code>{'<PrintHeader name=… />'}</code> at the top of the
        page.
        <PrintHeader
          name="Tyler La Fronz"
          site={{ href: '#print-header', label: 'example.com' }}
          jobTitle="Platform Engineer"
          summary="I build reliable infrastructure."
        />
      </p>
    ),
  },
  {
    slug: 'article-header',
    name: 'Article header',
    group: 'Layout',
    role: 'structural',
    support: 'css-only',
    summary:
      'Title, optional source link, labelled topic links and byline, on the prose measure so the header, series box and body share one edge.',
    html: '<header class="om-article-header"><h1 class="om-article-header__title">…</h1><div class="om-article-header__topics" data-om-print-hide><span id="topics-label">Topics</span><ul class="om-tag-list om-tag-list--links" aria-labelledby="topics-label"><li><a href="…">Design</a></li></ul></div><p class="om-article-meta">…</p></header>',
    props: [
      {
        name: 'title',
        type: 'ReactNode',
        description: 'Plain-text title. Put the source link in `source`.',
      },
      { name: 'headingLevel', type: '1 | 2', default: '1', description: 'Level of the title.' },
      {
        name: 'source',
        type: '{ href; label }',
        description: 'Outbound project or source link under the title.',
      },
      {
        name: 'topics',
        type: '{ label; items: { href; label }[] }',
        description:
          'A visible label and quiet topic links (no # or commas). Hidden when printing with .om-print.',
      },
      { name: 'meta', type: 'ReactNode', description: 'An ArticleMeta byline.' },
      {
        name: 'printSource',
        type: '{ href; label }',
        description: 'A "Read online" line that only prints.',
      },
    ],
    a11y: [
      'The topic list is named by its visible label (`aria-labelledby`), and each link is at least 24px tall even when the list wraps.',
      'Dates are `<time datetime>` values. Omit Updated when it adds nothing.',
    ],
    guidance: [
      'Place the Series box directly below the header, then the `.om-prose` body: they share the prose measure, so the edges align.',
    ],
    code: `<ArticleHeader\n  title="Designing for the timetable"\n  topics={{ label: 'Topics', items: [{ href: '/tags/design/', label: 'Design' }] }}\n  meta={<ArticleMeta author={{ name: 'Tyler La Fronz' }} published={{ date: '2026-01-12', label: 'January 12, 2026' }} />}\n/>`,
    Demo: () => (
      <ArticleHeader
        headingLevel={2}
        title="Designing for the timetable"
        source={{ href: '#article-header', label: 'View source on GitHub →' }}
        topics={{
          label: 'Topics',
          items: [
            { href: '#article-header', label: 'Design' },
            { href: '#article-header', label: 'Rail' },
            { href: '#article-header', label: 'Information design' },
          ],
        }}
        meta={
          <ArticleMeta
            author={{ name: 'Tyler La Fronz', href: '#article-header' }}
            published={{ date: '2026-01-12', label: 'January 12, 2026' }}
            updated={{ date: '2026-02-01', label: 'February 1, 2026' }}
          />
        }
      />
    ),
  },
  {
    slug: 'article-meta',
    name: 'Article meta',
    group: 'Data display',
    role: 'informational',
    support: 'css-only',
    summary: 'Author and machine-readable published and updated dates in one wrapping row.',
    html: '<p class="om-article-meta"><span>Written by <a href="…">Name</a></span><span>Published <time datetime="2026-01-12">January 12, 2026</time></span></p>',
    props: [
      {
        name: 'author',
        type: '{ name; href? }',
        description: 'Optional author, linked when `href` is given.',
      },
      {
        name: 'published',
        type: '{ date; label }',
        description: '`date` is the datetime value; `label` is the visible text.',
      },
      {
        name: 'updated',
        type: '{ date; label }',
        description: 'Leave out unless the update adds information.',
      },
    ],
    a11y: ['Each date is a `<time datetime>`.'],
    guidance: ['Pass the result to ArticleHeader `meta`, or use it alone.'],
    code: `<ArticleMeta published={{ date: '2026-01-12', label: 'January 12, 2026' }} />`,
    Demo: () => (
      <ArticleMeta
        author={{ name: 'Tyler La Fronz', href: '#article-meta' }}
        published={{ date: '2026-01-12', label: 'January 12, 2026' }}
        updated={{ date: '2026-02-01', label: 'February 1, 2026' }}
      />
    ),
  },
  {
    slug: 'series',
    name: 'Series',
    group: 'Navigation',
    role: 'interactive',
    support: 'css-only',
    summary:
      'Ordered navigation across the parts of a series. Renders nothing until two parts are published.',
    html: '<nav class="om-series" aria-labelledby="series-title"><h2 class="om-h4" id="series-title">Series: <a class="om-link" href="…">Name</a></h2><ol class="om-series__list"><li><a class="om-link" href="…">Part one</a></li><li><span aria-current="page">Part two</span></li></ol></nav>',
    props: [
      {
        name: 'title, href',
        type: 'ReactNode, string',
        description: 'The series name, linked to the series page.',
      },
      {
        name: 'parts',
        type: '{ title; href }[]',
        description: 'In reading order. Fewer than two renders nothing.',
      },
      {
        name: 'current',
        type: 'string',
        description:
          'The `href` of the part being read; it becomes text with `aria-current="page"`.',
      },
      {
        name: 'headingLevel',
        type: '2 | 3 | 4',
        default: '2',
        description: 'Defaults to h2, below the article h1. Match your outline.',
      },
    ],
    a11y: [
      'A labelled `nav` with an ordered list; the current part is `aria-current="page"` and not a link.',
    ],
    guidance: [
      'Sits below ArticleHeader and above the `.om-prose` body. Keep the series heading below the article title in the outline.',
    ],
    code: `<Series title="Railway information" href="/series/rail/" current="/b/" parts={[{ title: 'One', href: '/a/' }, { title: 'Two', href: '/b/' }]} />`,
    Demo: () => (
      <Series
        headingLevel={3}
        title="A short study of railway information"
        href="#series"
        current="#series-2"
        parts={[
          { title: 'Reading order', href: '#series-1' },
          { title: 'Designing for the timetable', href: '#series-2' },
          { title: 'Notes from the platform', href: '#series-3' },
        ]}
      />
    ),
  },
];

export const bySlug = Object.fromEntries(components.map((c) => [c.slug, c]));
export const groups: Group[] = [
  'Actions',
  'Forms',
  'Feedback',
  'Overlays',
  'Navigation',
  'Data display',
  'Layout',
];
