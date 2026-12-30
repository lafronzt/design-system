# @lafronzt/icons

A curated subset of [Lucide](https://lucide.dev) (ISC licence) as SVG strings, an `icon()` helper and an SVG sprite. Icons inherit `currentColor` and are decorative by default (`aria-hidden`); give icon-only controls an accessible name.

```ts
import { icon } from '@lafronzt/icons';
element.innerHTML = icon('check');
```

## Brand marks (opt-in)

```ts
import { brandIcon } from '@lafronzt/icons/brands';
element.innerHTML = brandIcon('github', { title: 'GitHub profile' });
```

Single-colour (`currentColor`) marks for LinkedIn, GitHub, Instagram, Goodreads, AWS, Docker, Git, Go, Java, Jenkins, JavaScript, Linux, Markdown, Node.js, PHP, Python, R, UPS, Angular and Kubernetes, extracted from [Font Awesome Free](https://fontawesome.com/license/free) Brands. **Licence:** the icons are CC BY 4.0, so attribution is required: keep `@lafronzt/icons/notices-brands.txt` with your credits. The marks are trademarks of their owners; use them only to identify those products or your own profiles. Decorative by default; give icon-only controls an accessible name.
