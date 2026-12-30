import { useId, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Container,
  Divider,
  FormField,
  Grid,
  GridItem,
  Input,
  Metric,
  Stack,
  Switch,
  Table,
} from '@lafronzt/react';
import { StackedBar } from './charts';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const pct = (n: number) => `${n.toFixed(1)}%`;

/** Parses a user-typed whole number. Returns null for blank, NaN for invalid. */
const parse = (s: string) =>
  s.trim() === ''
    ? null
    : /^(?:\d{1,9}|\d{1,3}(?:,\d{3}){1,2})$/.test(s.trim())
      ? Number(s.replace(/,/g, ''))
      : NaN;

export default function AffordabilityApp() {
  const uid = useId();
  const [v, setV] = useState({
    income: '85000',
    rent: '2400',
    childcare: '0',
    essentials: '1200',
    size: '2',
  });
  const [rentChange, setRentChange] = useState('0');
  const [comfortable, setComfortable] = useState(false);

  const n = useMemo(
    () => ({
      income: parse(v.income),
      rent: parse(v.rent),
      childcare: parse(v.childcare),
      essentials: parse(v.essentials),
      size: parse(v.size),
    }),
    [v],
  );
  const errors = useMemo(() => {
    const e: Partial<Record<keyof typeof v, string>> = {};
    (['income', 'rent', 'childcare', 'essentials'] as const).forEach((k) => {
      if (Number.isNaN(n[k])) e[k] = 'Enter a whole number of dollars, like 2400.';
    });
    if (n.income === null) e.income = 'Enter your household income before taxes.';
    else if (n.income === 0) e.income = 'Income must be greater than zero.';
    if (n.rent === null) e.rent = 'Enter your monthly rent, or 0 if you do not pay rent.';
    if (n.size === null || Number.isNaN(n.size) || (n.size ?? 0) < 1 || (n.size ?? 0) > 12)
      e.size = 'Enter a household size from 1 to 12.';
    return e;
  }, [n]);
  const valid = Object.keys(errors).length === 0;

  const model = (rentMultiplier: number) => {
    const income = n.income as number;
    const rent = (n.rent as number) * rentMultiplier;
    const childcare = (n.childcare ?? 0) as number;
    const essentials = (n.essentials ?? 0) as number;
    const monthly = income / 12;
    const share = ((rent * 12) / income) * 100;
    const remaining = monthly - rent - childcare - essentials;
    const band = share <= 30 ? 'within' : share <= 50 ? 'burdened' : 'severe';
    return { monthly, rent, childcare, essentials, share, remaining, band } as const;
  };
  const m = valid ? model(1) : null;
  const delta = Number(rentChange);
  const what = valid ? model(1 + delta / 100) : null;
  const bandText = {
    within: 'within the common 30% guideline',
    burdened: 'above the 30% guideline ("rent-burdened")',
    severe: 'above 50% ("severely rent-burdened")',
  } as const;
  const bandTone = { within: 'success', burdened: 'warning', severe: 'danger' } as const;

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV((p) => ({ ...p, [k]: e.target.value }));
  const field = (k: keyof typeof v, label: string, hint: string, addon = '$') => (
    <FormField label={label} hint={hint} error={errors[k]}>
      {(p) => (
        <div className="om-input-group">
          {addon && (
            <span className="om-input-group__addon" aria-hidden="true">
              {addon}
            </span>
          )}
          <Input
            {...p}
            mono
            inputMode="numeric"
            value={v[k]}
            onChange={set(k)}
            autoComplete="off"
          />
        </div>
      )}
    </FormField>
  );

  return (
    <div data-reading={comfortable ? 'comfortable' : undefined}>
      <Container size="wide">
        <Stack gap="loose">
          <header className="om-stack">
            <p className="om-overline">Illustrative tool · not program eligibility</p>
            <h1>Household affordability check</h1>
            <p className="om-body-lg" style={{ maxInlineSize: 'var(--om-layout-measure-prose)' }}>
              See how your rent and other fixed costs compare with your income, using a widely used
              rule of thumb. Results update as you type.
            </p>
            <Switch
              label="Comfortable reading"
              checked={comfortable}
              onCheckedChange={setComfortable}
            />
          </header>

          <Alert tone="info" title="How this estimate works">
            The estimate uses your entries and the 30% and 50% rent-to-income guidelines. It uses
            gross income and excludes taxes, benefits, and program eligibility rules.
          </Alert>

          <Grid>
            <GridItem md={5}>
              <form
                className="om-stack"
                onSubmit={(e) => e.preventDefault()}
                aria-labelledby={`${uid}-f`}
                noValidate
              >
                <h2 id={`${uid}-f`} className="om-h4">
                  Your household
                </h2>
                {field('size', 'Household size', 'People who share these costs (1–12).', '')}
                {field(
                  'income',
                  'Annual household income, before taxes',
                  'All earners combined, whole dollars.',
                )}
                {field('rent', 'Monthly rent', 'Rent you pay each month. Enter 0 if none.')}
                {field('childcare', 'Monthly childcare', 'Enter 0 if none.')}
                {field(
                  'essentials',
                  'Other monthly essentials',
                  'Groceries, utilities, transit, insurance, medical.',
                )}
              </form>
            </GridItem>

            <GridItem md={7}>
              <section className="om-stack" aria-labelledby={`${uid}-r`}>
                <h2 id={`${uid}-r`} className="om-h4">
                  Your results
                </h2>
                <p className="om-visually-hidden" role="status">
                  {m
                    ? `Rent is ${pct(m.share)} of gross income.`
                    : 'Complete the highlighted fields to see results.'}
                </p>
                {!m ? (
                  <Alert tone="warning" role="group" title="Complete the form to see results">
                    Review the highlighted fields in the household form.
                  </Alert>
                ) : (
                  <>
                    <p className="om-body-lg">
                      Rent is <strong className="om-tabular">{pct(m.share)}</strong> of income —{' '}
                      <Badge tone={bandTone[m.band]}>
                        {m.band === 'within'
                          ? 'Within guideline'
                          : m.band === 'burdened'
                            ? 'Above 30%'
                            : 'Above 50%'}
                      </Badge>{' '}
                      {bandText[m.band]}.
                    </p>
                    <Grid columns="auto">
                      <Metric
                        label="Monthly income"
                        value={usd.format(m.monthly)}
                        delta="before taxes"
                      />
                      <Metric
                        label="Left after listed costs"
                        value={usd.format(m.remaining)}
                        delta={
                          m.remaining < 0
                            ? 'costs exceed income'
                            : `${usd.format(m.remaining / (n.size as number))} per person`
                        }
                        trend={m.remaining < 0 ? 'down' : 'flat'}
                      />
                    </Grid>
                    <StackedBar
                      title="Monthly budget breakdown"
                      total={Math.max(m.monthly, m.rent + m.childcare + m.essentials)}
                      format={(x) => usd.format(x)}
                      description={`Of ${usd.format(m.monthly)} monthly income: rent ${usd.format(m.rent)}, childcare ${usd.format(m.childcare)}, other essentials ${usd.format(m.essentials)}, remaining ${usd.format(Math.max(m.remaining, 0))}.`}
                      segments={[
                        { name: 'Rent', value: m.rent, color: 1 },
                        { name: 'Childcare', value: m.childcare, color: 2 },
                        { name: 'Essentials', value: m.essentials, color: 4 },
                        { name: 'Remaining', value: Math.max(m.remaining, 0), color: 3 },
                      ]}
                    />
                    <Table caption="Monthly budget (table equivalent of the chart)" compact>
                      <thead>
                        <tr>
                          <th scope="col">Item</th>
                          <th scope="col" className="om-num">
                            Per month
                          </th>
                          <th scope="col" className="om-num">
                            Share of income
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['Rent', m.rent],
                          ['Childcare', m.childcare],
                          ['Other essentials', m.essentials],
                          ['Remaining', m.remaining],
                        ].map(([k, x]) => (
                          <tr key={k as string}>
                            <th scope="row">{k}</th>
                            <td className="om-num">{usd.format(x as number)}</td>
                            <td className="om-num">{pct(((x as number) / m.monthly) * 100)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </>
                )}
              </section>
            </GridItem>
          </Grid>

          <Divider variant="double" />

          <section className="om-stack" aria-labelledby={`${uid}-w`}>
            <h2 id={`${uid}-w`} className="om-h4">
              What if rent changed?
            </h2>
            <div className="om-field" style={{ maxInlineSize: 'var(--om-layout-measure-prose)' }}>
              <label className="om-field__label" htmlFor={`${uid}-rc`}>
                Rent change:{' '}
                <strong className="om-tabular">
                  {delta > 0 ? '+' : ''}
                  {delta}%
                </strong>
              </label>
              <input
                id={`${uid}-rc`}
                type="range"
                min={-20}
                max={30}
                step={5}
                value={rentChange}
                onChange={(e) => setRentChange(e.target.value)}
                style={{
                  accentColor: 'var(--om-color-action-primary-bg)',
                  minBlockSize: 'var(--om-size-target-comfortable)',
                }}
                aria-valuetext={`${delta} percent`}
              />
            </div>
            {what && m && (
              <p className="om-body-lg" role="status">
                At {usd.format(what.rent)} a month, rent would be{' '}
                <strong className="om-tabular">{pct(what.share)}</strong> of income (
                {usd.format(what.remaining - m.remaining)}{' '}
                {what.remaining - m.remaining >= 0 ? 'more' : 'less'} left each month than today).
              </p>
            )}
          </section>

          <section className="om-stack" aria-labelledby={`${uid}-m`}>
            <h2 id={`${uid}-m`} className="om-h4">
              Method and limits
            </h2>
            <ul
              className="om-stack om-stack--tight"
              style={{
                paddingInlineStart: 'var(--om-space-6)',
                maxInlineSize: 'var(--om-layout-measure-prose)',
              }}
            >
              <li>
                Monthly income = annual income ÷ 12. Rent share = (monthly rent × 12) ÷ annual
                income.
              </li>
              <li>
                The 30% and 50% bands are common rules of thumb used by housing researchers and
                agencies; they are not eligibility rules.
              </li>
              <li>
                No taxes, benefits, subsidies, or regional programs are modelled. Inputs never leave
                your browser.
              </li>
              <li>
                Last reviewed: December 2026. Sample tool for the Orchestral Modernism design
                system.
              </li>
            </ul>
          </section>
        </Stack>
      </Container>
    </div>
  );
}
