<script>
	import * as FormPrimitive from "formsnap";
	import { cn } from "#lib/utils.js";
	let className = undefined;
	export { className as class };
	export let errorClasses = undefined;
</script>

<FormPrimitive.FieldErrors
	class={cn("text-destructive text-sm font-medium", className)}
	{...$$restProps}
>
	{#snippet child({ props, errors, errorProps })}
		<div aria-live="polite" {...props}>
			<slot {errors} fieldErrorsAttrs={props} errorAttrs={errorProps}>
				{#each errors as error}
					<div {...errorProps} class={cn(errorClasses)}>{error}</div>
				{/each}
			</slot>
		</div>
	{/snippet}
</FormPrimitive.FieldErrors>
