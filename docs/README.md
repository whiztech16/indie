# Indie Documentation

Practical documentation for developing and maintaining Indie.

## Contents

- [Local Setup](setup.md) — prerequisites, environment variables, scripts, and common troubleshooting.
- [Architecture](architecture.md) — monorepo layout, auth flow, file storage, and current build status.
- [API Reference](api.md) — implemented endpoints, auth requirements, rate limits, and upload rules.
- [ADRs](adr/) — Architecture Decision Records (`0001-template.md` for new decisions).

## Conventions

- Keep docs short and grounded in what is actually built.
- Never put real secrets, tokens, or connection strings in documentation.
- Add a new ADR in `docs/adr/` whenever making a lasting technical choice (for example: storage driver, email sender, or AI provider).
