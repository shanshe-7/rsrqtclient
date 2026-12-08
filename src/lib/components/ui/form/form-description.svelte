<script>
	import * as FormPrimitive from "formsnap";
	import { cn } from "#lib/utils.js";
	let className = undefined;
	export { className as class };
</script>

<FormPrimitive.Description
	class={cn("text-muted-foreground text-sm", className)}
	{...$$restProps}
>
	{#snippet child({ props })}
		<div {...props}>
			<slot descriptionAttrs={props} />
		</div>
	{/snippet}
</FormPrimitive.Description>
