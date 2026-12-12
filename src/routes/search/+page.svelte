<script>
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import Search from "@lucide/svelte/icons/search";
  import Pagination from "#lib/components/pagination/pagination.svelte";
  import Question from "../tournament/[id]/Question.svelte";

  let { data } = $props();

  const matchedFields = {
    answer: "პასუხი",
    body: "კითხვის ტექსტი",
    comment: "კომენტარი",
    source: "წყარო",
  };
</script>

<svelte:head>
  <title>ძიება · კითხვების არქივი</title>
</svelte:head>

<div class="mx-auto grid max-w-4xl gap-6">
  <header class="grid gap-2">
    <h1 class="page-title">ძიების შედეგები</h1>
    {#if data.results}
      <p class="break-words text-muted-foreground">„{data.query}“ · ნაპოვნია {data.results.total} კითხვა</p>
    {/if}
  </header>

  {#if data.failed}
    <p class="panel p-6" role="alert">ძიება ვერ შესრულდა. სცადეთ ხელახლა.</p>
  {:else if !data.results}
    <p class="panel p-6">შეიყვანეთ 3-დან 120-მდე სიმბოლო კითხვების მოსაძებნად.</p>
  {:else if data.results.total === 0}
    <div class="panel grid gap-2 p-6 sm:p-8">
      <Search size={26} aria-hidden="true" />
      <h2 class="text-lg font-semibold">კითხვები ვერ მოიძებნა</h2>
      <p class="text-muted-foreground">სცადეთ სხვა სიტყვა ან ფრაზა.</p>
    </div>
  {:else if data.results.questions.length === 0}
    <div class="panel grid justify-items-start gap-3 p-6">
      <p>ამ გვერდზე შედეგები არ არის.</p>
      <a class="site-link" href={"/search?" + new URLSearchParams({ q: data.query })}>პირველ გვერდზე გადასვლა</a>
    </div>
  {:else}
    <ul class="grid gap-5" aria-label="ნაპოვნი კითხვები">
      {#each data.results.questions as question (question.id)}
        <li class="grid min-w-0 gap-2">
          <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-sm">
            <a class="site-link inline-flex min-w-0 items-center gap-2 py-1 font-semibold" href={"/tournament/" + question.tournament_id}>
              <span class="break-words [overflow-wrap:anywhere]">{question.tournament_name}</span>
              <ArrowUpRight size={16} class="shrink-0" aria-hidden="true" />
            </a>
            <span class="text-muted-foreground">ნაპოვნია ველში „{matchedFields[question.matched_field]}“</span>
          </div>
          {#key data.query}
            <Question {question} searchTerm={data.query} />
          {/key}
        </li>
      {/each}
    </ul>
    {#if data.results.total > data.results.per_page}
      {#key data.page}
        <Pagination count={data.results.total} perPage={data.results.per_page} />
      {/key}
    {/if}
  {/if}
</div>
