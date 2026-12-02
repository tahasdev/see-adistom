# Seal — 3 direct execution steps (single pass)

Read on write stages only. Entry point stays [`./index.md`](./index.md).
Rules live in [`./rules.md`](./rules.md).

## 1. Update the relevant `dir/` file

- Open `../dir/[target_module]/index.md` owning the changed code.
- Append `Last Stage: [stages/00X_title.md]` (or `00X.1_edit_title.md` on revisit) below the affected block and add `[updated_at DD-MM-YYYY HH:mm]` to its header.

Architectural block template:

```
### [No]. [updated_at DD-MM-YYYY HH:mm] [Section Title / filename] ([Layer | Responsibility])
• **[filename.ext]:[line_range]**: [Architectural definition]
- Business Logic & Responsibility: [Concise technical summary]
- Last Stage: [stages/00X_title.md](../../stages/00X_title.md) (v{version})
```

## 2. Write the compact stage file (`../stages/`)

New stage (`00X_[title].md` — single file per new stage):

```
# Stage: [Title]
- **Version / Commit:** `v{version}` ("{scope}: {message}") | **Date:** DD-MM-YYYY HH:mm
- **Map:** [`../dir/[module]/index.md`](../dir/[module]/index.md)
- **Previous:** [`./00Y_*.md`](./00Y_*.md)

### Goal / Context
[1-2 sentences]

### Summary & Changes
- `file/path`: [architectural change, 1-2 sentences]
```

Revisit / Edit file (`00X.1_edit_[title].md` — created ONLY when revisiting/modifying a past stage):

```
# Edit: [Title]
- **Version / Commit:** `v{version}` ("{scope}: {message}") | **Date:** DD-MM-YYYY HH:mm
- **Stage:** [`./00X_[title].md`](./00X_[title].md)
- **Map:** [`../dir/[module]/index.md`](../dir/[module]/index.md)

### Summary & Changes
- `file/path`: [root cause / reason + change, 1-2 sentences]
```

## 3. Commit in one shot and wrap up

- `git add . ; git commit -m "{scope}: {message}"`
- One closing sentence linking the stage/edit file. No lengthy chat summary.
