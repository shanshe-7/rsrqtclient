<script lang="ts">
  import * as Dialog from "#lib/components/ui/dialog/index.js";

  export let open = false;
  export let title;
</script>

<Dialog.Root bind:open>
  <Dialog.Trigger class="site-button min-w-11 border-input !px-2 text-destructive hover:bg-accent"><slot name="trigger" /></Dialog.Trigger>
  <Dialog.Content class="sm:max-w-[425px]">
    <Dialog.Header>
      <Dialog.Title class="pr-10">{title}</Dialog.Title>
    </Dialog.Header>

    <slot />

    <Dialog.Footer>
      <slot name="footer" />
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
