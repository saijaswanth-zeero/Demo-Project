# QA Desk

A frontend-only support desk demo built with React, Vite, TypeScript, CSS and Lucide. Create, inspect, edit and delete tickets, update status through Edit, combine title search with status and priority filters, or restore demo records after confirmation. Dashboard counts cover the full collection. Recent tickets shows every record newest first.

## Local development

Use Node.js 24 LTS and npm. From the repository root run the following commands.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Stop the server with Ctrl+C. Before publishing, run the following checks.

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

The preview server serves the production files from `dist/`. It does not publish them.

## Architecture and data

- `src/main.tsx` loads data and mounts React. `src/App.tsx` owns navigation, summary, filters and the ticket table.
- `src/Dialog.tsx` implements forms, detail views and destructive action confirmations. `src/style.css` adapts the table and navigation for narrow screens.
- `src/storage.ts` defines ticket types, initial samples and localStorage operations. Only an absent key triggers seeding, so an empty list survives refresh.

Records are private to a browser profile and origin. There is no shared database, login, backup or synchronization. Clearing site data removes changes. Private browsing may discard data. Concurrent tabs can overwrite each other's changes. Use synthetic information only.

## Netlify production setup

1. [Sign in or create a Netlify account](https://app.netlify.com/). Select the team, choose **Add new project → Deploy manually** and drop the built `dist` folder once to provision the site. This makes the initial files public. Name the project Demo-Project or choose an available name. If you already have a suitable project, use it. Leave Git integration disconnected so only GitHub Actions automates releases.
2. In **Project configuration → General → Project information**, copy **Project ID**. This is the Netlify Site ID.
3. Open [Netlify personal access tokens](https://app.netlify.com/user/applications#personal-access-tokens) under user settings, create a token for deployment with an appropriate expiry and copy it directly to GitHub. Use an account with access to this project. Rotate before expiry.
4. In [Demo-Project settings](https://github.com/saijaswanth-zeero/Demo-Project/settings/secrets/actions), choose **Secrets and variables → Actions → Secrets → New repository secret** twice. Store the token as `NETLIFY_AUTH_TOKEN` and the project ID as `NETLIFY_SITE_ID`. Never commit these values or put them in Vite variables.
5. Once the files are committed and pushed to main, the push starts deployment. For a manual run open [Actions](https://github.com/saijaswanth-zeero/Demo-Project/actions), choose **Deploy QA Desk to Netlify → Run workflow → main → Run workflow**.
6. Check the production job summary for the verified URL. In Netlify **Deploys**, confirm the matching production deploy is published. Open the production domain, check the dashboard and refresh. Copy the production URL for Demo-Automation.

The workflow serializes releases and uses read-only GitHub permissions. It installs locked dependencies, lints, typechecks, builds and checks assets. Only the publish step receives secrets. The pinned CLI uploads the existing output without rebuilding. The job checks the site ID and retries the live request. A verification failure after publication does not roll back the release. Root `netlify.toml` defines the build, publish directory and SPA fallback.

## Independent automation

[Demo-Automation](https://github.com/saijaswanth-zeero/Demo-Automation) consumes the public production URL via its own LIVE_BASE_URL variable. Keep data-testid values stable. Scope repeated action buttons to the matching ticket-row. The ticket-status select lives in the create/edit dialog. This repository runs no browser pipeline.
