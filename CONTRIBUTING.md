<div align="center">

# 🤝 Contributing to Ultimate Digital Universe

**Developed by Syed Muhammad Tayyab**

</div>

Thanks for wanting to help! Bug fixes, new resources, design polish and docs are all welcome.

## Quick start

```bash
git clone https://github.com/Syed-Muhammad-Tayyab/ultimate-digital-universe.git
cd ultimate-digital-universe
npm install
npm run dev        # website http://localhost:5173 · API http://localhost:5000
```

No database or `.env` needed — an embedded PostgreSQL (PGlite) is created and seeded on first run.

## Workflow

1. Fork the repo and create a branch: `git checkout -b feat/short-description`
2. Make your change. Keep it focused — one topic per pull request.
3. Run `npm test` and `npm run build`.
4. Commit using [Conventional Commits](https://www.conventionalcommits.org): `feat: add compare export`, `fix: theme flicker on load`.
5. Open a pull request and fill in the template.

## Ground rules for directory content

- **Official sources only.** Link the publisher's website, official download page or an authorised store. Never mirrors, cracked software or repacks.
- Logos must come from an open licence (Devicon / Simple Icons) or the official site. Run `npm run logos` to regenerate bundled logos.
- Keep descriptions neutral and factual.

## Code style

- TypeScript strict on the client; modern ES modules on the server.
- Tailwind tokens (`bg-surface`, `text-fg`, `text-accent`…) instead of hard-coded colours, so every theme works.
- Line endings are LF (`.gitattributes` and `.editorconfig` handle this, including on Windows).

By contributing you agree that your work is released under the [MIT License](LICENSE) and that you follow our [Code of Conduct](CODE_OF_CONDUCT.md).
