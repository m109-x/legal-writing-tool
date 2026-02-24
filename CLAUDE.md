# Legal Writing Tool

Git-like version control for legal documents, with lawyer-friendly terminology.

## Inspiration

> "The advancement of legal AI agents is massively hamstrung by the lack of a Git-like workflow for legal docs. Even if AI companies were to build one, there is a lot of education work to do in order to get lawyers familiarized with concepts like forking, merging and worktrees"
> — @scottastevenson

## Terminology Mapping

| Git Concept | Legal Term | Description |
|-------------|------------|-------------|
| Repository | Matter | A case or project containing documents |
| Branch | Version | Alternative drafts of a document |
| Commit | Revision | A saved state of the document |
| Merge | Accept Changes | Combine changes from one version to another |
| Fork | Derive | Create a new document based on existing one |
| Diff | Redline | Compare two versions showing changes |
| Worktree | Workspace | Isolated working copy |
| Pull Request | Review Request | Request approval before accepting changes |
| Conflict | Competing Edits | When same section was edited differently |

## Tech Stack

- Svelte 5 + Vite
- TypeScript
- LocalStorage for persistence (MVP)

## File Structure

```
src/
├── lib/
│   ├── types.ts           # Core TypeScript types
│   ├── stores/
│   │   └── document.ts    # Document state management
│   ├── services/
│   │   └── versioning.ts  # Version control logic
│   └── components/
│       ├── DocumentEditor.svelte
│       ├── VersionHistory.svelte
│       ├── RedlineView.svelte
│       └── BranchSelector.svelte
├── App.svelte
└── main.ts
```

## Key Features

1. **Rich text editing** with version tracking
2. **Redline view** (diff) between any two revisions
3. **Branching** for alternative versions
4. **Merge** with conflict resolution
5. **Review requests** for approval workflows
