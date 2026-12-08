<script lang="js">
  import Link from "../../../common/link.svelte";
  import DeleteIcon from "#lib/components/delete/Delete.svelte";
  import Dialog from "#lib/components/dialog/Dialog.svelte";
  import { Button } from "#lib/components/ui/button/index.js";
  import { getAuthState } from "#lib/auth/index.js";
  import { api } from "#lib/api/index.js";
  import Toast, { addToast } from "#lib/components/toast/Toast.svelte";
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

<Toast />

<div class="flex justify-between w-full gap-8">
  <Link
    visited="visited:text-purple-400"
    textColor="text-blue-700"
    href={`/tournament/${tournament.id}`}>{tournament.name}</Link
  >
  {#if user?.id === Number(tournament?.uploader_id)}
    <Dialog bind:open>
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
