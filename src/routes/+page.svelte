<script>
  import Link from "../common/link.svelte";
  import Pagination from "#lib/components/pagination/pagination.svelte";
  import TournamentLink from "#lib/components/tournamentLink/tournamentLink.svelte";

  export let data;
  $: tournaments = data?.tournaments?.tournaments ?? [];
  $: totalCount = data?.tournaments?.totalCount ?? 0;
</script>

<svelte:head>
  <title>ტურნირები · კითხვების არქივი</title>
</svelte:head>

<section class="archive-hero" aria-labelledby="archive-title">
  <div class="max-w-2xl">
    <h1 id="archive-title" class="text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl">ტურნირების არქივი</h1>
    <p class="mt-4 max-w-lg text-base leading-relaxed text-foreground sm:text-lg">
      აირჩიეთ ტურნირი და გაეცანით კითხვებსა და პასუხებს.
    </p>
  </div>
</section>

<section aria-labelledby="tournaments-title" class="mt-9 sm:mt-12">
  <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
    <h2 id="tournaments-title" class="text-xl font-bold sm:text-2xl">ტურნირები</h2>
    {#if totalCount}
      <span class="text-sm text-muted-foreground">სულ {totalCount}</span>
    {/if}
  </div>
  {#if tournaments.length}
    <ul class="panel divide-y divide-border">
      {#each tournaments as tournament (tournament.id)}
        <li><TournamentLink {tournament} /></li>
      {/each}
    </ul>
    {#if totalCount > 10}
      <div class="mt-6">
        <Pagination count={totalCount} perPage={10} />
      </div>
    {/if}
  {:else}
    <div class="panel p-6 sm:p-8">
      <p>ტურნირები ვერ მოიძებნა.</p>
      <Link href="/upload-file">ტურნირის ატვირთვა</Link>
    </div>
  {/if}
</section>
