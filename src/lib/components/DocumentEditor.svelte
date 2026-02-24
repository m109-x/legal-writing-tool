<script lang="ts">
  import { getDocumentStore } from '../stores/document.svelte';

  const store = getDocumentStore();

  let content = $state('');
  let summary = $state('');
  let hasUnsavedChanges = $state(false);
  let showSaveDialog = $state(false);

  // Sync content when revision changes
  $effect(() => {
    if (store.currentRevision) {
      content = store.currentRevision.content;
      hasUnsavedChanges = false;
    }
  });

  function handleContentChange(e: Event) {
    const target = e.target as HTMLTextAreaElement;
    content = target.value;
    hasUnsavedChanges = content !== (store.currentRevision?.content || '');
  }

  function openSaveDialog() {
    showSaveDialog = true;
    summary = '';
  }

  function saveRevision() {
    if (!summary.trim()) return;
    store.saveNewRevision(content, summary);
    showSaveDialog = false;
    hasUnsavedChanges = false;
  }

  function cancelSave() {
    showSaveDialog = false;
  }

  // Word count
  const wordCount = $derived(content.split(/\s+/).filter(w => w).length);
</script>

<div class="editor-container">
  {#if store.currentDocument}
    <div class="editor-header">
      <h2>{store.currentDocument.title}</h2>
      <div class="header-meta">
        <span class="version-badge">
          Version: {store.currentVersion?.name || 'Unknown'}
        </span>
        <span class="word-count">{wordCount} words</span>
        {#if hasUnsavedChanges}
          <span class="unsaved-indicator">Unsaved changes</span>
        {/if}
      </div>
    </div>

    <div class="editor-toolbar">
      <button
        class="btn btn-primary"
        onclick={openSaveDialog}
        disabled={!hasUnsavedChanges}
      >
        Save Revision
      </button>
    </div>

    <textarea
      class="editor-textarea"
      value={content}
      oninput={handleContentChange}
      placeholder="Start drafting your document..."
    ></textarea>

    {#if showSaveDialog}
      <div class="modal-overlay" onclick={cancelSave}>
        <div class="modal" onclick={(e) => e.stopPropagation()}>
          <h3>Save Revision</h3>
          <p>Describe what changed in this revision:</p>
          <input
            type="text"
            class="input"
            bind:value={summary}
            placeholder="e.g., Added indemnification clause"
            onkeydown={(e) => e.key === 'Enter' && saveRevision()}
          />
          <div class="modal-actions">
            <button class="btn btn-secondary" onclick={cancelSave}>Cancel</button>
            <button class="btn btn-primary" onclick={saveRevision} disabled={!summary.trim()}>
              Save
            </button>
          </div>
        </div>
      </div>
    {/if}
  {:else}
    <div class="empty-state">
      <h3>No Document Selected</h3>
      <p>Select a document from the sidebar or create a new one.</p>
    </div>
  {/if}
</div>

<style>
  .editor-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #fff;
  }

  .editor-header {
    padding: 1rem 1.5rem;
    border-bottom: 1px solid #e5e7eb;
  }

  .editor-header h2 {
    margin: 0 0 0.5rem;
    font-size: 1.25rem;
    color: #111827;
  }

  .header-meta {
    display: flex;
    gap: 1rem;
    font-size: 0.875rem;
  }

  .version-badge {
    background: #dbeafe;
    color: #1e40af;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
  }

  .word-count {
    color: #6b7280;
  }

  .unsaved-indicator {
    color: #dc2626;
    font-weight: 500;
  }

  .editor-toolbar {
    padding: 0.75rem 1.5rem;
    border-bottom: 1px solid #e5e7eb;
    background: #f9fafb;
  }

  .editor-textarea {
    flex: 1;
    padding: 1.5rem;
    border: none;
    resize: none;
    font-family: 'Georgia', serif;
    font-size: 1rem;
    line-height: 1.75;
    color: #111827;
  }

  .editor-textarea:focus {
    outline: none;
  }

  .editor-textarea::placeholder {
    color: #9ca3af;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #6b7280;
  }

  .empty-state h3 {
    margin: 0 0 0.5rem;
    color: #374151;
  }

  .btn {
    padding: 0.5rem 1rem;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s;
  }

  .btn-primary {
    background: #2563eb;
    color: white;
    border: none;
  }

  .btn-primary:hover:not(:disabled) {
    background: #1d4ed8;
  }

  .btn-primary:disabled {
    background: #93c5fd;
    cursor: not-allowed;
  }

  .btn-secondary {
    background: #f3f4f6;
    color: #374151;
    border: 1px solid #d1d5db;
  }

  .btn-secondary:hover {
    background: #e5e7eb;
  }

  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
  }

  .modal {
    background: white;
    padding: 1.5rem;
    border-radius: 8px;
    width: 100%;
    max-width: 400px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  }

  .modal h3 {
    margin: 0 0 0.5rem;
  }

  .modal p {
    color: #6b7280;
    margin: 0 0 1rem;
  }

  .input {
    width: 100%;
    padding: 0.5rem 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.875rem;
    box-sizing: border-box;
  }

  .input:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-top: 1rem;
  }
</style>
