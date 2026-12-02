# Loop Rules — prohibitions, numbering, bootstrap

Read on write stages only. Entry point stays [`./index.md`](./index.md).

## Prohibitions (token waste prevention)

1. Double commits and amends are FORBIDDEN. Single commit only.
2. Absolute paths (`file:///C:/...`) are FORBIDDEN. Relative paths only.
3. Redundant `git status` / count calls when state is known are FORBIDDEN.
4. Blind recursive scans (`Get-ChildItem -Recurse`) and obsolete dirs are FORBIDDEN.
5. Reading unrelated `dir/` modules is FORBIDDEN. Only the owning module.
6. Rewriting untouched text is FORBIDDEN. Laser-focused edits only.
7. Opening past stages only for templates is FORBIDDEN. Templates live in [`./seal.md`](./seal.md).
8. Long change descriptions are FORBIDDEN. 1-2 precise technical sentences.

## Numbering and commit format

- Commit: `git add . ; git commit -m "{scope}: {message}"`, message in English.
- Versioning: SemVer only, see [`./commit/versioning.md`](./commit/versioning.md). 5-tier versioning is retired.
- Major stage: single file with integer ID (`00X_[title].md`).
- Revisit / edit chained to a past stage: `00X.1_edit_[title].md` (created only when modifying or fixing an already committed stage).
- Ambiguity fallback: increment main integer ID (+1).

## Bootstrap and anchoring

- Subdirs live under the dir holding this loop (`./`): `dir/`, `stages/`, `statement/`.
- If `../dir/` is missing: create `../dir/[module]/index.md` only for the module touched.
- If `../stages/` is missing: start at `001`.
- First stage on entering the project: check `.agents/rules/loop.md` at project root; if missing, create it with the mantra + rules summary.
