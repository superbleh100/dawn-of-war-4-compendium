# Data updates runbook

How new game numbers get from a gameplay video to the live site.

## Rules

- Numbers come only from in-game tooltips and official patch notes. No datamining.
- Every number keeps its source (video and time) and game patch in the data file. Sources are never shown on the pages.
- Fan sites are used only to spot errors, never copied.

## Steps for new data

What to record next is in `MISSING-DATA.md`. Remove a line there when its data is on the site.

1. Bob records a short video of the in-game tooltips (hover each unit, building, research and weapon) and puts it in his videos folder.
2. Claude reads the frames and writes the raw readings to the project notes (for example `orks/notes-u.md`), with video and time for each number.
3. Claude edits the faction data file directly (`data/<faction>.json`). Do not run the old scripts (`scripts/make-orks.py`, `make-necrons.py`, `make-admech.py`): later changes went straight into the JSON files, and the scripts write over them.
4. When an item that was "Coming soon" gets data, remove it from `data/coming-soon.json`.
5. Open a pull request. The `check` workflow must pass. Look at the Cloudflare preview.
6. Merge. The live site updates in about a minute.

## Patch day

When the game gets a patch:

1. Read the official patch notes. List the units, buildings and research that changed.
2. Change `PATCH` in `src/layout.mjs` to the new patch name. The footer shows it on every page.
3. Re-record only the changed items. Update their numbers and set their patch to the new one in the data files.
4. Items not in the patch notes keep their numbers.
5. Tag the release after the merge: `git tag patch-<version>` and push the tag. This keeps a copy of the site for each patch.
