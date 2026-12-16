# API integration plan

- [x] Audit the partial work against the sibling API controllers and response models.
- [x] Finish request hooks, authentication refresh, pagination, and cache invalidation.
- [x] Connect pages and forms to API responses; separate components and hooks where responsibilities mix.
- [x] Document API gaps and local configuration requirements.
- [x] Verify TypeScript, lint, production build, and focused integration behavior.

Scope: existing public and authenticated frontend screens. Preserve the existing
TanStack Query request-hook pattern and optional mock mode. Backend administration
endpoints do not imply adding new administration screens.

Completed: 22 automated checks pass, ESLint passes, and the production build
passes. Desktop/mobile browser checks used a disposable cookie-based HTTP fixture
API because the real backend was not running. See
[api-integration-requirements.md](api-integration-requirements.md) for coverage,
setup, and remaining frontend/deployment gaps.
