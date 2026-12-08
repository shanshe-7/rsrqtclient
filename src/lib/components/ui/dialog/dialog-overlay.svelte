<script>
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { fade } from "svelte/transition";
  import { cn } from "#lib/utils.js";
  let className = undefined;
  export let transition = fade;
  export let transitionConfig = {
    duration: 150,
  };
  export { className as class };
</script>

<DialogPrimitive.Overlay
  forceMount
  class={cn("bg-background/80 fixed inset-0 z-50 backdrop-blur-sm", className)}
  {...$$restProps}
>
  {#snippet child({ props, open })}
    {#if open}
      <div {...props} transition:transition={transitionConfig}></div>
    {/if}
  {/snippet}
</DialogPrimitive.Overlay>
