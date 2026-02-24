<script lang="ts">
  import { getDocumentStore } from '../stores/document.svelte';
  import type { Redline, Change } from '../types';

  const store = getDocumentStore();

  interface Props {
    oldRevisionId: string;
    newRevisionId: string;
    onClose: () => void;
  }

  let { oldRevisionId, newRevisionId, onClose }: Props = $props();

  const redline = $derived(store.getRedline(oldRevisionId, newRevisionId));

  const oldRevision = $derived(
    store.currentDocument?.revisions.find(r => r.id === oldRevisionId)
  );
  const newRevision = $derived(
    store.currentDocument?.revisions.find(r => r.id === newRevisionId)
  );

  // Render content with changes highlighted
  function renderRedlinedContent(): string {
    if (!redline || !newRevision) return '';

    let result = '';
    const newContent = newRevision.content;
    const changes = [...redline.changes].sort((a, b) => a.position.start - b.position.start);

    let currentPos = 0;

    for (const change of changes) {
      // Add unchanged text before this change
      if (change.position.start > currentPos) {
        // We need to handle this differently since positions are relative
      }

      if (change.type === 'deletion' && change.oldText) {
        result += `<del class="redline-del">${escapeHtml(change.oldText)}</del>`;
      } else if (change.type === 'addition' && change.newText) {
        result += `<ins class="redline-ins">${escapeHtml(change.newText)}</ins>`;
      }
    }

    // Simple approach: show old with deletions, then new with additions
    return result || newContent;
  }

  function escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Calculate stats
  const stats = $derived(() => {
    if (!redline) return { additions: 0, deletions: 0 };
    let additions = 0;
    let deletions = 0;
    for (const change of redline.changes) {
      if (change.type === 'addition') additions++;
      if (change.type === 'deletion') deletions++;
    }
    return { additions, deletions };
  });

  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(date);
  }
</script>

<div class="redline-overlay">
  <div class="redline-panel">
    <div class="redline-header">
      <div class="header-left">
        <h2>Redline Comparison</h2>
        <div class="comparison-info">
          <span class="revision-label">
            <strong>From:</strong> {oldRevision?.summary}
            <small>({formatDate(oldRevision?.createdAt || new Date())})</small>
          </span>
          <span class="arrow">→</span>
          <span class="revision-label">
            <strong>To:</strong> {newRevision?.summary}
            <small>({formatDate(newRevision?.createdAt || new Date())})</small>
          </span>
        </div>
      </div>
      <button class="btn-close" onclick={onClose}>×</button>
    </div>

    <div class="redline-stats">
      <span class="stat stat-add">+{stats().additions} additions</span>
      <span class="stat stat-del">-{stats().deletions} deletions</span>
    </div>

    <div class="redline-content">
      <div class="side-by-side">
        <div class="pane pane-old">
          <div class="pane-header">Previous Version</div>
          <div class="pane-content">
            {#each (oldRevision?.content || '').split('\n') as line}
              <p>{line || '\u00A0'}</p>
            {/each}
          </div>
        </div>
        <div class="pane pane-new">
          <div class="pane-header">Current Version</div>
          <div class="pane-content">
            {#each (newRevision?.content || '').split('\n') as line, i}
              {@const oldLine = (oldRevision?.content || '').split('\n')[i] || ''}
              <p class:changed={line !== oldLine}>
                {#if line !== oldLine && oldLine}
                  <del class="redline-del">{oldLine}</del>
                  <ins class="redline-ins">{line || '\u00A0'}</ins>
                {:else if line !== oldLine}
                  <ins class="redline-ins">{line || '\u00A0'}</ins>
                {:else}
                  {line || '\u00A0'}
                {/if}
              </p>
            {/each}
          </div>
        </div>
      </div>
    </div>

    <div class="redline-legend">
      <span class="legend-item">
        <span class="legend-color legend-del"></span>
        Deleted text
      </span>
      <span class="legend-item">
        <span class="legend-color legend-ins"></span>
        Added text
      </span>
    </div>
  </div>
</div>

<style>
  .redline-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    padding: 2rem;
  }

  .redline-panel {
    background: white;
    border-radius: 12px;
    width: 100%;
    max-width: 1200px;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  }

  .redline-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 1.5rem;
    border-bottom: 1px solid #e5e7eb;
  }

  .header-left h2 {
    margin: 0 0 0.5rem;
    font-size: 1.25rem;
    color: #111827;
  }

  .comparison-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    color: #6b7280;
  }

  .revision-label small {
    color: #9ca3af;
  }

  .arrow {
    color: #9ca3af;
  }

  .btn-close {
    width: 32px;
    height: 32px;
    border: none;
    background: #f3f4f6;
    border-radius: 6px;
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
    color: #6b7280;
  }

  .btn-close:hover {
    background: #e5e7eb;
  }

  .redline-stats {
    display: flex;
    gap: 1rem;
    padding: 0.75rem 1.5rem;
    background: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
  }

  .stat {
    font-size: 0.875rem;
    font-weight: 500;
  }

  .stat-add {
    color: #059669;
  }

  .stat-del {
    color: #dc2626;
  }

  .redline-content {
    flex: 1;
    overflow: hidden;
  }

  .side-by-side {
    display: grid;
    grid-template-columns: 1fr 1fr;
    height: 100%;
  }

  .pane {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .pane-old {
    border-right: 1px solid #e5e7eb;
  }

  .pane-header {
    padding: 0.75rem 1rem;
    background: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #6b7280;
    font-weight: 600;
  }

  .pane-content {
    flex: 1;
    overflow-y: auto;
    padding: 1rem 1.5rem;
    font-family: 'Georgia', serif;
    font-size: 0.9375rem;
    line-height: 1.75;
  }

  .pane-content p {
    margin: 0 0 0.5rem;
    min-height: 1.75em;
  }

  .pane-content p.changed {
    background: #fef9c3;
    margin-left: -0.5rem;
    margin-right: -0.5rem;
    padding-left: 0.5rem;
    padding-right: 0.5rem;
  }

  :global(.redline-del) {
    background: #fee2e2;
    color: #991b1b;
    text-decoration: line-through;
  }

  :global(.redline-ins) {
    background: #dcfce7;
    color: #166534;
    text-decoration: none;
  }

  .redline-legend {
    display: flex;
    gap: 1.5rem;
    padding: 0.75rem 1.5rem;
    border-top: 1px solid #e5e7eb;
    background: #f9fafb;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.75rem;
    color: #6b7280;
  }

  .legend-color {
    width: 12px;
    height: 12px;
    border-radius: 2px;
  }

  .legend-del {
    background: #fee2e2;
    border: 1px solid #fca5a5;
  }

  .legend-ins {
    background: #dcfce7;
    border: 1px solid #86efac;
  }
</style>
