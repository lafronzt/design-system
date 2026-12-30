## Design system: Orchestral Modernism (Engineering theme)

This project uses **Orchestral Modernism** (`@lafronzt/*`) for all UI. Applies to: CloudyByte, GracefulInfra, dashboards, developer tools, technical docs. Expression level: **low**.

- Install the `orchestral-modernism` agent skill (`node scripts/install-skill.mjs install --scope project --project-dir /path/to/this-project` from the design-system repo) and follow it.
- Set `<html data-theme="engineering">`; mode via `data-mode="light|dark|system"` (default light; `system` follows the OS). Use `themeInitScript()` from `@lafronzt/themes` to prevent flashes.
- Import `@lafronzt/core/fonts.css` and `@lafronzt/core/orchestral.css`; use `@lafronzt/react` components or the `.om-*` classes.
- **Never hard-code** colours, spacing, radii, shadows, font sizes or z-index. Use `--om-*` tokens. Run `node .agents/skills/orchestral-modernism/scripts/audit.mjs src` (or the `.claude` path) before finishing.
- Reuse existing components before creating new ones. Missing something? Document an `om-deviation:` comment and propose it upstream.
- Accessibility is required: WCAG 2.2 AA as a design target, keyboard + screen-reader checks, reduced-motion and 200% zoom. Automated tests alone are not proof of conformance.
- Antique Brass is never small text on light surfaces.
- Brand reds: **La Fronz Red is the signature** (`--om-color-brand-signature-*`), **Oxblood is the expression** (`--om-color-brand-expression-*`). Both exist in every theme; never use one against the other or both in one chart.
