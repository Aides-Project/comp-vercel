# Changelog

## Unreleased

## 1.1.0

### Added

- Preview one project's synthetic deployments in a read-only Chat list with localized build states, deployment IDs and UTC creation times. Requires Aides 0.8.3 or later. Live Chat access remains disabled.

### Changed

- Restrict project reads to one team project and domain checks to a single explicitly granted domain. Remove domain pagination. Live access remains disabled pending API review.
- Separate deployment and diagnostic permissions. Keep refresh, Widget and Chat reads limited to synthetic host tests.
- Explain Vercel access, binding and capability limits in English and Simplified Chinese.

## 1.0.0

### Added

- Add account-bound project and domain verification reads. Live registration remains disabled.
- Add read-only deployments, bounded event classifications and opt-in snapshot refresh.
- Add English and Simplified Chinese native filters, a weekly deployment and failure widget, and a sourced Chat diagnosis workflow.
