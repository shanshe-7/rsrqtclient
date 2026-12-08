<script>
	import { Menubar as MenubarPrimitive } from "bits-ui";
	import { cn, flyAndScale } from "#lib/utils.js";
	let className = undefined;
	export let transition = flyAndScale;
	export let transitionConfig = { x: -10, y: 0 };
	export { className as class };
</script>

<MenubarPrimitive.SubContent
	forceMount
	class={cn(
		"bg-popover text-popover-foreground z-50 min-w-max rounded-md border p-1 focus:outline-none",
		className
	)}
	{...$$restProps}



>
	{#snippet child({ props, wrapperProps, open })}
		{#if open}
			<div {...wrapperProps}>
				<div {...props} transition:transition={transitionConfig}>
					<slot />
				</div>
			</div>
		{/if}
	{/snippet}
</MenubarPrimitive.SubContent>
