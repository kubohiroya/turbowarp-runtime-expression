# Changelog

## 0.13.4 - 2027-01-02

- 別の作品を開いたとき、ブロックの編集画面を登録し直せなくても、作品の読み込みを止めないようにした。切り戻しは `@kubohiroya/turbowarp-runtime-expression@0.13.3` に固定。

## 0.13.3 - 2026-12-30

- エディターが作品の拡張の版を更新するときに照合する `dist/extension-package.json` と `dist/extension-manifest.json` を配布物に追加。API と実行時の動作は変わらない。切り戻しは `@kubohiroya/turbowarp-runtime-expression@0.13.2` に固定。

## 0.13.2 - 2026-12-14

- Node.js 22.18.0 以降で使えるようにした（`engines.node` を `^22.18.0 || >=24` に広げ、CI に Node.js 22.18.0 のジョブを追加）。API と実行時の動作は変わらない。切り戻しは `@kubohiroya/turbowarp-runtime-expression@0.13.1` に固定。

## 0.13.1 - 2026-12-14

- README に書かれていなかった機能を文書に追記（kubohiroya/turbowarp-plus-packages#201）。コードの変更はない。切り戻しは `@kubohiroya/turbowarp-runtime-expression@0.13.0` に固定。

## 0.13.0 - 2026-12-01

- Composition API に、式を真偽値ではなく値として評価する `evaluateValue(expression, variables)` を追加（#64）。結果は文字列・有限の数値・真偽値に限り、それ以外は `RUNTIME_EXPRESSION_INVALID_RESULT` を投げる。`evaluateCondition` の挙動は変わらない。切り戻しは `@kubohiroya/turbowarp-runtime-expression@0.12.0` に固定。

## 0.12.1 - 2026-11-24

- family依存を更新（`turbowarp-extension-data-editor` ^0.11.4）。切り戻しは `@kubohiroya/turbowarp-runtime-expression@0.11.0` に固定。

## 0.12.0 - 2026-11-22

- family依存を更新（`turbowarp-extension-data-editor` ^0.11.2）。切り戻しは `@kubohiroya/turbowarp-runtime-expression@0.11.0` に固定。

## 0.11.1 - 2026-11-21

- パッケージにリソース利用宣言を追加。切り戻しは `@kubohiroya/turbowarp-runtime-expression@0.11.0` に固定。

## 0.11.0 - 2026-11-20

- family依存を更新。切戻しは @kubohiroya/turbowarp-runtime-expression@0.10.0 を利用。

## 0.10.1 - 2026-11-15

- 別の作品を開いたあとも、ブロックの編集ダイアログを開けるように修正。
- ロールバックは `@kubohiroya/turbowarp-runtime-expression@0.10.0` への固定。

## 0.10.0 - 2026-11-07

- ビルド依存を vite-plugin 0.11.0 と data-editor 0.8.1 に更新。
- ロールバックは `@kubohiroya/turbowarp-runtime-expression@0.9.0` への固定。

## 0.9.0 - 2026-10-29

- 製作者情報を name: `Hiroya Kubo`、email: `hiroya@cuc.ac.jp`、url: `https://github.com/kubohiroya` のオブジェクトへ統一。
- ビルド依存 `@kubohiroya/vite-plugin-turbowarp-extension` を `^0.9.0` から `^0.10.0` へ更新。
- ビルド依存 `@kubohiroya/turbowarp-extension-data-editor` を `^0.4.0` から `^0.5.0` へ更新。
- ロールバック: `@kubohiroya/turbowarp-runtime-expression@0.8.1` を固定して利用する。前minor系列の基準は `@kubohiroya/turbowarp-runtime-expression@0.8.0`。

## 0.8.1 - 2026-10-28

- Pagesで動作するsamplesデモを追加しました。npm公開物のAPI・拡張ID・既定値は変わりません。

## 0.8.0 - 2026-10-27

- ビルド依存をplugin 0.9.0 / data-editor 0.4.0へ更新。
- ロールバック: @kubohiroya/turbowarp-runtime-expression@0.7.0 を固定して利用する。

## 0.7.0 - 2026-10-26

- ビルド依存をplugin 0.8.0 / data-editor 0.3.4へ更新。
- 既存の式構文・公開API・フラグの既定値を維持。切り戻しは `@kubohiroya/turbowarp-runtime-expression@0.6.1` へ固定（前minor系列: `@kubohiroya/turbowarp-runtime-expression@0.6.0`）。

## 0.6.1 - 2026-10-19

- Publish the selected Git source with explicit base revision metadata and exact latest internal npm dependencies.
- Preserve public APIs and block data contracts; prior release history is retained below.


## 0.6.0 — 2026-09-10

- Migrate the repository scripts from `.mjs` to TypeScript and run them with Node's native type stripping.
- Raise `engines.node` to `>=22.18.0`, the first release that runs TypeScript sources without a flag.
- Move the build to Vite 8 and `vite-plugin-turbowarp-extension` 0.3.0; the tracked extension bundle is regenerated.
- Keep expression syntax, watcher lifecycle, extension ID, opcodes, and public Composition API unchanged.
- Roll back by pinning `@kubohiroya/turbowarp-runtime-expression@0.5.0`.

## 0.5.0 — 2026-08-25

- Standardize package metadata, Pages homepage, Node 22, and pnpm maintainer commands.
- Add repository policy checks for versioned README/CDN/release-note consistency and package archive contents.
- Keep expression syntax, watcher lifecycle, extension ID, opcodes, and public Composition API unchanged.
- Roll back by pinning `@kubohiroya/turbowarp-runtime-expression@0.4.0`.

## 0.4.0 — 2026-08-14

- Add a self-contained SVG block icon for identifying Runtime Expression blocks in TurboWarp.
- Keep block opcodes, feature flags, expression semantics, and runtime behavior unchanged.
- Roll back by pinning `@kubohiroya/turbowarp-runtime-expression@0.3.0`.

## 0.3.0 — 2026-08-06

- Add the `@kubohiroya/turbowarp-runtime-expression/composition` ESM entry point.
- Expose typed syntax validation, condition evaluation, and cache release without
  Scratch, DOM, network, storage, or Temporary Variables dependencies.
- Accept only own enumerable strings, finite numbers, and booleans as variables;
  reject inherited, unknown, or invalid evaluated inputs with stable diagnostics.
- Publish standalone and composition bundles plus TypeScript declarations together.

## 0.2.0 — 2026-08-03

- Add syntax-only condition validation.
- Publish the bilingual GitHub Pages guide and version-pinned installation URLs.

## 0.1.0 — 2026-07-29

- Publish the first npm package with the standards-compliant extension ID.
- Provide safe runtime-variable conditions and transition-triggered broadcasts.
