# EntityComponentDemo

Monorepo for an entity-component-system project with separate packages for:

- `client` (Vue 3 + Composition API)
- `api` (planned)
- `database` (planned)

## Workspace setup

This repository uses Bun workspaces.

### Install dependencies

```bash
bun install
```

### Run the client

```bash
bun run dev
```

This proxies to the `client` workspace package using Bun workspace filtering.
