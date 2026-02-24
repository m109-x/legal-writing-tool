// Version control service - Git-like operations with legal terminology
import type {
  Document, Version, Revision, Redline, Change,
  CompetingEdit, ChangeStats, ReviewRequest
} from '../types';

// Generate unique IDs
export function generateId(): string {
  return crypto.randomUUID();
}

// Create a new document with initial version
export function createDocument(title: string, matterId: string, userId: string): Document {
  const docId = generateId();
  const versionId = generateId();
  const revisionId = generateId();
  const now = new Date();

  const initialRevision: Revision = {
    id: revisionId,
    documentId: docId,
    versionId: versionId,
    parentRevisionId: null,
    content: '',
    summary: 'Initial draft',
    createdAt: now,
    createdBy: userId,
    metadata: {
      wordCount: 0,
      changeStats: { additions: 0, deletions: 0, modifications: 0 }
    }
  };

  const mainVersion: Version = {
    id: versionId,
    documentId: docId,
    name: 'Main',
    description: 'Primary document version',
    parentVersionId: null,
    headRevisionId: revisionId,
    createdAt: now,
    createdBy: userId,
    isMain: true
  };

  return {
    id: docId,
    matterId,
    title,
    currentVersionId: versionId,
    versions: [mainVersion],
    revisions: [initialRevision],
    createdAt: now,
    updatedAt: now
  };
}

// Save a new revision (commit)
export function saveRevision(
  document: Document,
  versionId: string,
  content: string,
  summary: string,
  userId: string
): { document: Document; revision: Revision } {
  const version = document.versions.find(v => v.id === versionId);
  if (!version) throw new Error('Version not found');

  const parentRevision = document.revisions.find(r => r.id === version.headRevisionId);
  const changeStats = parentRevision
    ? calculateChangeStats(parentRevision.content, content)
    : { additions: content.split(/\s+/).length, deletions: 0, modifications: 0 };

  const revision: Revision = {
    id: generateId(),
    documentId: document.id,
    versionId,
    parentRevisionId: version.headRevisionId,
    content,
    summary,
    createdAt: new Date(),
    createdBy: userId,
    metadata: {
      wordCount: content.split(/\s+/).filter(w => w).length,
      changeStats
    }
  };

  // Update version head
  const updatedVersions = document.versions.map(v =>
    v.id === versionId ? { ...v, headRevisionId: revision.id } : v
  );

  const updatedDocument: Document = {
    ...document,
    versions: updatedVersions,
    revisions: [...document.revisions, revision],
    updatedAt: new Date()
  };

  return { document: updatedDocument, revision };
}

// Create a new version (branch)
export function createVersion(
  document: Document,
  name: string,
  description: string,
  parentVersionId: string,
  userId: string
): { document: Document; version: Version } {
  const parentVersion = document.versions.find(v => v.id === parentVersionId);
  if (!parentVersion) throw new Error('Parent version not found');

  const version: Version = {
    id: generateId(),
    documentId: document.id,
    name,
    description,
    parentVersionId,
    headRevisionId: parentVersion.headRevisionId,
    createdAt: new Date(),
    createdBy: userId,
    isMain: false
  };

  const updatedDocument: Document = {
    ...document,
    versions: [...document.versions, version],
    updatedAt: new Date()
  };

  return { document: updatedDocument, version };
}

// Generate redline (diff) between two revisions
export function generateRedline(
  oldContent: string,
  newContent: string,
  oldRevisionId: string,
  newRevisionId: string
): Redline {
  const changes = computeDiff(oldContent, newContent);

  return {
    oldRevisionId,
    newRevisionId,
    changes,
    generatedAt: new Date()
  };
}

// Simple word-level diff algorithm
function computeDiff(oldText: string, newText: string): Change[] {
  const oldWords = oldText.split(/(\s+)/);
  const newWords = newText.split(/(\s+)/);
  const changes: Change[] = [];

  // Use longest common subsequence approach
  const lcs = longestCommonSubsequence(oldWords, newWords);

  let oldIdx = 0;
  let newIdx = 0;
  let position = 0;

  for (const [commonOldIdx, commonNewIdx] of lcs) {
    // Handle deletions (words in old but not in new before common)
    while (oldIdx < commonOldIdx) {
      const word = oldWords[oldIdx];
      changes.push({
        type: 'deletion',
        oldText: word,
        position: { start: position, end: position + word.length }
      });
      position += word.length;
      oldIdx++;
    }

    // Handle additions (words in new but not in old before common)
    while (newIdx < commonNewIdx) {
      const word = newWords[newIdx];
      changes.push({
        type: 'addition',
        newText: word,
        position: { start: position, end: position + word.length }
      });
      position += word.length;
      newIdx++;
    }

    // Skip common word
    position += oldWords[oldIdx].length;
    oldIdx++;
    newIdx++;
  }

  // Handle remaining deletions
  while (oldIdx < oldWords.length) {
    const word = oldWords[oldIdx];
    changes.push({
      type: 'deletion',
      oldText: word,
      position: { start: position, end: position + word.length }
    });
    position += word.length;
    oldIdx++;
  }

  // Handle remaining additions
  while (newIdx < newWords.length) {
    const word = newWords[newIdx];
    changes.push({
      type: 'addition',
      newText: word,
      position: { start: position, end: position + word.length }
    });
    position += word.length;
    newIdx++;
  }

  return changes;
}

// LCS helper for diff
function longestCommonSubsequence(a: string[], b: string[]): [number, number][] {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to find LCS indices
  const result: [number, number][] = [];
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      result.unshift([i - 1, j - 1]);
      i--;
      j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  return result;
}

