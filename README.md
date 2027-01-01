# Restaurant ERP — Customer Portal

React/TypeScript client for restaurant customers to explore the menu, manage their cart and orders, make reservations, track loyalty and view their account.

**Stack:** React · TypeScript · Vite · Tailwind CSS · React Query · Zustand · Axios · Zod

## Architecture

```mermaid
flowchart LR
    U[Customer] --> P[React pages and components]
    P --> H[Hooks and client state]
    H --> A[Typed API services]
    A -->|JWT / JSON| B[Restaurant ERP API]
```

| Component | Repository | Role |
| --- | --- | --- |
| API | [erp-backend](https://github.com/YasserKhiat/erp-backend) | Business rules, persistence and authentication |
| Customer portal | [erp-front-end-client](https://github.com/YasserKhiat/erp-front-end-client) | Customer ordering and reservations |
| Staff dashboard | [erp-frontend-backoffice](https://github.com/YasserKhiat/erp-frontend-backoffice) | Restaurant operations and management |
| Alternate staff UI | [erp-front-end](https://github.com/YasserKhiat/erp-front-end) | Separate back-office implementation |

## Main flows

- Browse menu and filter dishes.
- Create and review orders, cart contents and payments.
- Make or manage reservations.
- View loyalty, reviews and account information.

See [pages](src/pages), [API services](src/api), [hooks](src/hooks) and [components](src/components) for implementation details.

## Run locally

Start the [ERP backend](https://github.com/YasserKhiat/erp-backend) first using its documented development configuration.

```bash
git clone https://github.com/YasserKhiat/erp-front-end-client.git
cd erp-front-end-client
npm ci
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL=http://localhost:3000` in your local environment file if needed. Open the URL Vite provides.

```bash
npm run lint
npm run build
```

- [API handoff](FRONTEND_HANDOFF.md)
- [Original French implementation guide](docs/guide-fr.md)

## Development status

The project includes typed API services, loading/error states and form validation. It does not currently include an automated application test suite. The repository also contains emitted JavaScript beside TypeScript sources; clean build output separation and add end-to-end tests before treating the project as release-ready. Review token storage and frontend deployment security as part of production hardening.
