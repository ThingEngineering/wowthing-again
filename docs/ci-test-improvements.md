# CI & Test Suite Improvement Backlog

Follow-up optimization and verification tracks collected during the CI acceleration and desktop test purge audit.

## 1. Finish Empirical Mutation Audit on Desktop Tests
- **Context:** A 190-mutant bench (2 targeted production mutations per test on `main`) was prepared during the audit and stopped after 6/190 runs due to host RAM constraints. Those first 6 mutants already caught 2 deleted `hunt_tests.blood` tests and 1 dropped `parse_redirect` (`port == 0`) check that uniquely guarded production behavior — all 3 were restored before merging.
- **Next step:** Run the remaining mutations serially (single Docker container, `--memory 3g --cpus 4`, gated on `MemAvailable >= 4 GB`, using `blood --frozen test --list` code-cone filtering) to identify:
  - Any kept test whose production mutations are never killed or fully subsumed by another test.
  - Any deleted test that uniquely protected a non-trivial production invariant and should be restored or folded into an existing test.

## 2. Verify `ui_loaders.blood` Gold Threshold Edge Case
- **Context:** Manual code review during the test audit flagged a potential edge case around the gold threshold (`100`) in `apps/desktop/ui_loaders.blood`.
- **Next step:** Confirm the intended behavior against live/demo data and add a focused regression test if it is a genuine bug.

## 3. Cut Remaining Wall Time on `windows-2025, test` (Current Critical Path)
- **Context:** After caching `blood-db/k2-tests`, Windows SDK/toolchain, and using the bundled `std-store`, warm CI wall time dropped from **1m50s** to **1m29s** (`ubuntu-24.04, package`: 49s, `windows-2025, package`: 62s, `ubuntu-24.04, test`: 71s, `windows-2025, test`: 85s). `windows-2025, test` is now the critical path.
- **Ideas to test:**
  - Measure `actions/cache` restore/save cost vs compile savings when excluding `blood-db/k2-staged-checkout` and `blood-db/ffi-symbols` (which inflate the ~300 MiB test cache).
  - Check whether `Set up MSVC` (`ilammy/msvc-dev-cmd`) can be narrowed or avoided for the `test` task if only `clang.exe` + Windows SDK libs are needed.
  - Re-benchmark on newer Blood compiler releases (`> v0.0.25`) once available, as K2 `scan`/`plan`/`glue` overhead dominates incremental test runs.

## 4. Evaluate Leaner Cache Footprint on `ubuntu-24.04, test`
- **Context:** Restoring and saving the full ~300 MiB `blood-db` cache on Linux takes ~15–20s, partially offsetting compile-time savings on small edits.
- **Next step:** Benchmark a trimmed cache path set (`blood-cache/objs`, `blood-cache/v1/pkgs`, `blood-db/k2-tests`) against the current `blood-db-v5` path set on real `apps/desktop/*.blood` diffs.

## 5. Run Desktop Tests Automatically on Desktop PRs
- **Context:** `.github/workflows/desktop.yml` currently triggers only on `push` to `main` (path-scoped) and `workflow_dispatch`.
- **Next step:** Add a path-scoped `pull_request` trigger (`apps/desktop/**`, `.github/workflows/desktop.yml`) — optionally running only `task: [test]` on PRs and full `[test, package]` on `main` — so desktop regressions are caught before merge without slowing down backend/frontend PRs.

## 6. Automated Interleaved Local A/B Benchmark
- **Context:** Local `BLOOD_NO_VERDICT_CACHE=1` 10x runs are sensitive to concurrent host load.
- **Next step:** Keep a lightweight interleaved benchmark helper (e.g., 5 alternating `main` vs branch runs, single container, `MemAvailable >= 4 GB`) for reproducible local before/after measurements on future test or toolchain changes.
