# rdowner.com

Source for [www.rdowner.com](https://www.rdowner.com), Richard Downer's personal site.

- [Next.js 15](https://nextjs.org/) (App Router) with React 19
- [Prismic](https://prismic.io/) for content, with [Slice Machine](https://prismic.io/docs/slice-machine) for slices
- [Tailwind CSS](https://tailwindcss.com/) and the typography plugin
- [GSAP](https://gsap.com/) for animation (honours `prefers-reduced-motion`)
- [React Three Fiber](https://r3f.docs.pmnd.rs/) and drei for the 3D hero shapes

## Getting started

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Content is read from the public Prismic repository named in `slicemachine.config.json` (`rdcv`), so no secrets are needed to run, lint or build the site locally.

## Scripts

| Command                  | What it does                                              |
| ------------------------ | --------------------------------------------------------- |
| `npm run dev`            | Start the dev server                                      |
| `npm run build`          | Production build                                          |
| `npm start`              | Serve the production build                                |
| `npm run lint`           | ESLint (warnings fail)                                    |
| `npx tsc --noEmit`       | Type check                                                |
| `npm run slicemachine`   | Start Slice Machine to edit slices and custom types       |

The Slice Simulator at `/slice-simulator` is only available in development; it returns 404 in production.

## Project layout

- `src/app` - routes: `/`, `/[uid]` (pages), `/blog/[uid]`, `/projects/[uid]`, `robots.txt`, `sitemap.xml` and the `/api` routes (Prismic preview and revalidate webhook)
- `src/slices` - Slice Machine slices (Hero, Biography, ContentIndex, ...)
- `src/components` - shared components (NavBar, Header, Footer, ...)
- `src/lib/metadata.ts` - shared SEO metadata (title, Open Graph, Twitter) built from Prismic fields
- `src/prismicio.ts` - Prismic client and route resolver. Keep the routes in step with `src/app`
- `customtypes` - Prismic custom type definitions

## SEO

`metadataBase` is `https://www.rdowner.com`. Each page takes its title, description and social image from its Prismic SEO fields, then the **Settings** document (`meta_title`, `meta_description`, `og_image`), then a built-in default. `robots.txt` and `sitemap.xml` are generated from Prismic, so new pages, blog posts and projects appear automatically.

## Environment

Set `REVALIDATE_SECRET` in Vercel (Production and Preview) and use the same value as the secret on the Prismic webhook that POSTs to `/api/revalidate`. The route also accepts an `x-revalidate-secret` header, which is useful for manual testing. Do not commit the real secret. See `.env.example`.

## Deployment

Pushing to `master` deploys to Vercel. Pull requests get a Vercel preview deployment.
