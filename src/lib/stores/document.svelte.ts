// Document store using Svelte 5 runes pattern
import type { Document, Version, Revision, Matter, User, ReviewRequest } from '../types';
import {
  createDocument,
  saveRevision,
  createVersion,
  generateRedline,
  mergeVersions,
  getVersionHistory,
  generateId
} from '../services/versioning';

// Storage keys
const STORAGE_KEYS = {
  MATTERS: 'legal-tool-matters',
  DOCUMENTS: 'legal-tool-documents',
  USER: 'legal-tool-user',
  REVIEWS: 'legal-tool-reviews'
};

// Default user
const defaultUser: User = {
  id: generateId(),
  name: 'Demo User',
  email: 'demo@example.com',
  role: 'attorney'
};

// Load from localStorage
function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Convert date strings back to Date objects
      return reviveDates(parsed) as T;
    }
  } catch (e) {
    console.error('Error loading from storage:', e);
  }
  return fallback;
}

// Save to localStorage
function saveToStorage<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Error saving to storage:', e);
  }
}

// Revive Date objects from JSON
function reviveDates(obj: unknown): unknown {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(reviveDates);

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
      result[key] = new Date(value);
    } else if (typeof value === 'object') {
      result[key] = reviveDates(value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

// Create reactive store - using .svelte.ts extension for runes support
class DocumentStore {
  matters = $state<Matter[]>(loadFromStorage(STORAGE_KEYS.MATTERS, []));
  documents = $state<Document[]>(loadFromStorage(STORAGE_KEYS.DOCUMENTS, []));
  reviews = $state<ReviewRequest[]>(loadFromStorage(STORAGE_KEYS.REVIEWS, []));
  currentUser = $state<User>(loadFromStorage(STORAGE_KEYS.USER, defaultUser));
  selectedMatterId = $state<string | null>(null);
  selectedDocumentId = $state<string | null>(null);
  selectedVersionId = $state<string | null>(null);
  selectedRevisionId = $state<string | null>(null);

  // Derived state
  currentMatter = $derived(this.matters.find(m => m.id === this.selectedMatterId) || null);
  currentDocument = $derived(this.documents.find(d => d.id === this.selectedDocumentId) || null);
  currentVersion = $derived(
    this.currentDocument?.versions.find(v => v.id === this.selectedVersionId) || null
  );
  currentRevision = $derived(
    this.currentDocument?.revisions.find(r => r.id === this.selectedRevisionId) || null
  );
  matterDocuments = $derived(
    this.selectedMatterId ? this.documents.filter(d => d.matterId === this.selectedMatterId) : []
  );

  constructor() {
    // Auto-save to localStorage using effects
    $effect(() => {
      saveToStorage(STORAGE_KEYS.MATTERS, this.matters);
    });
    $effect(() => {
      saveToStorage(STORAGE_KEYS.DOCUMENTS, this.documents);
    });
    $effect(() => {
      saveToStorage(STORAGE_KEYS.REVIEWS, this.reviews);
    });
    $effect(() => {
      saveToStorage(STORAGE_KEYS.USER, this.currentUser);
    });
  }

  // Matter operations
  createMatter(name: string, description: string) {
    const matter: Matter = {
      id: generateId(),
      name,
      description,
      createdAt: new Date(),
      updatedAt: new Date(),
      documents: []
    };
    this.matters = [...this.matters, matter];
    return matter;
  }

  selectMatter(id: string | null) {
    this.selectedMatterId = id;
    this.selectedDocumentId = null;
    this.selectedVersionId = null;
    this.selectedRevisionId = null;
  }

  // Document operations
  createNewDocument(title: string, matterId: string) {
    const doc = createDocument(title, matterId, this.currentUser.id);
    this.documents = [...this.documents, doc];
    this.selectedDocumentId = doc.id;
    this.selectedVersionId = doc.currentVersionId;
    this.selectedRevisionId = doc.versions[0].headRevisionId;
    return doc;
  }

  selectDocument(id: string | null) {
    this.selectedDocumentId = id;
    const doc = this.documents.find(d => d.id === id);
    if (doc) {
      this.selectedVersionId = doc.currentVersionId;
      const version = doc.versions.find(v => v.id === doc.currentVersionId);
      this.selectedRevisionId = version?.headRevisionId || null;
    } else {
      this.selectedVersionId = null;
      this.selectedRevisionId = null;
    }
  }

  // Version operations (branching)
  createNewVersion(name: string, description: string) {
    if (!this.currentDocument || !this.selectedVersionId) return null;

    const { document: updated, version } = createVersion(
      this.currentDocument,
      name,
      description,
      this.selectedVersionId,
      this.currentUser.id
    );

    this.documents = this.documents.map(d => d.id === updated.id ? updated : d);
    this.selectedVersionId = version.id;
    this.selectedRevisionId = version.headRevisionId;
    return version;
  }

  selectVersion(id: string | null) {
    this.selectedVersionId = id;
    if (id && this.currentDocument) {
      const version = this.currentDocument.versions.find(v => v.id === id);
      this.selectedRevisionId = version?.headRevisionId || null;
    } else {
      this.selectedRevisionId = null;
    }
  }

  // Revision operations (saving)
  saveNewRevision(content: string, summary: string) {
    if (!this.currentDocument || !this.selectedVersionId) return null;

    const { document: updated, revision } = saveRevision(
      this.currentDocument,
      this.selectedVersionId,
      content,
      summary,
      this.currentUser.id
    );

    this.documents = this.documents.map(d => d.id === updated.id ? updated : d);
    this.selectedRevisionId = revision.id;
    return revision;
  }

  selectRevision(id: string | null) {
    this.selectedRevisionId = id;
  }

  // Get revision history for current version
  getRevisionHistory() {
    if (!this.currentDocument || !this.selectedVersionId) return [];
    return getVersionHistory(this.currentDocument, this.selectedVersionId);
  }

  // Generate redline between two revisions
  getRedline(oldRevisionId: string, newRevisionId: string) {
    if (!this.currentDocument) return null;

    const oldRevision = this.currentDocument.revisions.find(r => r.id === oldRevisionId);
    const newRevision = this.currentDocument.revisions.find(r => r.id === newRevisionId);

    if (!oldRevision || !newRevision) return null;

    return generateRedline(
      oldRevision.content,
      newRevision.content,
      oldRevisionId,
      newRevisionId
    );
  }

  // Merge versions
  mergeIntoVersion(sourceVersionId: string, targetVersionId: string) {
    if (!this.currentDocument) return { success: false, conflicts: [] };

    const result = mergeVersions(
      this.currentDocument,
      sourceVersionId,
      targetVersionId,
      this.currentUser.id
    );

    if (result.conflicts.length === 0) {
      this.documents = this.documents.map(d => d.id === result.document.id ? result.document : d);
      return { success: true, conflicts: [] };
    }

    return { success: false, conflicts: result.conflicts };
  }

  // Clear all data (for demo reset)
  clearAll() {
    this.matters = [];
    this.documents = [];
    this.reviews = [];
    this.selectedMatterId = null;
    this.selectedDocumentId = null;
    this.selectedVersionId = null;
    this.selectedRevisionId = null;
  }
}

// Singleton store instance
let storeInstance: DocumentStore | null = null;

export function getDocumentStore() {
  if (!storeInstance) {
    storeInstance = new DocumentStore();
  }
  return storeInstance;
}
