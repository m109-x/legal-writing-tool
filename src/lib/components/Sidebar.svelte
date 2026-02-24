<script lang="ts">
  import { getDocumentStore } from '../stores/document.svelte';

  const store = getDocumentStore();

  let showNewMatter = $state(false);
  let showNewDocument = $state(false);
  let newMatterName = $state('');
  let newDocumentTitle = $state('');

  function createMatter() {
    if (!newMatterName.trim()) return;
    const matter = store.createMatter(newMatterName, '');
    store.selectMatter(matter.id);
    newMatterName = '';
    showNewMatter = false;
  }

  function createDocument() {
    if (!newDocumentTitle.trim() || !store.selectedMatterId) return;
    store.createNewDocument(newDocumentTitle, store.selectedMatterId);
    newDocumentTitle = '';
    showNewDocument = false;
  }
</script>

<aside class="sidebar">
  <div class="sidebar-header">
    <h1>Legal Draft</h1>
    <p class="tagline">Version control for lawyers</p>
  </div>

  <div class="sidebar-section">
    <div class="section-header">
      <h2>Matters</h2>
      <button class="btn-add" onclick={() => showNewMatter = true}>+</button>
    </div>

    {#if showNewMatter}
      <div class="inline-form">
        <input
          type="text"
          class="input-sm"
          placeholder="Matter name..."
          bind:value={newMatterName}
          onkeydown={(e) => e.key === 'Enter' && createMatter()}
        />
        <button class="btn-sm btn-primary" onclick={createMatter}>Add</button>
        <button class="btn-sm" onclick={() => showNewMatter = false}>×</button>
      </div>
    {/if}

    <ul class="item-list">
      {#each store.matters as matter (matter.id)}
        <li>
          <button
            class="item-btn"
            class:selected={matter.id === store.selectedMatterId}
            onclick={() => store.selectMatter(matter.id)}
          >
            <span class="item-icon">📁</span>
            <span class="item-name">{matter.name}</span>
          </button>
        </li>
      {:else}
        <li class="empty-message">No matters yet</li>
      {/each}
    </ul>
  </div>

  {#if store.currentMatter}
    <div class="sidebar-section">
      <div class="section-header">
        <h2>Documents</h2>
        <button class="btn-add" onclick={() => showNewDocument = true}>+</button>
      </div>

      {#if showNewDocument}
        <div class="inline-form">
          <input
            type="text"
            class="input-sm"
            placeholder="Document title..."
            bind:value={newDocumentTitle}
            onkeydown={(e) => e.key === 'Enter' && createDocument()}
          />
          <button class="btn-sm btn-primary" onclick={createDocument}>Add</button>
          <button class="btn-sm" onclick={() => showNewDocument = false}>×</button>
        </div>
      {/if}

      <ul class="item-list">
        {#each store.matterDocuments as doc (doc.id)}
          <li>
            <button
              class="item-btn"
              class:selected={doc.id === store.selectedDocumentId}
              onclick={() => store.selectDocument(doc.id)}
            >
              <span class="item-icon">📄</span>
              <span class="item-name">{doc.title}</span>
              <span class="item-meta">
                {doc.versions.length} version{doc.versions.length !== 1 ? 's' : ''}
              </span>
            </button>
          </li>
        {:else}
          <li class="empty-message">No documents in this matter</li>
        {/each}
      </ul>
    </div>
  {/if}

  <div class="sidebar-footer">
    <button class="btn-reset" onclick={() => store.clearAll()}>
      Reset Demo Data
    </button>
  </div>
</aside>

<style>
  .sidebar {
    width: 280px;
    background: #1f2937;
    color: white;
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .sidebar-header {
    padding: 1.5rem;
    border-bottom: 1px solid #374151;
  }

  .sidebar-header h1 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 700;
  }

  .tagline {
    margin: 0.25rem 0 0;
    font-size: 0.75rem;
    color: #9ca3af;
  }

  .sidebar-section {
    padding: 1rem;
    border-bottom: 1px solid #374151;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.75rem;
  }

  .section-header h2 {
    margin: 0;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #9ca3af;
  }

  .btn-add {
    width: 24px;
    height: 24px;
    border: none;
    background: #374151;
    color: #9ca3af;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    line-height: 1;
  }

  .btn-add:hover {
    background: #4b5563;
    color: white;
  }

  .inline-form {
    display: flex;
    gap: 0.25rem;
    margin-bottom: 0.5rem;
  }

  .input-sm {
    flex: 1;
    padding: 0.375rem 0.5rem;
    border: 1px solid #4b5563;
    border-radius: 4px;
    background: #374151;
    color: white;
    font-size: 0.75rem;
  }

  .input-sm:focus {
    outline: none;
    border-color: #60a5fa;
  }

  .btn-sm {
    padding: 0.375rem 0.5rem;
    border: none;
    border-radius: 4px;
    font-size: 0.75rem;
    cursor: pointer;
    background: #4b5563;
    color: white;
  }

  .btn-sm:hover {
    background: #6b7280;
  }

  .btn-sm.btn-primary {
    background: #2563eb;
  }

  .btn-sm.btn-primary:hover {
    background: #1d4ed8;
  }

  .item-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .item-btn {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    border: none;
    background: transparent;
    color: #d1d5db;
    border-radius: 6px;
    cursor: pointer;
    text-align: left;
    font-size: 0.875rem;
  }

  .item-btn:hover {
    background: #374151;
  }

  .item-btn.selected {
    background: #2563eb;
    color: white;
  }

  .item-icon {
    font-size: 1rem;
  }

  .item-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .item-meta {
    font-size: 0.625rem;
    color: #9ca3af;
    background: #374151;
    padding: 0.125rem 0.375rem;
    border-radius: 3px;
  }

  .item-btn.selected .item-meta {
    background: rgba(255, 255, 255, 0.2);
    color: white;
  }

  .empty-message {
    padding: 0.5rem 0.75rem;
    color: #6b7280;
    font-size: 0.75rem;
    font-style: italic;
  }

  .sidebar-footer {
    margin-top: auto;
    padding: 1rem;
    border-top: 1px solid #374151;
  }

  .btn-reset {
    width: 100%;
    padding: 0.5rem;
    border: 1px solid #4b5563;
    background: transparent;
    color: #9ca3af;
    border-radius: 6px;
    font-size: 0.75rem;
    cursor: pointer;
  }

  .btn-reset:hover {
    background: #374151;
    color: white;
  }
</style>
