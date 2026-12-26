# Text Toolkit

A local-first browser utility for cleaning up plain text, organizing lists and inspecting text statistics. Useful for students, developers, writers and anyone working with pasted notes.

## Getting started

No package dependencies. Download the folder and run from it:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in a modern browser. ES modules use a local HTTP server rather than a file URL. No internet connection is needed.

1. Paste or type text into the workspace. Counts update while you type.
2. Remove duplicate lines (optionally case-insensitive), sort lines naturally, or normalize whitespace.
3. Use a literal find/replace, which treats regex operators and replacement symbols as ordinary text.
4. Undo the most recent tool-generated edit before manual edits, copy the result, or download a UTF-8 text file.

## Behavior and limitations

- Line operations normalize CRLF/CR newline sequences to LF; case-insensitive deduplication preserves the first matching line.
- Sorting uses the browser's current locale and natural numeric ordering.
- Whitespace normalization collapses non-newline whitespace within each line and trims leading/trailing whitespace.
- Characters count Unicode code points, not user-perceived grapheme clusters, with newline sequences normalized.
- Words use `Intl.Segmenter` when available; fallback counts runs of Unicode letters and numbers. Fallback counts can vary for scripts requiring segmentation.
- Empty text has zero lines. A trailing newline is counted as a trailing empty line.
- No autosave, accounts, analytics, network API or remote processing. Avoid closing the tab before downloading your work.
- Clipboard access depends on browser permissions. When denied, copy selected text manually.

## Architecture and testing

`core.mjs` contains pure text operations and stats. `app.mjs` connects tools and counts to the HTML interface. The layout is responsive CSS with keyboard-focus indicators.

Run tests with Node.js 18+:

```sh
node --test test.mjs
```

11 tests passed for mixed line endings, case-aware deduplication, sorting, whitespace, literal replacement, Unicode counts and empty input. Browser interaction has not been end-to-end verified in the development environment (Chromium executable unavailable).

## License

MIT. Developed by [@infoarshad](https://github.com/infoarshad) with AI-assisted implementation and testing.
