## What and why

## Checklist

- [ ] `pnpm validate && pnpm lint && pnpm build && pnpm typecheck && pnpm test` pass
- [ ] Tokens only: no hard-coded colours, spacing, radii, type sizes or z-indexes
- [ ] New colour pairing added to `tokens/contrast-pairs.json`
- [ ] Keyboard, focus, names, target size and reduced motion considered; manual checks updated if behaviour changed
- [ ] `pnpm changeset` added for publishable changes
- [ ] Visual baselines updated deliberately (if the UI changed on purpose)
