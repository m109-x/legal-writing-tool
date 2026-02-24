<script lang="ts">
  import { getDocumentStore } from '../stores/document.svelte';
  import type { Revision } from '../types';

  const store = getDocumentStore();

  interface Props {
    onCompare?: (oldId: string, newId: string) => void;
  }

  let { onCompare }: Props = $props();

  let compareMode = $state(false);
  let selectedForCompare = $state<string | null>(null);

  const history = $derived(store.getRevisionHistory());

  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(date);
  }

  function selectRevision(revision: Revision) {
    if (compareMode) {
      if (selectedForCompare && selectedForCompare !== revision.id) {
        // Determine which is older
        const selectedIdx = history.findIndex(r => r.id === selectedForCompare);
        const clickedIdx = history.findIndex(r => r.id === revision.id);

        if (selectedIdx > clickedIdx) {
          onCompare?.(revision.id, selectedForCompare);
        } else {
          onCompare?.(selectedForCompare, revision.id);
        }

        compareMode = false;
        selectedForCompare = null;
      } else {
        selectedForCompare = revision.id;
      }
    } else {
      store.selectRevision(revision.id);
    }
  }

  function toggleCompareMode() {
    compareMode = !compareMode;
    if (!compareMode) {
      selectedForCompare = null;
    }
  }
</script>

<div class="history-panel">
  <div class="panel-header">
    <h3>Revision History</h3>
    <button
      class="btn-compare"
      class:active={compareMode}
      onclick={toggleCompareMode}
    >
      {compareMode ? 'Cancel' : 'Compare'}
    </button>
  </div>

  {#if compareMode}
    <div class="compare-hint">
      {#if selectedForCompare}
        Select another revision to compare
      {:else}
        Select two revisions to redline
      {/if}
    </div>
  {/if}

  <div class="revision-list">
    {#each history as revision, i (revision.id)}
      <button
        class="revision-item"
        class:selected={revision.id === store.selectedRevisionId}
        class:compare-selected={revision.id === selectedForCompare}
        onclick={() => selectRevision(revision)}
      >
        <div class="revision-main">
          <span class="revision-summary">{revision.summary}</span>
          <span class="revision-date">{formatDate(revision.createdAt)}</span>
        </div>
        <div class="revision-meta">
          <span class="revision-stats">
            {#if revision.metadata.changeStats.additions > 0}
              <span class="stat-add">+{revision.metadata.changeStats.additions}</span>
            {/if}
            {#if revision.metadata.changeStats.deletions > 0}
              <span class="stat-del">-{revision.metadata.changeStats.deletions}</span>
            {/if}
          </span>
          {#if i === 0}
            <span class="current-badge">Current</span>
          {/if}
        </div>
      </button>
    {:else}
      <div class="empty-history">
        No revisions yet. Start writing and save your first revision.
      </div>
    {/each}
  </div>
</div>

<style>
  .history-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #f9fafb;
    border-left: 1px solid #e5e7eb;
  }

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    border-bottom: 1px solid #e5e7eb;
    background: white;
  }

  .panel-header h3 {
    margin: 0;
    font-size: 0.875rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #6b7280;
  }

  .btn-compare {
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    background: white;
    border: 1px solid #d1d5db;
    border-radius: 4px;
    cursor: pointer;
  }

  .btn-compare:hover {
    background: #f3f4f6;
  }

  .btn-compare.active {
    background: #fef3c7;
    border-color: #f59e0b;
    color: #92400e;
  }

  .compare-hint {
    padding: 0.5rem 1rem;
    background: #fef3c7;
    color: #92400e;
    font-size: 0.75rem;
    text-align: center;
  }

  .revision-list {
    flex: 1;
    overflow-y: auto;
    padding: 0.5rem;
  }

  .revision-item {
    display: block;
    width: 100%;
    padding: 0.75rem;
    margin-bottom: 0.25rem;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    text-align: left;
    cursor: pointer;
    transition: all 0.15s;
  }

  .revision-item:hover {
    border-color: #93c5fd;
  }

  .revision-item.selected {
    border-color: #2563eb;
    background: #eff6ff;
  }

  .revision-item.compare-selected {
    border-color: #f59e0b;
    background: #fffbeb;
  }

  .revision-main {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 0.25rem;
  }

  .revision-summary {
    font-size: 0.875rem;
    color: #111827;
    font-weight: 500;
  }

  .revision-date {
    font-size: 0.75rem;
    color: #9ca3af;
    white-space: nowrap;
  }

  .revision-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .revision-stats {
    font-size: 0.75rem;
    font-family: monospace;
  }

  .stat-add {
    color: #059669;
  }

  .stat-del {
    color: #dc2626;
    margin-left: 0.5rem;
  }

  .current-badge {
    font-size: 0.625rem;
    text-transform: uppercase;
    background: #dbeafe;
    color: #1e40af;
    padding: 0.125rem 0.375rem;
    border-radius: 3px;
  }

  .empty-history {
    padding: 2rem 1rem;
    text-align: center;
    color: #9ca3af;
    font-size: 0.875rem;
  }
</style>
