import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Cluster,
  Container,
  Divider,
  EditorialList,
  EditorialListItem,
  Feature,
  FormField,
  Grid,
  GridItem,
  Input,
  Stack,
  Switch,
  Textarea,
} from '@lafronzt/react';

const work = [
  {
    id: 'cb',
    title: 'CloudyByte',
    kind: 'Engineering',
    year: '2025',
    blurb: 'Sample description: experiments in cloud tooling and developer experience.',
  },
  {
    id: 'gi',
    title: 'GracefulInfra',
    kind: 'Engineering',
    year: '2025',
    blurb: 'Sample description: resilient infrastructure patterns, written down.',
  },
  {
    id: 'nyc',
    title: 'NYC Affordability',
    kind: 'Civic',
    year: '2026',
    blurb: 'Sample description: plain-language calculators for household costs.',
  },
  {
    id: 'ds',
    title: 'Orchestral Modernism',
    kind: 'Design',
    year: '2026',
    blurb: 'This design system: tokens, themes, components and an agent skill.',
  },
];
const writing = [
  { title: 'Designing for the timetable', date: '2026-11-02', mins: 8 },
  { title: 'Infrastructure as a score', date: '2026-08-19', mins: 11 },
  { title: 'Why civic tools should be boring', date: '2026-05-07', mins: 6 },
];
const kinds = ['All', 'Engineering', 'Civic', 'Design'] as const;
const fmt = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export default function PortfolioApp() {
  const [kind, setKind] = useState<(typeof kinds)[number]>('All');
  const [comfortable, setComfortable] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const shown = useMemo(() => work.filter((w) => kind === 'All' || w.kind === kind), [kind]);

  const submit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      next.email = 'Enter an email address like name@example.com.';
    if (form.message.trim().length < 10)
      next.message = 'Write at least a sentence (10 characters).';
    setErrors(next);
    setSent(Object.keys(next).length === 0);
  };

  return (
    <div data-reading={comfortable ? 'comfortable' : undefined}>
      <Container size="wide">
        <Stack gap="section">
          <section aria-labelledby="intro" style={{ paddingBlockStart: 'var(--om-space-16)' }}>
            <Grid>
              <GridItem md={9}>
                <Stack>
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'block',
                      inlineSize: 'var(--om-space-16)',
                      blockSize: 'var(--om-space-2)',
                      background: 'var(--om-color-brand-signature-bg)',
                    }}
                  />
                  <p className="om-overline">Platform engineer · New York · sample content</p>
                  <h1 id="intro" className="om-display">
                    Tyler La Fronz
                  </h1>
                  <p
                    className="om-body-lg"
                    style={{ maxInlineSize: 'var(--om-layout-measure-prose)' }}
                  >
                    Systems that run quietly, interfaces that don't. I build infrastructure with the
                    care of an arranger: every part audible, nothing wasted.
                  </p>
                  <Cluster>
                    <Button
                      size="lg"
                      onClick={() =>
                        document.getElementById('contact')?.scrollIntoView({ block: 'start' })
                      }
                    >
                      Get in touch
                    </Button>
                    <Button
                      size="lg"
                      variant="secondary"
                      onClick={() =>
                        document.getElementById('work')?.scrollIntoView({ block: 'start' })
                      }
                    >
                      Selected work
                    </Button>
                  </Cluster>
                </Stack>
              </GridItem>
            </Grid>
          </section>

          <Divider variant="double" />

          <section id="work" aria-labelledby="work-h">
            <Grid>
              <GridItem md={4}>
                <Stack gap="tight">
                  <p className="om-overline">01 — Selected work</p>
                  <h2 id="work-h">Projects</h2>
                  <div role="group" aria-label="Filter projects by kind" className="om-cluster">
                    {kinds.map((k) => (
                      <Button
                        key={k}
                        size="sm"
                        variant={kind === k ? 'primary' : 'secondary'}
                        aria-pressed={kind === k}
                        onClick={() => setKind(k)}
                      >
                        {k}
                      </Button>
                    ))}
                  </div>
                  <p className="om-caption" role="status">
                    {shown.length} of {work.length} shown
                  </p>
                </Stack>
              </GridItem>
              <GridItem md={8}>
                <EditorialList aria-label="Projects">
                  {shown.map((w) => (
                    <EditorialListItem
                      key={w.id}
                      meta={`${w.kind} · ${w.year}`}
                      title={
                        w.id === 'nyc' ? (
                          <a href="https://www.nyc-affordability.com/">
                            {w.title}
                            <ArrowUpRight
                              size={20}
                              aria-hidden="true"
                              style={{
                                display: 'inline-block',
                                marginInlineStart: 'var(--om-space-2)',
                                verticalAlign: 'text-bottom',
                              }}
                            />
                          </a>
                        ) : w.id === 'ds' ? (
                          <a href="/">{w.title}</a>
                        ) : (
                          w.title
                        )
                      }
                      summary={w.blurb}
                    />
                  ))}
                </EditorialList>
              </GridItem>
            </Grid>
          </section>

          <Divider />

          <section id="writing" aria-labelledby="writing-h">
            <Grid>
              <GridItem md={4}>
                <Stack gap="tight">
                  <p
                    className="om-overline"
                    style={{ color: 'var(--om-color-brand-expression-text)' }}
                  >
                    02 — Writing
                  </p>
                  <h2 id="writing-h">Essays</h2>
                  <Switch
                    label="Comfortable reading"
                    checked={comfortable}
                    onCheckedChange={setComfortable}
                  />
                  <p className="om-caption">Raises line height and spacing for easier reading.</p>
                </Stack>
              </GridItem>
              <GridItem md={8}>
                <Stack>
                  <Feature aria-labelledby="featured-essay">
                    <p className="om-overline">Featured essay · sample content</p>
                    <h3 id="featured-essay" className="om-h2">
                      {writing[0]!.title}
                    </h3>
                    <p>
                      <time dateTime={writing[0]!.date}>
                        {fmt.format(new Date(writing[0]!.date))}
                      </time>{' '}
                      · {writing[0]!.mins} min read · Sample
                    </p>
                  </Feature>
                  <EditorialList aria-label="More essays">
                    {writing.slice(1).map((w) => (
                      <EditorialListItem
                        key={w.title}
                        meta={<time dateTime={w.date}>{fmt.format(new Date(w.date))}</time>}
                        title={w.title}
                        aside={
                          <>
                            {w.mins} min read · <Badge tone="neutral">Sample</Badge>
                          </>
                        }
                      />
                    ))}
                  </EditorialList>
                </Stack>
              </GridItem>
            </Grid>
          </section>

          <Divider variant="double" />

          <section
            id="contact"
            aria-labelledby="contact-h"
            style={{ paddingBlockEnd: 'var(--om-space-16)' }}
          >
            <Grid>
              <GridItem md={4}>
                <Stack gap="tight">
                  <p className="om-overline">03 — Contact</p>
                  <h2 id="contact-h">Say hello</h2>
                  <p>
                    This form validates in your browser and sends nothing. It demonstrates field
                    wiring and error messaging.
                  </p>
                </Stack>
              </GridItem>
              <GridItem md={8}>
                {sent ? (
                  <Alert tone="success" title="Thanks — that would have been sent">
                    Nothing left your browser: this is a demonstration.
                    <div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSent(false);
                          setForm({ name: '', email: '', message: '' });
                        }}
                      >
                        Write another
                      </Button>
                    </div>
                  </Alert>
                ) : (
                  <form onSubmit={submit} noValidate>
                    <Stack>
                      {Object.keys(errors).length > 0 && (
                        <Alert
                          tone="danger"
                          title={`${Object.keys(errors).length} problem${Object.keys(errors).length > 1 ? 's' : ''} to fix`}
                        >
                          Check the highlighted fields below.
                        </Alert>
                      )}
                      <FormField label="Name" required error={errors.name}>
                        <Input
                          autoComplete="name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                      </FormField>
                      <FormField
                        label="Email"
                        required
                        error={errors.email}
                        hint="Used only to reply."
                      >
                        <Input
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                      </FormField>
                      <FormField label="Message" required error={errors.message}>
                        <Textarea
                          rows={5}
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                        />
                      </FormField>
                      <div>
                        <Button type="submit">Send message</Button>
                      </div>
                    </Stack>
                  </form>
                )}
              </GridItem>
            </Grid>
          </section>
        </Stack>
      </Container>
    </div>
  );
}
