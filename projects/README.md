# Practical Software Projects — @infoarshad

Six original, AI-assisted portfolio projects designed to solve everyday problems. All source code is public, documented, and MIT-licensed. These are small independent prototypes, not products with guaranteed support.

| Project | What it solves | Technology | Verified checks |
|---|---|---|---|
| [SplitFair](./splitfair) | Split shared expenses with exact minor-unit math and settlements. | HTML/CSS/JS | 99 reconciliation scenarios plus validation and rounding |
| [Deadline Desk](./deadline-desk) | Prioritize study deadlines and spot workload conflicts. | HTML/CSS/JS | 15 assertions |
| [FolderSort](./file-organizer) | Organize downloads with preview, safe moves and undo. | Python standard library | 10 unit and CLI tests |
| [CSV Inspector](./csv-inspector) | Detect data-quality problems before importing CSV files. | Python standard library | 12 unit and CLI tests |
| [Shift Planner](./shift-planner) | Calculate paid work hours, breaks and overnight shifts; detect conflicts. | HTML/CSS/JS | 11 core tests and JS syntax |
| [Text Toolkit](./text-toolkit) | Clean, reorder, deduplicate, count and transform plain text. | HTML/CSS/JS | 11 core tests and JS syntax |

## Getting started

Each folder is self-contained with a README, source, tests and its own MIT license. Download the repository or clone it:

```sh
git clone https://github.com/infoarshad/infoarshad.git
cd infoarshad/projects
```

Follow each individual README. SplitFair and Deadline Desk can be opened from their local HTML files; for Shift Planner and Text Toolkit use the documented local HTTP server. Python tools use standard-library commands and do not need third-party packages.

## Verification scope

Core automated tests passed for all six projects, and actual subprocess CLI workflows passed for FolderSort and CSV Inspector on Linux. Browser JavaScript syntax was checked; actual rendered-browser testing is not yet verified. Windows CLI and deployed demo testing are also pending. No external services, analytics or paid APIs are required. These projects were developed for Arshad (@infoarshad) with AI assistance; they are learning and practical utility projects rather than claims of commercial deployment or professional experience.

## Next steps

- Validate the four browser interfaces in Chrome and mobile viewports.
- Validate Python command-line tools on Windows.
- Add project demos and screenshots after verification.

[Back to profile](https://github.com/infoarshad)
