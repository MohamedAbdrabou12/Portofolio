# Progress

> The authoritative checkpoint. Update it at the end of every feature and every session.

## Current phase
**Phase 0: Discovery and planning.** Complete (pending commit/push verification below).

## Completed
| Feature | Branch | Commit | Pushed | Tests |
|---|---|---|---|---|
| Phase 0 docs, ADRs, prompt record, README skeleton | main (initial commit) | _pending_ | _pending_ | n/a (docs) |

## Open questions for the owner
1. **C1:** ITI dates. CV says Mar–Sep 2025, the certificate says Mar 2 – Jul 25, 2025. The site currently uses the certificate dates.
2. **C2:** Route Academy. CV says 2023, the certificate says Oct 2023 – Jan 2024. The site currently uses the certificate dates.
3. Publish the **Route certificate** image on the site? (Assumed yes, by analogy with ITI.)
4. Feature **LUMORA-ELITE-FITNESS** (public repo, not in the CV)? It is not featured until confirmed.
5. Hosting and domain (Phase 8) need your approval for any cost.
6. LLM provider key for NOVA. Without one, NOVA runs in offline knowledge mode.

## Blockers
- Docker is not installed locally, so container builds are verified in GitHub Actions CI instead.

## Next steps
1. Phase 1 foundation on `feat/foundation`: backend skeleton + health + tests, frontend skeleton, Docker, CI.
