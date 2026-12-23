# GitHub Dashboard: frontend

A dashboard for browsing your GitHub repositories, commits, pull requests and issues in one place.
It works with the [backend](https://github.com/Shahidkhan997/github-Dashboard-backend).

**Built with:** Angular 19, TypeScript, AG Grid, Angular Material, Tailwind CSS, RxJS

## Features

- Sign in with GitHub, or try a demo with made-up data
- Tables that page, sort, filter and search on the server, so large data sets stay fast
- A page for each repository with its commits, pull requests and issues
- Sync on demand, with a clear list of anything that could not be loaded
- Disconnect and delete all synced data

## Run it

1. Start the backend. Its README explains how; demo mode needs no GitHub setup.
2. Then, with Node.js 20 or later:

```bash
npm install
npm start
```

Open http://localhost:4200 and choose **Try the demo**.

The development server forwards `/api` to `http://localhost:3000` (see `proxy.conf.json`). In
production, serve the app and the API from the same address.

## Test it

```bash
npm run test:ci
```

This needs Chrome.

## How it works

| Folder in `src/app` | What it does |
| --- | --- |
| `Pages` | Sign-in, overview, data explorer, repository and profile pages |
| `Components/data-grid` | One table component, used for every kind of data |
| `shared/services` | Requests to the backend, and who is signed in |
| `shared/guards`, `shared/interceptors` | Protect pages, and handle a session that ends |

- **Tables:** AG Grid asks for a block of rows. `data-source.ts` turns its row range, sort and filters
  into an API request. The columns come from the backend, so a new table needs no new frontend code.
- **Sign-in:** the session is an `HttpOnly` cookie that JavaScript cannot read. The app asks the
  backend who is signed in, and the guards wait for that answer.
- **State:** components use Angular signals. Pages are loaded only when they are opened.
