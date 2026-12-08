<script>
	import { Pagination as PaginationPrimitive } from "bits-ui";
	import { cn } from "#lib/utils.js";
	let {
		class: className,
		count = 0,
		perPage = 10,
		page = $bindable(1),
		siblingCount = 1,
		children,
		...restProps
	} = $props();
</script>

<PaginationPrimitive.Root
	{count}
	{perPage}
	{siblingCount}
	bind:page
	{...restProps}
>
	{#snippet child({ props, pages, range, currentPage })}
		<nav {...props} class={cn("mx-auto flex w-full flex-col items-center", className)}>
			{@render children?.({ pages, range, currentPage })}
		</nav>
	{/snippet}
</PaginationPrimitive.Root>
