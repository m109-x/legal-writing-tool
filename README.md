# Legal Draft

**Git-like version control for legal documents, with lawyer-friendly terminology.**

## Inspiration

> "The advancement of legal AI agents is massively hamstrung by the lack of a Git-like workflow for legal docs. Even if AI companies were to build one, there is a lot of education work to do in order to get lawyers familiarized with concepts like forking, merging and worktrees"
>
> — [@scottastevenson](https://x.com/scottastevenson/status/2025634431038349373)

## The Problem

Legal professionals need version control but Git's terminology is foreign to them. Terms like "commit," "branch," and "merge" don't translate to legal workflows. This tool bridges that gap by providing the same powerful version control concepts using language lawyers already understand.

## Terminology Mapping

| Legal Draft | Git Equivalent | Description |
|-------------|----------------|-------------|
| **Matter** | Repository | A case or project containing documents |
| **Document** | File | A legal document within a matter |
| **Version** | Branch | Alternative drafts of a document |
| **Revision** | Commit | A saved state of the document |
| **Redline** | Diff | Compare two versions showing changes |
| **Accept Changes** | Merge | Combine changes from one version to another |
| **Competing Edits** | Conflict | When the same section was edited differently |

## Features

### Document Management
- Organize documents by **Matter** (case/project)
- Create multiple **Documents** within each matter
- Track authorship and timestamps

### Version Control
- **Save Revisions** with descriptive summaries
- Track additions/deletions with word-level statistics
- Browse complete revision history
- Restore any previous revision

### Branching & Merging
- Create **Versions** for alternative drafts (e.g., "Client Review", "Internal Draft")
- Work on multiple versions simultaneously
- **Accept Changes** to merge versions together
- Automatic conflict detection for competing edits

### Redline Comparison
- Side-by-side comparison view
- Highlighted additions (green) and deletions (red)
- Compare any two revisions
- Statistics showing total changes

### Data Persistence
- Automatic save to browser localStorage
- Data persists across sessions
- Reset demo data option for testing

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (recommended) or npm

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/legal-writing-tool.git
cd legal-writing-tool

# Install dependencies
pnpm install

# Start development server
pnpm run dev
```

Open http://localhost:5173 in your browser.

### Quick Start

1. **Create a Matter** - Click the `+` button next to "Matters" in the sidebar
2. **Add a Document** - Click the `+` button next to "Documents"
3. **Write Content** - Type in the editor area
4. **Save a Revision** - Click "Save Revision" and describe your changes
5. **Create a Version** - Click the "Versions" tab and create an alternative draft
6. **Compare Revisions** - Click "Compare" in the History panel to redline two revisions

## Project Structure

```
legal-writing-tool/
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── DocumentEditor.svelte    # Main text editor
│   │   │   ├── RedlineView.svelte       # Diff comparison view
│   │   │   ├── Sidebar.svelte           # Navigation sidebar
│   │   │   ├── VersionHistory.svelte    # Revision history panel
│   │   │   └── VersionSelector.svelte   # Branch switching UI
│   │   ├── services/
│   │   │   └── versioning.ts            # Core version control logic
│   │   ├── stores/
│   │   │   └── document.svelte.ts       # Reactive state management
│   │   └── types.ts                     # TypeScript type definitions
│   ├── App.svelte                       # Main application component
│   ├── app.css                          # Global styles
│   └── main.ts                          # Application entry point
├── CLAUDE.md                            # AI assistant instructions
├── index.html                           # HTML entry point
├── package.json                         # Dependencies
└── vite.config.ts                       # Vite configuration
```

## Tech Stack

- **[Svelte 5](https://svelte.dev/)** - Modern reactive UI framework with runes
- **[Vite](https://vitejs.dev/)** - Fast build tool and dev server
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **LocalStorage** - Client-side data persistence

## Architecture

### State Management

Uses Svelte 5 runes (`$state`, `$derived`, `$effect`) for reactive state management. The document store (`document.svelte.ts`) is a singleton class that:

- Manages all application state
- Automatically persists to localStorage
- Provides derived state for current selections

### Version Control Service

The `versioning.ts` service implements Git-like operations:

- `createDocument()` - Initialize a new document with main version
- `saveRevision()` - Create a new revision (commit)
- `createVersion()` - Branch off a new version
- `generateRedline()` - Compute diff between revisions
- `mergeVersions()` - Three-way merge with conflict detection
- `getVersionHistory()` - Walk the revision tree

### Diff Algorithm

Uses a word-level Longest Common Subsequence (LCS) algorithm to generate redlines, similar to how legal redlining software works.

## Future Enhancements

- [ ] Rich text editing (bold, italic, headings)
- [ ] Real-time collaboration
- [ ] Cloud storage backend
- [ ] PDF export with redlines
- [ ] Review request workflow
- [ ] Comment/annotation system
- [ ] Document templates
- [ ] Search across matters

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Inspired by [@scottastevenson's tweet](https://x.com/scottastevenson/status/2025634431038349373) on the need for Git-like workflows in legal tech
- Built with [Claude Code](https://claude.com/claude-code)
