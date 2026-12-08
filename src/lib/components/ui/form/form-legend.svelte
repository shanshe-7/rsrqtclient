<script>
	import * as FormPrimitive from "formsnap";
	import { cn } from "#lib/utils.js";
	let className = undefined;
	export { className as class };
</script>

<FormPrimitive.Legend
	{...$$restProps}
	class={cn("data-[fs-error]:text-destructive text-sm font-medium leading-none", className)}
>
	{#snippet child({ props })}
		<legend {...props}>
			<slot legendAttrs={props} />
		</legend>
	{/snippet}
</FormPrimitive.Legend>
