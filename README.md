# Lantern Duel — audit batch (GitHub Actions)

Offloaded heavy batch for the OpenGame single-file game `index.html`
(public entry build; no secrets, no paid code). The local VM only
pushes two small files; GitHub runners do the work.

## What runs
- `test` job (Node 20 + 22): `audit.mjs` static checks + `test.mjs`
  repeated N times (default 5) with timing.
- `render` job (24 combos): headless Chrome screenshots of
  `?screen=menu|cover|fight|versus|bracket|theatre|draft` and `?demo`
  at 1280x720, 960x540, 390x844; Pillow non-blank/variance check.
- Artifacts: `test-node20`, `test-node22`, `shots-<screen>-<viewport>`.

## Use for a new version (e.g. final v24)
```bash
cp ~/workspace/opengame/lantern-duel-v24/index.html ~/workspace/opengame/lantern-duel-v24/test.mjs .
git add index.html test.mjs && git commit -m "audit snapshot v24" && git push
gh workflow run audit.yml -f repeats=10   # or just rely on push trigger
gh run watch --exit-status
gh run download --dir /tmp/ld-artifacts   # screenshots + logs
```
Do NOT commit zips/screenshots/trailer here — keep the repo light;
rendered shots come back as artifacts.
