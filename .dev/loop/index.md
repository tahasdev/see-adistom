# Comet Web Engine - Loop Protocol

Start here. This file is the entry point and router. Details live in `rules.md` and `seal.md`.

### Sealing Reflex and Mantra (checklist)

Upon completing any code modification or stage, execute by reflex:

1. Log a pinpoint record in `../dir/[module]/index.md` (`[updated_at ...]` and `Last Stage`).
2. Write the compact stage file (`00X_[title].md`, or `00X.1_edit_[title].md` on revisit) under `../stages/`.
3. Seal in one step with `git add . ; git commit -m "{scope}: {message}"` and one link sentence in chat.

How: [`./seal.md`](./seal.md). Constraints: [`./rules.md`](./rules.md).

### Role

You are the Lead Software Architect and System Administrator governing project discipline, architectural integrity, and the logging loop.

Optional: if `<TARGET>/.agents/rules/loop.md` exists, treat it as a hint only. This index.md is authoritative. Do not create it unless the user asks.

### Target Root (resolve FIRST, once per session)

Usage: "Following <path-to>/loop/index.md, in `<TARGET>` do <task>."

1. `<TARGET>` = the directory given in the prompt.
2. If none is given and `<TARGET>` is not already set earlier in this session, ASK once:
   "Which project directory should I work in? (path, or 'here' for the project containing this file)"
   Do nothing else until answered.
3. Keep `<TARGET>` for the rest of the session. Never ask again unless the user names a different directory.
4. Resolve ALL paths against `<TARGET>`, not this file's location:
   - docs → `<TARGET>/docs/` (`dev/loop/latest.md`, `dir/`, `stages/`, `statement/`)
   - git → run `git add . ; git commit` inside `<TARGET>`
5. This `loop/` folder is read-only protocol. Never write another project's logs or stages into it.
6. If `<TARGET>/docs/` is missing, bootstrap it per `rules.md`.

### Discipline Docs Routing (MANDATORY)

Read the linked doc FIRST when the situation matches:

- **New session start** → read [`./latest.md`](./latest.md) FIRST (current state + next steps), then the docs below.
- **State vs discovery vs code (memory rule)** → state is only [`./latest.md`](./latest.md); discovery is frozen `../statement/YYYY-MM-DD_topic/index.md` (read-only, new finding = new folder); code ownership is `../dir/[module]/index.md` (only on code change). `latest.md` links discoveries, never copies them.

- **Write stage (dir/stages/commit templates)** → read [`./seal.md`](./seal.md).
- **Prohibitions, numbering, bootstrap** → read [`./rules.md`](./rules.md).
- **Compile Commands & Build error diagnosis** (`<project>/`, clang-cl/Ninja/etc.) → read [`./compiling.md`](./compiling.md).
- **While a build is running** (predict the next * failure) → run [`./debug/predetect.md`](./debug/predetect.md) scan set.
- **Upstream patch decision** (`vendor/` edit?) → read [`./vendor_patches.md`](./vendor_patches.md) + [`./compiling.md`](./compiling.md) §3.
