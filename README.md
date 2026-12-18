# soliscode-website

The SolisCode homepage, served at https://soliscode.com.

Built with [Astro](https://astro.build) and the shared
[SolisCode web kit](https://github.com/soliscode/soliscode-webkit), deployed to
Cloudflare Workers as static assets.

## Requirements

- Node 22 or later
- A Cloudflare login for deploying (`npx wrangler login`, once per machine)

## Commands

| Command          | What it does                                              |
| ---------------- | --------------------------------------------------------- |
| `npm install`    | Install dependencies                                      |
| `npm run dev`    | Local dev server at http://localhost:4321                 |
| `npm run build`  | Build the site into `dist/`                               |
| `npm run preview`| Serve the built site locally                              |
| `npm run deploy` | Build, then upload to Cloudflare and serve on soliscode.com |

## Layout

- `src/pages/index.astro` — the homepage
- `src/pages/404.astro` — the not-found page
- `src/data/projects.ts` — the project cards; add an entry to list a new project
- `src/components/` — site header, footer and hero picture
- `wrangler.jsonc` — Cloudflare settings: the Worker owns the soliscode.com custom domain

## How project sites fit in

Each project builds its own site in its own repository and deploys it to a path of
soliscode.com (for example `/sunbeam`) with a Worker route. Routes take precedence
over this site's custom domain, so this repository never needs to change when a
project site is added, apart from its card in `src/data/projects.ts`.

## Updating the web kit

The kit is pinned to a tag. To move to a new version:

```sh
npm install github:soliscode/soliscode-webkit#vX.Y.Z
```
