# Yoon's Programming Study

A Korean-language technical blog built with Astro and the [Fuwari](https://github.com/saicaca/fuwari) theme.

## Run locally with Docker

Start the development server:

```sh
docker compose up --build
```

Open [http://localhost:4321](http://localhost:4321). Stop the server with `Ctrl+C`.

Run the Astro check and production build in Docker:

```sh
docker compose run --rm site sh -c "pnpm install --frozen-lockfile && pnpm check && pnpm build"
```

The generated site is written to `dist/`.

## Content

Blog posts are stored in `src/content/posts/` as Markdown files. Editable Draw.io diagram sources are kept in `docs/source-diagrams/`.

Site title, language, theme colors, banner, profile, and navigation are configured in `src/config.ts`.
