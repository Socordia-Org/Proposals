# Socordia Proposals

Design and feature proposals for the Socordia language, compiler, and tooling.

## Folders

| Folder | Contents |
| --- | --- |
| [`planned/`](./planned) | Features that are not implemented yet. |
| [`experimental/`](./experimental) | Experimental features. |
| [`draft/`](./draft) | Additional early proposals. |
| [`Rejected/`](./Rejected) | Rejected proposals. |
| [`1.0/`](./1.0) | Language features that are implemented in language version 1.0. |

Within each lifecycle folder, topic subfolders such as `mixins/` and `types/` group related proposals. The book sidebar
shows topics below each status, and **Filter by topic** narrows the sidebar across all lifecycle folders. Select **All
topics** to restore the full list. The selected topic remains active while navigating in the current browser session.

## Statuses

Every proposal has a `Status:` line at the top:

| Status | Meaning |
| --- | --- |
| `Draft` | Written, not yet decided. |
| `Discussion` | Under review. |
| `In Progress` | Decided to implement, and someone is working on it now. |
| `Accepted` | Decided to implement, not yet fully implemented, or in `experimental/`. |
| `Implemented` | Fully implemented, in the folder of its language version (for example `1.0/`). |
| `Rejected` | Decided not to implement. |

## Lifecycle

1. A new feature gets a proposal in `planned/` with `Status: Draft`.
2. While the feature is being implemented, the proposal stays in `planned/` and gets `Status: In Progress`, so everyone can see that someone is working on it. Set it back to `Draft` when the work stops.
3. When the feature is fully implemented, its proposal moves to the same topic subfolder of its language version (for example `1.0/mixins/`) or `experimental/` and gets `Status: Implemented`. An accepted but incomplete experimental feature keeps `Status: Accepted`.
4. A rejected proposal stays in `planned/` with `Status: Rejected` and a `## Decision` section that gives the date and the reason. The feature is also removed from the roadmap.

## Writing a proposal

1. Copy [TEMPLATE.md](./TEMPLATE.md) into the appropriate `planned/<topic>/` subfolder and name the file after the feature, for example `planned/types/type-tags.md`. Use a lowercase kebab-case folder name for a new topic.
2. Fill in the header (`Status`, `Area`, `Author`, `Date`) and every section.
3. Write the proposal in English.

The template sections are:

- **Summary** – what is proposed and why, in one or two sentences.
- **Motivation** – the problem and concrete examples.
- **Example Usage** – how the feature looks in code.
- **Definition** – syntax, signatures and types.
- **Behavior** – exact semantics, edge cases and diagnostics.
- **Alternatives** – other options and why they were not chosen.
- **Impact** – compatibility, effects on the compiler, LSP and SDK, and the tests needed.
- **Open Questions** – what is still undecided.

## Contributing

Please read [copilot-instructions.md](./.github/copilot-instructions.md) before adding or moving a proposal. It contains the rules for proposal language, folders and statuses.
