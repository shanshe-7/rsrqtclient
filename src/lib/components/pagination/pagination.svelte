<script lang="js">
  import * as Pagination from "#lib/components/ui/pagination/index.js";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";

  let { prevText = "წინა", nextText = "შემდეგი", count = 100, perPage = 20, pageNumber = undefined, label = undefined } = $props();
  const currentPage = $derived(pageNumber ?? (Number(page.url.searchParams.get("page")) || 1));

  function handlePageClick(page) {
    const url = new URL(window.location.href);
    if (page === 1) {
      url.searchParams.delete("page");
    } else {
      url.searchParams.set("page", page);
    }
    goto(url.pathname + url.search);
  }
</script>

<Pagination.Root
  {count}
  {perPage}
  page={currentPage}
  aria-label={label}
  onPageChange={handlePageClick}
>
  {#snippet children({ pages })}
    <Pagination.Content class="flex-wrap justify-center">
      <Pagination.Item>
        <Pagination.PrevButton>{prevText}</Pagination.PrevButton>
      </Pagination.Item>
      {#each pages as page (page.key)}
        {#if page.type === "ellipsis"}
          <Pagination.Item>
            <Pagination.Ellipsis />
          </Pagination.Item>
        {:else}
          <Pagination.Item isVisible={currentPage == page.value}>
            <Pagination.Link {page} isActive={currentPage == page.value}>
              {page.value}
            </Pagination.Link>
          </Pagination.Item>
        {/if}
      {/each}
      <Pagination.Item>
        <Pagination.NextButton>{nextText}</Pagination.NextButton>
      </Pagination.Item>
    </Pagination.Content>
  {/snippet}
</Pagination.Root>
