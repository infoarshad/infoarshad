# FolderSort — safer file organization

A small, local Python command-line tool that helps tidy a downloads folder without immediately changing anything. Preview a plan before moving files, preserve existing names, and undo a completed operation.

## Quick start

Requires Python 3.10+ and a filesystem supporting hard links (for example NTFS or ext4). No packages or network connection required. Start with a disposable directory and examine the dry run.

```sh
python organizer.py ./sample-downloads
python organizer.py ./sample-downloads --apply
python organizer.py ./sample-downloads --undo
```

- No options: print proposed moves only. Files are not modified.
- `--apply`: move visible, regular root-level files into extension-based categories. Collisions gain a numbered suffix. Never overwrites a file.
- `--undo`: restore original paths using the hidden `.folder-sort-manifest.json` journal. Never overwrites occupied original names.

Categories: images, documents, spreadsheets, archives, audio, videos, other. Dot-prefixed files, symbolic links and nested files are skipped. The manifest is created exclusively before any movement and records each file's filesystem identity, size and modification time. Re-applying while a manifest is present is refused.

## Example

```text
'notes.txt' -> 'documents/notes.txt'
'photo.png' -> 'images/photo.png'
Dry run: 2 file(s); no changes made.
```

## Safety and limitations

No deletion of file contents is intended. A move creates an exclusive hard link and then removes the original directory entry; it never replaces an existing destination. If a move stops midway, the original or destination (or both) may remain. Keep the manifest and manually inspect any conflict; undo restores safely moved files if the complete manifest passes preflight. A successful undo removes the journal; created category directories remain. This is not a backup and the manifest identity check is not a cryptographic hash. Filesystem races, malicious concurrent edits, network shares, hard-link limitations and unusual filesystem permission behavior are outside the tested scope. Use a backup and do not run concurrent writers while organizing. No recursive sweeping or automatic file deletion.

## Tests

```sh
python -m unittest -v
```

10 automated tests passed in Python 3.12 on Linux using temporary fixture directories, including actual CLI dry run, apply and undo, collision preservation, hidden/nested skipping, symlink checks, modified destination detection and corrupt manifest rejection. Windows execution was not tested.

## Development

Built as an AI-assisted portfolio project for [Arshad (@infoarshad)](https://github.com/infoarshad). No telemetry or dependencies. Source is available under the MIT license.
