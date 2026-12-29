import { useEffect, useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Cluster,
  Container,
  Dialog,
  DialogClose,
  FormField,
  Grid,
  Input,
  Metric,
  Stack,
  Switch,
  Table,
  Tabs,
  Textarea,
} from '@lafronzt/react';
import { LineChart, Sparkline } from './charts';

/** Deterministic PRNG so the demo (and tests) are reproducible. */
const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const walk = (seed: number, n: number, start: number, vol: number, floor = 0) => {
  const r = rng(seed);
  const out = [start];
  for (let i = 1; i < n; i++) out.push(Math.max(floor, out[i - 1]! + (r() - 0.5) * vol));
  return out;
};

type Status = 'healthy' | 'degraded' | 'down';
interface Service {
  name: string;
  region: string;
  status: Status;
  rps: number;
  p95: number;
  err: number;
}
const base: Service[] = [
  { name: 'gateway', region: 'us-east', status: 'healthy', rps: 12480, p95: 182, err: 0.07 },
  { name: 'ledger', region: 'eu-west', status: 'degraded', rps: 3204, p95: 611, err: 1.9 },
  { name: 'notifier', region: 'us-east', status: 'down', rps: 0, p95: 0, err: 100 },
  { name: 'search', region: 'ap-south', status: 'healthy', rps: 8120, p95: 96, err: 0.02 },
  { name: 'billing', region: 'eu-west', status: 'healthy', rps: 940, p95: 240, err: 0.11 },
  { name: 'identity', region: 'us-east', status: 'healthy', rps: 5210, p95: 74, err: 0.01 },
];
const tone = { healthy: 'success', degraded: 'warning', down: 'danger' } as const;
const ranges = {
  '1h': { n: 30, step: 2, unit: 'min' },
  '6h': { n: 36, step: 10, unit: 'min' },
  '24h': { n: 48, step: 30, unit: 'min' },
} as const;
type RangeKey = keyof typeof ranges;
type SortKey = 'name' | 'region' | 'status' | 'rps' | 'p95';

