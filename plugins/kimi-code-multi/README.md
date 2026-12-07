# Kimi Code Multi

Bundled Paseo plugin that registers one **Kimi Code** provider and exposes two Kimi Code CLI
homes as accounts behind that single entry. A session picks its account from the model id, and
the plugin sets `KIMI_CODE_HOME` for the spawned `kimi acp` process.

## What it registers

- Provider id `kimi`, label `Kimi Code`, launched as `kimi acp`.
- Three base models — `kimi-code/k3` (K3), `kimi-code/k3.1-pro` (K3.1 Pro) and
  `kimi-code/k3.1-pro-highspeed` (K3.1 Pro Highspeed) — are listed once per account, as
  `<baseModelId>@<accountKey>`.
- Only those three base models are expanded. Other models the CLI advertises are dropped, so the
  selector never offers a model with no account home behind it.
- Thinking options, default thinking option, context window and aliases are copied from the CLI
  catalog. Modes and catalog defaults are kept, and a default on one of the three base models is
  remapped to its `@a` row.

## Account homes

| Key | Label   | Home                  |
| --- | ------- | --------------------- |
| `a` | Kimi A  | `$HOME/.kimi-code`    |
| `b` | Kimi B  | `$HOME/.kimi-code-b`  |

The home table is fixed; homes are not discovered by scanning disk. A model id with no suffix,
or with an unknown suffix, resolves to account A.

## `KIMI_CODE_HOME` injection

On `session.open` the plugin splits the selected model id into its base model and account:

1. The native base id is forwarded to the CLI, so `kimi acp` receives `kimi-code/k3.1-pro` rather
   than `kimi-code/k3.1-pro@b`. The suffixed id stays in Paseo's own selection state.
2. The session env is copied and `KIMI_CODE_HOME` is set to the selected account's home. Every
   other variable in the session env is preserved.
3. The caller's original input is not mutated, and `process.env` is never changed.

The catalog cache key is namespaced (`kimi-code-multi:v1`), so the daemon does not reuse the
native `kimi` catalog for these account rows.

## Setup

Log the second account into its own home:

```bash
KIMI_CODE_HOME=$HOME/.kimi-code-b kimi login
```

Keep it on one line: the variable applies to that command only, and the login lands in
`~/.kimi-code-b` without touching the default home.

Remove any `agents.providers.kimi` or `agents.providers.kimi-b` override from
`$HOME/.paseo/config.json` (or `$PASEO_HOME/config.json`); a config provider with the same id
would shadow the plugin provider. Keep the `kimi` usage source enabled if you want quota cards
next to these models.

Reload and check the selector:

```bash
paseo reload
```
