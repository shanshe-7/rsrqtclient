<script>
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { prefersReducedMotion } from "svelte/motion";
  import X from "@lucide/svelte/icons/x";
  import * as Dialog from "./index.js";
  import { cn, flyAndScale } from "#lib/utils.js";
  let className = undefined;
  export let transition = flyAndScale;
  export let transitionConfig = {
    duration: 200,
  };
  export { className as class };
</script>

<Dialog.Portal>
  <Dialog.Overlay />
  <DialogPrimitive.Content
    forceMount
    class={cn(
      "bg-popover fixed left-[50%] top-[50%] z-50 grid w-full max-w-[min(32rem,calc(100%-2rem))] translate-x-[-50%] translate-y-[-50%] gap-4 border p-6 shadow-lg sm:rounded-lg md:w-full",
      className
    )}
    {...$$restProps}
  >
    {#snippet child({ props, open })}
      {#if open}
        <div {...props} transition:transition={prefersReducedMotion.current ? { ...transitionConfig, duration: 0 } : transitionConfig}>
          <slot />
          <DialogPrimitive.Close
            class="absolute right-2 top-2 grid min-h-11 min-w-11 place-items-center rounded-md text-foreground hover:bg-accent transition-colors disabled:pointer-events-none"
          >
            <X class="h-4 w-4" />
            <span class="sr-only">დახურვა</span>
          </DialogPrimitive.Close>
        </div>
      {/if}
    {/snippet}
  </DialogPrimitive.Content>
</Dialog.Portal>
