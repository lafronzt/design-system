import { useId, useMemo, useState, type ReactNode } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardTitle,
  FormField,
  Input,
  Metric,
  Progress,
  Stack,
  Switch,
} from '@lafronzt/react';
import CopyButton from './CopyButton';

type Control =
  | { kind: 'select'; name: string; options: string[]; default: string }
  | { kind: 'text'; name: string; default: string }
  | { kind: 'boolean'; name: string; default: boolean }
  | { kind: 'number'; name: string; min: number; max: number; default: number };
type Values = Record<string, string | boolean | number>;

interface Spec {
  label: string;
  tag: string;
  controls: Control[];
  children?: string;
  render: (v: Values) => ReactNode;
}

const specs: Record<string, Spec> = {
  Button: {
    label: 'Button',
    tag: 'Button',
    children: 'Save changes',
    controls: [
      {
        kind: 'select',
        name: 'variant',
        options: ['primary', 'secondary', 'ghost', 'danger'],
        default: 'primary',
      },
      { kind: 'select', name: 'size', options: ['sm', 'md', 'lg'], default: 'md' },
      { kind: 'boolean', name: 'loading', default: false },
      { kind: 'boolean', name: 'disabled', default: false },
      { kind: 'text', name: 'children', default: 'Save changes' },
    ],
    render: (v) => (
      <Button
        variant={v.variant as 'primary'}
        size={v.size as 'md'}
        loading={!!v.loading}
        disabled={!!v.disabled}
      >
        {String(v.children)}
      </Button>
    ),
  },
  Badge: {
    label: 'Badge',
    tag: 'Badge',
    controls: [
      {
        kind: 'select',
        name: 'tone',
        options: [
          'neutral',
          'success',
          'warning',
          'danger',
          'info',
          'accent',
          'signature',
          'expression',
        ],
        default: 'success',
      },
      { kind: 'text', name: 'children', default: 'Healthy' },
    ],
    render: (v) => <Badge tone={v.tone as 'success'}>{String(v.children)}</Badge>,
  },
  Alert: {
    label: 'Alert',
    tag: 'Alert',
    controls: [
      {
        kind: 'select',
        name: 'tone',
        options: ['info', 'success', 'warning', 'danger'],
        default: 'warning',
      },
      { kind: 'text', name: 'title', default: 'Approaching limit' },
      { kind: 'text', name: 'children', default: 'You have used 90% of your quota.' },
    ],
    render: (v) => (
      <Alert tone={v.tone as 'warning'} title={String(v.title)}>
        {String(v.children)}
      </Alert>
    ),
  },
  Metric: {
    label: 'Metric',
    tag: 'Metric',
    controls: [
      { kind: 'text', name: 'label', default: 'p95 latency' },
      { kind: 'text', name: 'value', default: '182' },
      { kind: 'text', name: 'unit', default: 'ms' },
      { kind: 'text', name: 'delta', default: '4.1% faster than last week' },
      { kind: 'select', name: 'trend', options: ['up', 'down', 'flat'], default: 'up' },
    ],
    render: (v) => (
      <Metric
        label={String(v.label)}
        value={String(v.value)}
        unit={String(v.unit)}
        delta={String(v.delta)}
        trend={v.trend as 'up'}
      />
    ),
  },
  Progress: {
    label: 'Progress',
    tag: 'Progress',
    controls: [
      { kind: 'number', name: 'value', min: 0, max: 100, default: 64 },
      { kind: 'text', name: 'label', default: 'Upload' },
    ],
    render: (v) => <Progress label={String(v.label)} value={Number(v.value)} />,
  },
  Card: {
    label: 'Card',
    tag: 'Card',
    controls: [
      {
        kind: 'select',
        name: 'variant',
        options: ['default', 'accent', 'flat'],
        default: 'accent',
      },
      { kind: 'boolean', name: 'interactive', default: false },
      { kind: 'text', name: 'title', default: 'Designing for the timetable' },
    ],
    render: (v) => (
      <Card variant={v.variant as 'accent'} interactive={!!v.interactive}>
        <CardTitle as="h3">{String(v.title)}</CardTitle>
        <p>Why railway signage still teaches us about hierarchy.</p>
      </Card>
    ),
  },
  FormField: {
    label: 'Form field + Input',
    tag: 'FormField',
    controls: [
      { kind: 'text', name: 'label', default: 'Email' },
      { kind: 'text', name: 'hint', default: 'We reply within two working days.' },
      { kind: 'text', name: 'error', default: '' },
      { kind: 'boolean', name: 'required', default: true },
    ],
    render: (v) => (
      <FormField
        label={String(v.label)}
        hint={String(v.hint) || undefined}
        error={String(v.error) || undefined}
        required={!!v.required}
      >
        <Input type="email" />
      </FormField>
    ),
  },
};

const defaults = (s: Spec): Values =>
  Object.fromEntries(s.controls.map((c) => [c.name, c.default]));