// Calculate change statistics
function calculateChangeStats(oldContent: string, newContent: string): ChangeStats {
  const oldWords = new Set(oldContent.split(/\s+/).filter(w => w));
  const newWords = new Set(newContent.split(/\s+/).filter(w => w));

  let additions = 0;
  let deletions = 0;

  for (const word of newWords) {
    if (!oldWords.has(word)) additions++;
  }

  for (const word of oldWords) {
    if (!newWords.has(word)) deletions++;
  }

  return {
    additions,
    deletions,
    modifications: Math.min(additions, deletions)
  };
}

// Merge versions (accept changes)
export function mergeVersions(
  document: Document,
  sourceVersionId: string,
  targetVersionId: string,
  userId: string
): { document: Document; conflicts: CompetingEdit[] } {
  const sourceVersion = document.versions.find(v => v.id === sourceVersionId);
  const targetVersion = document.versions.find(v => v.id === targetVersionId);

  if (!sourceVersion || !targetVersion) {
    throw new Error('Version not found');
  }

  const sourceRevision = document.revisions.find(r => r.id === sourceVersion.headRevisionId);
  const targetRevision = document.revisions.find(r => r.id === targetVersion.headRevisionId);

  if (!sourceRevision || !targetRevision) {
    throw new Error('Revision not found');
  }

  // Find common ancestor
  const baseRevision = findCommonAncestor(document, sourceRevision, targetRevision);
  const baseContent = baseRevision?.content || '';

  // Detect conflicts
  const conflicts = detectConflicts(
    baseContent,
    sourceRevision.content,
    targetRevision.content
  );

  if (conflicts.length > 0) {
    return { document, conflicts };
  }

  // No conflicts - create merged revision
  const mergedContent = threeWayMerge(
    baseContent,
    sourceRevision.content,
    targetRevision.content
  );

  const { document: updatedDoc } = saveRevision(
    document,
    targetVersionId,
    mergedContent,
    `Merged changes from "${sourceVersion.name}"`,
    userId
  );

  return { document: updatedDoc, conflicts: [] };
}

// Find common ancestor revision
function findCommonAncestor(
  document: Document,
  rev1: Revision,
  rev2: Revision
): Revision | null {
  const ancestors1 = new Set<string>();
  let current: Revision | undefined = rev1;

  while (current) {
    ancestors1.add(current.id);
    current = document.revisions.find(r => r.id === current?.parentRevisionId);
  }

  current = rev2;
  while (current) {
    if (ancestors1.has(current.id)) {
      return current;
    }
    current = document.revisions.find(r => r.id === current?.parentRevisionId);
  }

  return null;
}

// Detect competing edits (conflicts)
function detectConflicts(
  base: string,
  ours: string,
  theirs: string
): CompetingEdit[] {
  const conflicts: CompetingEdit[] = [];

  // Simple line-based conflict detection
  const baseLines = base.split('\n');
  const ourLines = ours.split('\n');
  const theirLines = theirs.split('\n');

  const maxLen = Math.max(baseLines.length, ourLines.length, theirLines.length);
  let position = 0;

  for (let i = 0; i < maxLen; i++) {
    const baseLine = baseLines[i] || '';
    const ourLine = ourLines[i] || '';
    const theirLine = theirLines[i] || '';

    const ourChanged = ourLine !== baseLine;
    const theirChanged = theirLine !== baseLine;

    if (ourChanged && theirChanged && ourLine !== theirLine) {
      conflicts.push({
        id: generateId(),
        position: { start: position, end: position + Math.max(ourLine.length, theirLine.length) },
        baseText: baseLine,
        ourText: ourLine,
        theirText: theirLine
      });
    }

    position += Math.max(baseLine.length, ourLine.length, theirLine.length) + 1;
  }

  return conflicts;
}

// Three-way merge (when no conflicts)
function threeWayMerge(base: string, ours: string, theirs: string): string {
  const baseLines = base.split('\n');
  const ourLines = ours.split('\n');
  const theirLines = theirs.split('\n');

  const result: string[] = [];
  const maxLen = Math.max(baseLines.length, ourLines.length, theirLines.length);

  for (let i = 0; i < maxLen; i++) {
    const baseLine = baseLines[i] || '';
    const ourLine = ourLines[i] || '';
    const theirLine = theirLines[i] || '';

    if (ourLine !== baseLine) {
      result.push(ourLine);
    } else if (theirLine !== baseLine) {
      result.push(theirLine);
    } else {
      result.push(baseLine);
    }
  }

  return result.join('\n');
}

// Create review request
export function createReviewRequest(
  document: Document,
  sourceVersionId: string,
  targetVersionId: string,
  title: string,
  description: string,
  requestedBy: string,
  reviewerIds: { userId: string; name: string }[]
): ReviewRequest {
  return {
    id: generateId(),
    documentId: document.id,
    sourceVersionId,
    targetVersionId,
    title,
    description,
    status: 'pending',
    requestedBy,
    reviewers: reviewerIds.map(r => ({
      userId: r.userId,
      name: r.name,
      status: 'pending'
    })),
    createdAt: new Date(),
    updatedAt: new Date(),
    comments: []
  };
}

// Get version history (revision log)
export function getVersionHistory(document: Document, versionId: string): Revision[] {
  const version = document.versions.find(v => v.id === versionId);
  if (!version) return [];

  const history: Revision[] = [];
  let current = document.revisions.find(r => r.id === version.headRevisionId);

  while (current) {
    history.push(current);
    current = document.revisions.find(r => r.id === current?.parentRevisionId);
  }

  return history;
}
