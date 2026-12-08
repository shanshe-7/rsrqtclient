<script context="module">
  import { writable } from "svelte/store";

  const toasts = writable([]);

  export function addToast(message, type = "success", duration = 3000) {
    const id = Date.now();
    toasts.update((all) => [...all, { id, message, type }]);

    if (duration) {
      setTimeout(() => {
        dismissToast(id);
      }, duration);
    }
  }

  export function dismissToast(id) {
    toasts.update((all) => all.filter((t) => t.id !== id));
  }
</script>

<script>
</script>

<!-- Toast container -->
<div class="toast-container fixed inset-x-4 top-4 z-50 grid gap-2 sm:left-auto sm:w-96">
  {#each $toasts as toast (toast.id)}
    <div
      class="panel page-enter border-l-4 p-4 shadow-lg {toast.type ===
      'success'
        ? 'border-l-[var(--link)]'
        : 'border-l-destructive text-destructive'}"
    >
      <div class="flex justify-between items-center">
        <div class="flex items-center gap-2">
          {#if toast.type === "success"}
            <!-- Success Icon -->
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="ui-icon h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
          {:else}
            <!-- Error Icon -->
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="ui-icon h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          {/if}
          <p role={toast.type === "success" ? "status" : "alert"} class="break-words text-sm font-medium">{toast.message}</p>
        </div>
        <button
          class="ml-3 min-h-11 min-w-11 rounded-md hover:bg-accent"
          aria-label="შეტყობინების დახურვა"
          on:click={() => dismissToast(toast.id)}
        >
          ✕
        </button>
      </div>
    </div>
  {/each}
</div>
