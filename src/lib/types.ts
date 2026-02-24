// Core types for legal document versioning
// Uses lawyer-friendly terminology with Git concepts underneath

export interface Matter {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  documents: Document[];
}

export interface Document {
  id: string;
  matterId: string;
  title: string;
  currentVersionId: string;
  versions: Version[];
  revisions: Revision[];
  createdAt: Date;
  updatedAt: Date;
}

// Version = Branch (alternative drafts)
export interface Version {
  id: string;
  documentId: string;
  name: string;
  description: string;
  parentVersionId: string | null;
  headRevisionId: string;
  createdAt: Date;
  createdBy: string;
  isMain: boolean;
}

// Revision = Commit (saved state)
export interface Revision {
  id: string;
  documentId: string;
  versionId: string;
  parentRevisionId: string | null;
  content: string;
  summary: string;
  createdAt: Date;
  createdBy: string;
  metadata: RevisionMetadata;
}

export interface RevisionMetadata {
  wordCount: number;
  changeStats: ChangeStats;
}

export interface ChangeStats {
  additions: number;
  deletions: number;
  modifications: number;
}

// Redline = Diff
export interface Redline {
  oldRevisionId: string;
  newRevisionId: string;
  changes: Change[];
  generatedAt: Date;
}

export interface Change {
  type: 'addition' | 'deletion' | 'modification';
  oldText?: string;
  newText?: string;
  position: {
    start: number;
    end: number;
  };
}

// Review Request = Pull Request
export interface ReviewRequest {
  id: string;
  documentId: string;
  sourceVersionId: string;
  targetVersionId: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected' | 'merged';
  requestedBy: string;
  reviewers: Reviewer[];
  createdAt: Date;
  updatedAt: Date;
  comments: ReviewComment[];
}

export interface Reviewer {
  userId: string;
  name: string;
  status: 'pending' | 'approved' | 'changes_requested';
  reviewedAt?: Date;
}

export interface ReviewComment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  position?: {
    start: number;
    end: number;
  };
  createdAt: Date;
  resolved: boolean;
}

// Competing Edits = Merge Conflicts
export interface CompetingEdit {
  id: string;
  position: {
    start: number;
    end: number;
  };
  baseText: string;
  ourText: string;
  theirText: string;
  resolution?: 'ours' | 'theirs' | 'both' | 'custom';
  customText?: string;
}

// User for tracking authorship
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'attorney' | 'paralegal' | 'client' | 'external';
}

// App state
export interface AppState {
  currentUser: User;
  currentMatter: Matter | null;
  currentDocument: Document | null;
  currentVersion: Version | null;
  currentRevision: Revision | null;
}