function codeFor(key: string, s: Spec, v: Values): string {
  const d = defaults(s);
  const attrs = s.controls
    .filter(
      (c) =>
        c.name !== 'children' && v[c.name] !== d[c.name] && v[c.name] !== '' && v[c.name] !== false,
    )
    .map((c) => {
      const val = v[c.name];
      return typeof val === 'string'
        ? `${c.name}="${val}"`
        : `${c.name}={${val === true ? 'true' : val}}`;
    });
  // Required attributes with default values still shown for components where they are the content
  const must =
    key === 'Metric'
      ? s.controls
          .filter((c) => !attrs.some((a) => a.startsWith(`${c.name}=`)))
          .map((c) => `${c.name}="${v[c.name]}"`)
      : [];
  const all = [...must, ...attrs].join(' ');
  const body = s.controls.find((c) => c.name === 'children');
  const open = `<${s.tag}${all ? ' ' + all : ''}`;
  if (key === 'FormField') return `${open}>\n  <Input type="email" />\n</FormField>`;
  if (key === 'Card')
    return `${open}>\n  <CardTitle as="h3">${v.title}</CardTitle>\n  <p>…</p>\n</Card>`;
  if (key === 'Alert') return `<Alert tone="${v.tone}" title="${v.title}">${v.children}</Alert>`;
  return body ? `${open}>${v.children}</${s.tag}>` : `${open} />`;
}

export default function Playground() {
  const [key, setKey] = useState('Button');
  const spec = specs[key]!;
  const [vals, setVals] = useState<Record<string, Values>>(() =>
    Object.fromEntries(Object.entries(specs).map(([k, s]) => [k, defaults(s)])),
  );
  const v = vals[key]!;
  const set = (name: string, value: string | boolean | number) =>
    setVals((p) => ({ ...p, [key]: { ...p[key]!, [name]: value } }));
  const uid = useId();
  const code = useMemo(() => codeFor(key, spec, v), [key, spec, v]);

  return (
    <div className="om-grid">
      <div className="om-stack" style={{ '--om-span-md': 4 } as React.CSSProperties}>
        <FormField label="Component">
          {(p) => (
            <div className="om-select-wrap">
              <select
                {...p}
                className="om-select"
                value={key}
                onChange={(e) => setKey(e.target.value)}
              >
                {Object.entries(specs).map(([k, s]) => (
                  <option key={k} value={k}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </FormField>
        <fieldset className="om-stack om-stack--tight">
          <legend className="om-overline">Props</legend>
          {spec.controls.map((c) => {
            const id = `${uid}-${key}-${c.name}`;
            if (c.kind === 'boolean')
              return (
                <Switch
                  key={c.name}
                  label={c.name}
                  checked={!!v[c.name]}
                  onCheckedChange={(x) => set(c.name, x)}
                />
              );
            return (
              <div className="om-field" key={c.name}>
                <label className="om-field__label" htmlFor={id}>
                  {c.name}
                  {c.kind === 'number' ? ` (${v[c.name]})` : ''}
                </label>
                {c.kind === 'select' && (
                  <div className="om-select-wrap">
                    <select
                      id={id}
                      className="om-select"
                      value={String(v[c.name])}
                      onChange={(e) => set(c.name, e.target.value)}
                    >
                      {c.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                )}
                {c.kind === 'text' && (
                  <input
                    id={id}
                    className="om-input"
                    value={String(v[c.name])}
                    onChange={(e) => set(c.name, e.target.value)}
                  />
                )}
                {c.kind === 'number' && (
                  <input
                    id={id}
                    type="range"
                    min={c.min}
                    max={c.max}
                    value={Number(v[c.name])}
                    onChange={(e) => set(c.name, Number(e.target.value))}
                    style={{
                      accentColor: 'var(--om-color-action-primary-bg)',
                      inlineSize: '100%',
                      minBlockSize: 'var(--om-size-target-min)',
                    }}
                  />
                )}
              </div>
            );
          })}
        </fieldset>
      </div>
      <div className="om-stack" style={{ '--om-span-md': 8 } as React.CSSProperties}>
        <p className="om-overline" id={`${uid}-pv`}>
          Preview — follows the header's theme and mode
        </p>
        <div className="preview" role="group" aria-labelledby={`${uid}-pv`}>
          <Stack>{spec.render(v)}</Stack>
        </div>
        <p className="om-overline">Code</p>
        <div className="codeblock">
          {/* Scrollable code must be keyboard-reachable (axe: scrollable-region-focusable). */}
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
          <pre tabIndex={0}>
            <code>{`import { ${spec.tag}${key === 'Card' ? ', CardTitle' : ''}${key === 'FormField' ? ', Input' : ''} } from '@lafronzt/react';\n\n${code}`}</code>
          </pre>
        </div>
        <CopyButton value={code} label="component code" display="Copy JSX" />
      </div>
    </div>
  );
}
