<script lang="js">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import BookOpen from "@lucide/svelte/icons/book-open";
  import DeleteIcon from "#lib/components/delete/Delete.svelte";
  import Dialog from "#lib/components/dialog/Dialog.svelte";
  import { Button } from "#lib/components/ui/button/index.js";
  import { getAuthState } from "#lib/auth/index.js";
  import { api } from "#lib/api/index.js";
  import { addToast } from "#lib/components/toast/Toast.svelte";
  import { goto } from "$app/navigation";
  import { PUBLIC_BASE_URL } from "$app/env/public";

  const { user } = getAuthState();

  export let tournament;
  let open = false;
  let isSubmitting = false;

  function handleToggleDialog() {
    open = !open;
  }
  async function handleDelete(event) {
    event.preventDefault();
    try {
      isSubmitting = true;

      await api.delete(
        `${PUBLIC_BASE_URL}/protected/tournament/${tournament?.id}`
      );

      await goto("/", { refreshAll: true });
      addToast("ტურნირი წაიშალა", "success");
    } catch (error) {
      handleToggleDialog();
      addToast(error?.error || error?.statusText, "error");
    } finally {
      isSubmitting = false;
    }
  }
</script>

<div class="flex min-w-0 items-center gap-2 px-3 py-2 sm:px-5">
  <a href={`/tournament/${tournament.id}`} class="group flex min-h-[4.5rem] min-w-0 flex-1 items-center gap-4 rounded-md px-2 py-2 hover:bg-muted sm:px-3">
    <span class="grid size-10 shrink-0 place-items-center rounded-md bg-secondary text-[var(--link)]">
      <BookOpen size={19} aria-hidden="true" />
    </span>
    <div class="min-w-0 flex-1">
      <p class="break-words font-semibold group-hover:underline">{tournament.name}</p>
      {#if tournament.date}
        <time class="text-sm text-muted-foreground" datetime={tournament.date.slice(0, 10)}>{tournament.date.slice(0, 10)}</time>
      {/if}
    </div>
    <ArrowRight size={18} class="shrink-0 text-[var(--link)]" aria-hidden="true" />
  </a>
  {#if user?.id === Number(tournament?.uploader_id)}
    <Dialog bind:open title="ტურნირის წაშლა">
      <span slot="trigger">
        <DeleteIcon size={20} cursorState={"pointer"} />
        <span class="sr-only">ტურნირის წაშლა</span>
      </span>
      <p>
        დარწმუნებული ხართ რომ გსურთ წაშალოთ ტურნირი: <strong
          >{tournament?.name}</strong
        >
      </p>
      <div slot="footer">
        <div class="flex gap-2">
          <Button disabled={isSubmitting} onclick={handleToggleDialog}
            >არა</Button
          >
          <Button disabled={isSubmitting} onclick={handleDelete}
            >{#if isSubmitting}
              წაშლა...
            {:else}
              დიახ
            {/if}</Button
          >
        </div>
      </div>
    </Dialog>
  {/if}
</div>
