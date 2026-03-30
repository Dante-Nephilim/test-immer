This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Immer Test Setup

This project now includes an Immer validation route to test a user-specific patch workflow.

### What was added

- `immer` package is installed.
- A deeply nested JSON fixture with all JSON value types (string, number, boolean, null, object, array) is in `app/lib/immer/test-data.json`.
- Patch utility functions are in `app/lib/immer/patch-engine.ts`.
- A mock per-user patch persistence layer is in `app/lib/immer/mock-patch-store.ts`.
- Interactive validation UI is at `/immer-demo` (`app/immer-demo/page.tsx`).

### Important note about TypeScript types

Immer ships its own TypeScript types. You do not need a separate `@types/immer` package.

### How to verify the workflow

1. Start the app with `npm run dev`.
2. Open `http://localhost:3000/immer-demo`.
3. Select a user and run scenario actions.
4. Confirm only patch records are stored in the mock DB snapshot.
5. Confirm rebuilt state (baseline + patches) matches current working state for that user.

This mirrors the intended production approach: keep a baseline JSON in the repo and persist only per-user deltas.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
