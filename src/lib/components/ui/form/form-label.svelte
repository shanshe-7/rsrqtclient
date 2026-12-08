<script>
	import { useFormControl } from "formsnap";
	import { cn } from "#lib/utils.js";
	import { Label } from "#lib/components/ui/label/index.js";
	let className = undefined;
	export { className as class };
	const control = useFormControl({});
</script>

<Label {...control.labelProps} class={cn("data-[fs-error]:text-destructive", className)} {...$$restProps}>
	<slot labelAttrs={control.labelProps} />
</Label>
