<script>
	import { Pagination as PaginationPrimitive } from "bits-ui";
	import { cn } from "#lib/utils.js";
	import { buttonVariants } from "#lib/components/ui/button/index.js";
	let className = undefined;
	export let page;
	export let size = "icon";
	export let isActive = false;
	export { className as class };
</script>

<PaginationPrimitive.Page
	{page}
	class={cn(
		buttonVariants({
			variant: isActive ? "outline" : "ghost",
			size,
		}),
		className
	)}
	{...$$restProps}
>
	<slot>{page.value}</slot>
</PaginationPrimitive.Page>
