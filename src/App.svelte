<script lang="ts">
  import Sidebar from './lib/components/Sidebar.svelte';
  import DocumentEditor from './lib/components/DocumentEditor.svelte';
  import VersionHistory from './lib/components/VersionHistory.svelte';
  import VersionSelector from './lib/components/VersionSelector.svelte';
  import RedlineView from './lib/components/RedlineView.svelte';
  import { getDocumentStore } from './lib/stores/document.svelte';

  const store = getDocumentStore();

  let showRedline = $state(false);
  let redlineOldId = $state('');
  let redlineNewId = $state('');
  let activeRightPanel = $state<'history' | 'versions'>('history');

  function handleCompare(oldId: string, newId: string) {
    redlineOldId = oldId;
    redlineNewId = newId;
    showRedline = true;
  }

  function closeRedline() {
    showRedline = false;
    redlineOldId = '';
    redlineNewId = '';
  }
</script>

<div class="app">
  <Sidebar />

  <main class="main-content">
    {#if store.currentDocument}
      <div class="content-layout">
        <div class="editor-pane">
          <DocumentEditor />
        </div>

        <div class="right-panel">
          <div class="panel-tabs">
            <button
              class="tab"
              class:active={activeRightPanel === 'history'}
              onclick={() => activeRightPanel = 'history'}
            >
              History
            </button>
            <button
              class="tab"
              class:active={activeRightPanel === 'versions'}
              onclick={() => activeRightPanel = 'versions'}
            >
              Versions
            </button>
          </div>

          {#if activeRightPanel === 'history'}
            <VersionHistory onCompare={handleCompare} />
          {:else}
            <VersionSelector />
          {/if}
        </div>
      </div>
    {:else}
      <div class="welcome">
        <div class="welcome-content">
          <h1>Welcome to Legal Draft</h1>
          <p class="subtitle">Git-like version control for legal documents</p>

          <div class="features">
            <div class="feature">
              <span class="feature-icon">📝</span>
              <div>
                <h3>Save Revisions</h3>
                <p>Track every change with descriptive summaries</p>
              </div>
            </div>
            <div class="feature">
              <span class="feature-icon">🔀</span>
              <div>
                <h3>Create Versions</h3>
                <p>Branch off alternative drafts without losing work</p>
              </div>
            </div>
            <div class="feature">
              <span class="feature-icon">📊</span>
              <div>
                <h3>Redline Compare</h3>
                <p>See exactly what changed between any two revisions</p>
              </div>
            </div>
            <div class="feature">
              <span class="feature-icon">✅</span>
              <div>
                <h3>Accept Changes</h3>
                <p>Merge versions together when ready</p>
              </div>
            </div>
          </div>

          <div class="getting-started">
            <h2>Getting Started</h2>
            <ol>
              <li>Create a <strong>Matter</strong> (your case or project)</li>
              <li>Add a <strong>Document</strong> to the matter</li>
              <li>Start writing and <strong>Save Revisions</strong> as you go</li>
              <li>Create <strong>Versions</strong> for alternative drafts</li>
              <li>Use <strong>Redline</strong> to compare changes</li>
            </ol>
          </div>

          <div class="terminology">
            <h2>Lawyer-Friendly Terms</h2>
            <table>
              <thead>
                <tr>
                  <th>Legal Draft</th>
                  <th>Git Equivalent</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Matter</td><td>Repository</td></tr>
                <tr><td>Version</td><td>Branch</td></tr>
                <tr><td>Revision</td><td>Commit</td></tr>
                <tr><td>Redline</td><td>Diff</td></tr>
                <tr><td>Accept Changes</td><td>Merge</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    {/if}
  </main>

  {#if showRedline}
    <RedlineView
      oldRevisionId={redlineOldId}
      newRevisionId={redlineNewId}
      onClose={closeRedline}
    />
  {/if}
</div>

<style>
  :global(*) {
    box-sizing: border-box;
  }

  :global(body) {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .app {
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  .main-content {
    flex: 1;
    display: flex;
    overflow: hidden;
    background: #f3f4f6;
  }

  .content-layout {
    display: flex;
    width: 100%;
    height: 100%;
  }

  .editor-pane {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .right-panel {
    width: 320px;
    display: flex;
    flex-direction: column;
    background: #f9fafb;
    border-left: 1px solid #e5e7eb;
  }

  .panel-tabs {
    display: flex;
    background: white;
    border-bottom: 1px solid #e5e7eb;
  }

  .tab {
    flex: 1;
    padding: 0.75rem;
    border: none;
    background: transparent;
    font-size: 0.875rem;
    font-weight: 500;
    color: #6b7280;
    cursor: pointer;
    border-bottom: 2px solid transparent;
  }

  .tab:hover {
    color: #374151;
  }

  .tab.active {
    color: #2563eb;
    border-bottom-color: #2563eb;
  }

  .welcome {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    overflow-y: auto;
  }

  .welcome-content {
    max-width: 700px;
    text-align: center;
  }

  .welcome h1 {
    margin: 0;
    font-size: 2.5rem;
    color: #111827;
  }

  .subtitle {
    margin: 0.5rem 0 2rem;
    font-size: 1.25rem;
    color: #6b7280;
  }

  .features {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
    text-align: left;
    margin-bottom: 2rem;
  }

  .feature {
    display: flex;
    gap: 1rem;
    padding: 1rem;
    background: white;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
  }

  .feature-icon {
    font-size: 1.5rem;
  }

  .feature h3 {
    margin: 0 0 0.25rem;
    font-size: 1rem;
    color: #111827;
  }

  .feature p {
    margin: 0;
    font-size: 0.875rem;
    color: #6b7280;
  }

  .getting-started,
  .terminology {
    text-align: left;
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
    margin-bottom: 1.5rem;
  }

  .getting-started h2,
  .terminology h2 {
    margin: 0 0 1rem;
    font-size: 1.125rem;
    color: #111827;
  }

  .getting-started ol {
    margin: 0;
    padding-left: 1.5rem;
  }

  .getting-started li {
    margin-bottom: 0.5rem;
    color: #374151;
  }

  .terminology table {
    width: 100%;
    border-collapse: collapse;
  }

  .terminology th,
  .terminology td {
    padding: 0.5rem;
    text-align: left;
    border-bottom: 1px solid #e5e7eb;
  }

  .terminology th {
    font-weight: 600;
    color: #374151;
    font-size: 0.875rem;
  }

  .terminology td {
    color: #6b7280;
    font-size: 0.875rem;
  }
</style>