export default function InfraApp() {
  const [range, setRange] = useState<RangeKey>('1h');
  const [tick, setTick] = useState(0);
  const [live, setLive] = useState(false); // opt-in: auto-updating content must be pausable (WCAG 2.2.2)
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: 'ascending' | 'descending' }>({
    key: 'name',
    dir: 'ascending',
  });
  const [ack, setAck] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setTick((x) => x + 1), 2000);
    return () => clearInterval(t);
  }, [live]);

  const cfg = ranges[range];
  const series = useMemo(
    () => [
      { name: 'us-east', values: walk(11 + tick, cfg.n, 180, 30, 60), color: 1 },
      { name: 'eu-west', values: walk(22 + tick, cfg.n, 300, 90, 80), color: 2, dash: '6 4' },
      { name: 'ap-south', values: walk(33 + tick, cfg.n, 110, 20, 40), color: 3, dash: '2 3' },
    ],
    [cfg.n, tick],
  );
  const xLabels = useMemo(
    () => Array.from({ length: cfg.n }, (_, i) => `-${(cfg.n - 1 - i) * cfg.step}${cfg.unit[0]}`),
    [cfg],
  );

  const rows = useMemo(() => {
    const filtered = base.filter(
      (s) =>
        (filter === 'all' || s.status === filter) &&
        (s.name + s.region).includes(q.trim().toLowerCase()),
    );
    const dir = sort.dir === 'ascending' ? 1 : -1;
    return [...filtered].sort(
      (a, b) => (a[sort.key] < b[sort.key] ? -1 : a[sort.key] > b[sort.key] ? 1 : 0) * dir,
    );
  }, [filter, q, sort]);
  const th = (key: SortKey, label: string, num = false) => (
    <th
      scope="col"
      aria-sort={sort.key === key ? sort.dir : 'none'}
      className={num ? 'om-num' : undefined}
    >
      <button
        type="button"
        className="om-button om-button--ghost om-button--sm"
        style={{ textTransform: 'inherit', letterSpacing: 'inherit', padding: 0, minInlineSize: 0 }}
        onClick={() =>
          setSort((s) => ({
            key,
            dir: s.key === key && s.dir === 'ascending' ? 'descending' : 'ascending',
          }))
        }
      >
        {label}
      </button>
    </th>
  );
  const counts = {
    healthy: base.filter((s) => s.status === 'healthy').length,
    degraded: base.filter((s) => s.status === 'degraded').length,
    down: base.filter((s) => s.status === 'down').length,
  };
  const latest = (s: { values: number[] }) => s.values.at(-1)!;
  const spark = walk(5 + tick, 24, 70, 12, 10);

  return (
    <Container size="wide">
      <Stack>
        <header className="om-cluster om-cluster--between">
          <div className="om-stack om-stack--tight">
            <p className="om-overline">
              <Activity size={14} aria-hidden="true" style={{ verticalAlign: 'text-bottom' }} />{' '}
              Production · simulated data
            </p>
            <h1 className="om-h2">Service health</h1>
          </div>
          <Cluster>
            <Switch label="Auto-refresh (2s)" checked={live} onCheckedChange={setLive} />
            <Button size="sm" variant="secondary" onClick={() => setTick((x) => x + 1)}>
              Refresh now
            </Button>
          </Cluster>
        </header>

        {!ack ? (
          <Alert tone="danger" title="notifier is down in us-east">
            0 requests handled in the last 12 minutes. 3 dependants are retrying.
            <div>
              <Dialog
                trigger={
                  <Button size="sm" variant="danger">
                    Acknowledge incident
                  </Button>
                }
                title="Acknowledge incident"
                description="Add a note for the on-call timeline. This is a demonstration; nothing is stored."
                actions={
                  <>
                    <DialogClose asChild>
                      <Button variant="ghost">Cancel</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button onClick={() => setAck(note.trim() || 'No note')}>Acknowledge</Button>
                    </DialogClose>
                  </>
                }
              >
                <FormField label="Note">
                  {(p) => (
                    <Textarea
                      {...p}
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  )}
                </FormField>
              </Dialog>
            </div>
          </Alert>
        ) : (
          <Alert tone="info" title="Incident acknowledged">
            Note: “{ack}”. notifier remains down.
          </Alert>
        )}

        <Grid columns="auto" aria-label="Key metrics" role="group">
          <div>
            <Metric
              label="p95 latency"
              value={Math.round(latest(series[0]!))}
              unit="ms"
              delta="4.1% faster than the previous hour"
              trend="up"
            />
            <Sparkline values={series[0]!.values} label="p95 latency trend, us-east" color={1} />
          </div>
          <div>
            <Metric
              label="Error rate"
              value="0.07"
              unit="%"
              delta="2 bp worse than yesterday"
              trend="down"
            />
            <Sparkline values={walk(8, 24, 5, 2, 0)} label="Error rate trend" color={4} />
          </div>
          <div>
            <Metric
              label="Requests"
              value={(30000 + Math.round(latest({ values: spark }) * 10)).toLocaleString('en-US')}
              unit="/s"
              delta="steady"
            />
            <Sparkline values={spark} label="Request rate trend" color={3} />
          </div>
          <div>
            <Metric
              label="Services"
              value={`${counts.healthy}/${base.length}`}
              unit="healthy"
              delta={`${counts.degraded} degraded, ${counts.down} down`}
              trend="down"
            />
          </div>
        </Grid>

        <section className="om-stack" aria-labelledby="lat-h">
          <div className="om-cluster om-cluster--between">
            <h2 id="lat-h" className="om-h4">
              p95 latency by region
            </h2>
            <Switch label="Show data table" checked={showTable} onCheckedChange={setShowTable} />
          </div>
          <Tabs
            label="Time range"
            value={range}
            onValueChange={(v) => setRange(v as RangeKey)}
            items={(Object.keys(ranges) as RangeKey[]).map((r) => ({
              value: r,
              label: `Last ${r}`,
              content: null,
            }))}
          />
          <LineChart
            title="p95 latency by region"
            unit="ms"
            xLabels={xLabels}
            series={series}
            description={`Three series over the last ${range}. Latest values: ${series.map((s) => `${s.name} ${Math.round(latest(s))} milliseconds`).join('; ')}.`}
          />
          {showTable && (
            <Table
              caption={`p95 latency (ms) by region, last ${range}, most recent 6 points`}
              compact
            >
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  {series.map((s) => (
                    <th key={s.name} scope="col" className="om-num">
                      {s.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {xLabels.slice(-6).map((l, i) => (
                  <tr key={l}>
                    <th scope="row">{l}</th>
                    {series.map((s) => (
                      <td key={s.name} className="om-num">
                        {Math.round(s.values.slice(-6)[i]!)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </section>

        <section className="om-stack" aria-labelledby="svc-h">
          <h2 id="svc-h" className="om-h4">
            Services
          </h2>
          <Cluster>
            <FormField label="Search">
              {(p) => (
                <Input
                  {...p}
                  type="search"
                  placeholder="name or region"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              )}
            </FormField>
            <div className="om-field">
              <label className="om-field__label" htmlFor="status-filter">
                Status
              </label>
              <div className="om-select-wrap">
                <select
                  id="status-filter"
                  className="om-select"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as 'all')}
                >
                  <option value="all">All</option>
                  <option value="healthy">Healthy</option>
                  <option value="degraded">Degraded</option>
                  <option value="down">Down</option>
                </select>
              </div>
            </div>
          </Cluster>
          <p className="om-caption" role="status">
            {rows.length} of {base.length} services
          </p>
          <Table caption="Service status" hover compact>
            <thead>
              <tr>
                {th('name', 'Service')}
                {th('region', 'Region')}
                {th('status', 'Status')}
                {th('p95', 'p95 (ms)', true)}
                {th('rps', 'Requests/s', true)}
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.name}>
                  <th scope="row" className="om-code">
                    {s.name}
                  </th>
                  <td className="om-code">{s.region}</td>
                  <td>
                    <Badge tone={tone[s.status]}>{s.status}</Badge>
                  </td>
                  <td className="om-num">{s.status === 'down' ? '—' : s.p95}</td>
                  <td className="om-num">{s.rps.toLocaleString('en-US')}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5}>No services match these filters.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </section>
      </Stack>
    </Container>
  );
}
