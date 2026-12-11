# Working on Hikidashi / 引き出しの開発

Run `pnpm install --frozen-lockfile` with the pinned pnpm version. Keep the package free of runtime dependencies.
Follow [CODE-STYLE.md](./CODE-STYLE.md) for the family's source style. `biome.json` extends the published Kazoku UI settings.

- `pnpm lint` checks formatting and lint with Biome. `pnpm format` applies formatting and safe fixes.
- `pnpm check` runs Biome, strict TypeScript without emitting files, the build, Vitest with V8 coverage, the package install and import check, and source file size checks.
- `pnpm test` runs the Vitest suite. `pnpm test:coverage` enforces the floors in `vitest.config.mjs`. Raise the coverage floors when coverage improves. Coverage floors may only rise.
- `pnpm test:demo` builds the demo and docs, then runs Playwright in Chromium and WebKit. It includes screenshot comparisons and axe checks. The demo and article test origins use ports 8395 and 8396 and are served by Playwright request interception.
- The screenshot baselines use `mcr.microsoft.com/playwright:v1.63.0-noble` on Linux ARM64. Refresh them there with `pnpm test:demo quality.demo.mjs --project chromium-desk --update-snapshots` after checking the intended visual change.

`pnpm check` で Biome、TypeScript、ビルド、Vitest のカバレッジ、パッケージのインストールと読み込み、ソースファイルのサイズを確認します。カバレッジの下限は引き上げることだけができます。`pnpm test:demo` では Playwright による動作確認、スクリーンショット比較、axe によるアクセシビリティ検査を行います。
