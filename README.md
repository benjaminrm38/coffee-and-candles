[COFFEE_AND_CANDLES_README.md](https://github.com/user-attachments/files/35569001/COFFEE_AND_CANDLES_README.md)

# 🕯️ COFFEE & CANDLES

<p align="center">
  <strong>A gothic-inspired reading journal</strong><br />
  <em>Where stories linger and every page leaves a trace.</em>
</p>

<p align="center">
  <img alt="Project status" src="https://img.shields.io/badge/status-in%20development-7b4054?style=for-the-badge" />
  <img alt="Frontend" src="https://img.shields.io/badge/frontend-React-20232a?style=for-the-badge&logo=react" />
  <img alt="Build tool" src="https://img.shields.io/badge/build-Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img alt="Database" src="https://img.shields.io/badge/backend-Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" />
</p>

<p align="center">
  <em>COFFEE & CANDLES is a personal reading space for collecting books, recording thoughts, preserving favourite quotes and sharing selected parts of your reading journey.</em>
</p>

---

## ✦ About the project

**COFFEE & CANDLES** is a digital reading journal and personal library designed for readers who want more than a simple book-tracking list. It brings together reading progress, personal notes, quotations, reviews and a public profile that lets each reader decide what to share.

The project combines a literary experience with a dark, gothic visual identity: charcoal backgrounds, burgundy accents, aged-gold details and elegant typography inspired by old libraries, candlelight and Victorian interiors.

Privacy is central to the experience: **entries are private by default** and can be made public individually.

## ✦ Features

### Personal library

- Organise books by reading status: **Want to read**, **Currently reading** and **Read**.
- Rate books from 1 to 5 stars.
- Track reading progress with current and total page counts.
- Record start and completion dates automatically when changing a book's status.
- Set an annual reading goal and follow your progress.

### Reading journal

- Create four kinds of entries for each book:
  - **Notes** — personal thoughts and reflections.
  - **Quotes** — memorable passages, optionally with a page number.
  - **Reviews** — your opinion and assessment of a book.
  - **Reading diary** — updates about your reading journey.
- Edit saved entries.
- Keep every entry private or publish it when you choose.

### Public profile

- Share a public reader profile at `/u/your_username`.
- Display public entries grouped by book.
- Keep private notes and reading activity out of the public profile.

### Book discovery and data

- Search for books and retrieve cover images through the [Open Library API](https://openlibrary.org/developers/api).
- No Open Library API key is required for the documented integration.

### Data and account controls

- Password recovery by email, and authentication errors explained in plain Spanish.
- Export your reading journal in **Markdown** or **JSON**.
- Delete your account and associated data through the account deletion flow.
- Use the local demo mode without configuring a remote database.

### Experience and accessibility

- Dark appearance can follow the operating system or be selected manually.
- Responsive layouts for desktop and mobile screens.
- Accessibility checks are included in the project's verification process.

## ✦ Screenshots

> Add or update the images in `docs/img/` to show the latest gothic edition of the interface.

|      Landing page      |     Personal library      |
| :--------------------: | :-----------------------: |
| `docs/img/landing.png` | `docs/img/biblioteca.png` |

|    Book view on mobile     |
| :------------------------: |
| `docs/img/libro-movil.png` |

## ✦ Tech stack

| Area                        | Technology / service                                 |
| --------------------------- | ---------------------------------------------------- |
| Frontend                    | React                                                |
| Development and build       | Vite                                                 |
| Database and authentication | Supabase (optional for local demo mode)              |
| Book search and covers      | Open Library API                                     |
| Automated tests             | Vitest and Testing Library                           |
| Database integration tests  | PostgreSQL with Row Level Security (RLS)             |
| Typography                  | Google Fonts: Cormorant Garamond, Cinzel and DM Sans |
| Deployment options          | Vercel, Netlify or Docker                            |

## ✦ Getting started

### Requirements

- Node.js and npm.
- Git (optional, if cloning the repository).

### 1. Clone the repository

```bash
git clone https://github.com/benjaminrm38/coffee-and-candles.git
cd coffee-and-candles
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed in your terminal.

### 4. Try the demo

1. Select **Start my journal** on the landing page.
2. Enter an email address in demo mode.
3. In the empty library, choose **Load sample books** (or the equivalent sample-books action).
4. Explore the library and create notes, quotes and reviews.

The demo stores data in the browser and does not require a Supabase project.

## ✦ Supabase configuration

To use a persistent database and authentication instead of local demo storage:

1. Create a project at [Supabase](https://supabase.com/).
2. Open the Supabase **SQL Editor**.
3. Run the SQL script in [`supabase/schema.sql`](supabase/schema.sql). It defines the database schema, security policies, public profile view and related database functions.
4. Copy `.env.example` to `.env.local`.
5. Set the following environment variables:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

6. Restart the development server.
7. Configure the authentication and redirect URLs in the Supabase dashboard for your local and deployed environments.

When the connection is configured correctly, the demo-mode notice should no longer appear.

> **Where to find the keys:** open the **Connect** dialog of your project for the URL, and **Settings → API Keys** for the _publishable_ key. Older projects that only show legacy keys can use the `anon` key in the same variable (or in `VITE_SUPABASE_ANON_KEY`).
>
> **Security note:** Never expose the Supabase _secret_ or `service_role` key in frontend code or commit it to the repository. The public _publishable_ (or legacy `anon`) key is intended for client use; access control must be enforced by the database policies, especially Row Level Security (RLS).

## ✦ Available scripts

| Command              | Description                                                 |
| -------------------- | ----------------------------------------------------------- |
| `npm run dev`        | Starts the local development server.                        |
| `npm run build`      | Creates the production build in `dist/`.                    |
| `npm run preview`    | Serves the production build locally for review.             |
| `npm test`           | Runs the automated test suite.                              |
| `npm run lint`       | Checks the code with ESLint.                                |
| `npm run format`     | Formats the code with Prettier.                             |
| `npm run check`      | Runs lint, format check, tests and build in one go.         |
| `npm run test:db`    | Runs database integration tests against PostgreSQL and RLS. |
| `npm run build:demo` | Creates a standalone demo build in `dist-demo/`.            |

## ✦ Project structure

```text
src/
├── components/   Reusable interface components
├── context/      Authentication, session and profile context
├── data/         Local and Supabase data stores
├── hooks/        Page title and theme hooks
├── lib/          Utilities, Open Library integration and exports
├── pages/        Application screens and routes
└── styles/       Global styles and design tokens

supabase/         SQL schema, RLS policies and database functions
scripts/          Database test and development scripts
docs/             Architecture, deployment, design and roadmap
tests/            Automated frontend tests
public/           Static assets
```

The local and Supabase data layers are designed around a shared interface, allowing the application to work in demo mode or with a configured backend.

## ✦ Testing and quality

The project documentation records the following checks for the documented version:

- 46 automated tests covering utilities, local storage, authentication errors, error handling and the interface flows.
- ESLint and Prettier enforced locally (`npm run check`) and in GitHub Actions.
- 8 database integration tests against PostgreSQL with RLS.
- Accessibility checks with axe-core across the documented screens and appearance modes.
- Nginx configuration tested with a real Nginx instance.

Run the relevant test commands before submitting changes. Test counts and results may change as the project evolves.

## ✦ Deployment

### Vercel or Netlify

1. Import the GitHub repository into your hosting provider.
2. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` if using Supabase.
3. Deploy the application.
4. Add the deployed domain to the Supabase authentication redirect settings.

The project documentation includes `vercel.json` and `public/_redirects` for client-side route handling.

### Docker

If Docker Compose is configured in the repository, build and start the service with:

```bash
docker compose up -d --build
```

Then open `http://localhost:8080` (assuming the default port mapping).

For provider-specific details, see [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md).

## ✦ Roadmap

Ideas documented for future development include:

- Importing reading data from JSON.
- Tags and more ways to organise books and entries.
- Reading statistics and progress insights.
- Reading clubs and shared reading experiences.
- Further improvements to the gothic visual identity and responsive experience.

See [`docs/ROADMAP.md`](docs/ROADMAP.md) for the project's current roadmap and [`CHANGELOG.md`](CHANGELOG.md) for implemented changes.

## ✦ Contributing

Suggestions, bug reports and improvements are welcome. Before opening a pull request:

1. Describe the issue or improvement clearly.
2. Keep changes focused and consistent with the existing architecture.
3. Run `npm run check` (lint, formatting, tests and build).
4. Update documentation when behaviour, setup or configuration changes.

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the full guide and [`SECURITY.md`](SECURITY.md) for reporting vulnerabilities.

## ✦ Credits

- Book metadata and cover images: [Open Library](https://openlibrary.org/).
- Typography: [Google Fonts](https://fonts.google.com/) — Cormorant Garamond, Cinzel and DM Sans.
- Backend platform: [Supabase](https://supabase.com/).

## ✦ License

This project is distributed under the license included in [`LICENSE`](LICENSE). See that file for the applicable terms.

---

<p align="center">
  <strong>COFFEE & CANDLES</strong><br />
  <em>Read slowly. Remember everything. Share only what matters.</em>
</p>
