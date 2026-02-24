<script lang="ts">
  import { getDocumentStore } from '../stores/document.svelte';

  const store = getDocumentStore();

  let showNewVersion = $state(false);
  let newVersionName = $state('');
  let newVersionDesc = $state('');

  function createVersion() {
    if (!newVersionName.trim()) return;
    store.createNewVersion(newVersionName, newVersionDesc);
    newVersionName = '';
    newVersionDesc = '';
    showNewVersion = false;
  }
</script>

{#if store.currentDocument}
  <div class="version-selector">
    <div class="selector-header">
      <h3>Versions</h3>
      <button class="btn-new" onclick={() => showNewVersion = true}>
        + New Version
      </button>
    </div>

    {#if showNewVersion}
      <div class="new-version-form">
        <input
          type="text"
          class="input"
          placeholder="Version name (e.g., 'Client Review')"
          bind:value={newVersionName}
        />
        <input
          type="text"
          class="input"
          placeholder="Description (optional)"
          bind:value={newVersionDesc}
        />
        <div class="form-actions">
          <button class="btn btn-secondary" onclick={() => showNewVersion = false}>
            Cancel
          </button>
          <button class="btn btn-primary" onclick={createVersion}>
            Create
          </button>
        </div>
      </div>
    {/if}

    <div class="version-list">
      {#each store.currentDocument.versions as version (version.id)}
        <button
          class="version-item"
          class:selected={version.id === store.selectedVersionId}
          class:main={version.isMain}
          onclick={() => store.selectVersion(version.id)}
        >
          <div class="version-info">
            <span class="version-name">
              {version.name}
              {#if version.isMain}
                <span class="main-badge">Main</span>
              {/if}
            </span>
            {#if version.description}
              <span class="version-desc">{version.description}</span>
            {/if}
          </div>
          <span class="version-arrow">→</span>
        </button>
      {/each}
    </div>

    {#if store.currentDocument.versions.length > 1}
      <div class="merge-section">
        <h4>Accept Changes</h4>
        <p class="merge-hint">
          Merge changes from another version into the current version.
        </p>
        <!-- Merge UI would go here -->
      </div>
    {/if}
  </div>
{/if}

<style>
  .version-selector {
    padding: 1rem;
    background: #f9fafb;
    border-left: 1px solid #e5e7eb;
  }

  .selector-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }

  .selector-header h3 {
    margin: 0;
    font-size: 0.875rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #6b7280;
  }

  .btn-new {
    padding: 0.375rem 0.75rem;
    background: #2563eb;
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 0.75rem;
    cursor: pointer;
  }

  .btn-new:hover {
    background: #1d4ed8;
  }

  .new-version-form {
    background: white;
    padding: 1rem;
    border-radius: 8px;
    border: 1px solid #e5e7eb;
    margin-bottom: 1rem;
  }

  .input {
    width: 100%;
    padding: 0.5rem 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.875rem;
    margin-bottom: 0.5rem;
    box-sizing: border-box;
  }

  .input:focus {
    outline: none;
    border-color: #2563eb;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-top: 0.5rem;
  }

  .btn {
    padding: 0.375rem 0.75rem;
    border-radius: 4px;
    font-size: 0.75rem;
    cursor: pointer;
  }

  .btn-primary {
    background: #2563eb;
    color: white;
    border: none;
  }

  .btn-secondary {
    background: white;
    color: #374151;
    border: 1px solid #d1d5db;
  }

  .version-list {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .version-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    cursor: pointer;
    text-align: left;
    width: 100%;
  }

  .version-item:hover {
    border-color: #93c5fd;
  }

  .version-item.selected {
    border-color: #2563eb;
    background: #eff6ff;
  }

  .version-info {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }

  .version-name {
    font-size: 0.875rem;
    font-weight: 500;
    color: #111827;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .main-badge {
    font-size: 0.625rem;
    background: #dbeafe;
    color: #1e40af;
    padding: 0.125rem 0.375rem;
    border-radius: 3px;
    font-weight: 600;
  }

  .version-desc {
    font-size: 0.75rem;
    color: #6b7280;
  }

  .version-arrow {
    color: #9ca3af;
  }

  .version-item.selected .version-arrow {
    color: #2563eb;
  }

  .merge-section {
    margin-top: 1.5rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;
  }

  .merge-section h4 {
    margin: 0 0 0.25rem;
    font-size: 0.75rem;
    color: #374151;
  }

  .merge-hint {
    margin: 0;
    font-size: 0.75rem;
    color: #9ca3af;
  }
</style>
