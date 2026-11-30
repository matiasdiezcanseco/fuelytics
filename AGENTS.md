# Fuelytics

Expo (Android-first) app to track car fuel consumption, refuels and driving statistics. Data is stored locally on the device.

## UI design

Build screens to match `docs/design/` (V2 screenshots in `docs/design/screens/`, tokens in `docs/design/README.md`, HTML source in `docs/design/source/`). Build UI only from the design system in `src/components/ui`; add a component there instead of styling ad hoc in screens.

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues for matiasdiezcanseco/fuelytics, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
