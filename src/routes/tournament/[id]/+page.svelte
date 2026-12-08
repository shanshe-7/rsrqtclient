<script>
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Pagination from "#lib/components/pagination/pagination.svelte";
  import Question from "./Question.svelte";
  import { Checkbox } from "#lib/components/ui/checkbox/index.js";
  import Timer from "./Timer.svelte";

  export let data;
  let showAnswer = false;
  let showTimer = false;
  $: ({ questions = [], tournament } = data);
</script>

<svelte:head>
  <title>{tournament?.name ?? "ტურნირი"} · კითხვების არქივი</title>
</svelte:head>

<header class="mb-7 grid gap-4 sm:mb-9">
  <a href="/" class="site-link inline-flex min-h-11 w-fit items-center gap-2 rounded-sm">
    <ArrowLeft size={17} aria-hidden="true" /> ტურნირები
  </a>
  <h1 class="page-title max-w-3xl">{tournament?.name ?? "ტურნირი"}</h1>
  <div class="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
    {#if tournament?.authors?.length}
      <p>ავტორები: {tournament.authors.join(", ")}</p>
    {/if}
    {#if tournament?.date}
      <time datetime={tournament.date.slice(0, 10)}>{tournament.date.slice(0, 10)}</time>
    {/if}
  </div>
</header>

<div class="grid items-start gap-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
  <aside aria-label="კითხვის პარამეტრები" class="panel p-3 lg:sticky lg:top-6">
    <div class="flex flex-wrap gap-x-5 lg:grid lg:gap-1">
      <label for="terms" class="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-sm font-semibold">
        <Checkbox id="terms" checked={showAnswer} onCheckedChange={(value) => (showAnswer = value)} />
        პასუხების ჩვენება
      </label>
      <label for="timer-toggle" class="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-sm font-semibold">
        <Checkbox id="timer-toggle" checked={showTimer} onCheckedChange={(value) => (showTimer = value)} />
        ტაიმერი
      </label>
    </div>
    {#if showTimer}
      <div class="mt-2 border-t pt-3"><Timer /></div>
    {/if}
  </aside>

  <section aria-label="კითხვები" class="grid min-w-0 max-w-4xl gap-4">
    {#each questions ?? [] as question (question.id)}
      <Question {question} isHidden={!showAnswer} />
    {:else}
      <p class="panel p-6">კითხვები ვერ მოიძებნა.</p>
    {/each}
    {#if tournament?.total_count > 50}
      <Pagination count={tournament.total_count} perPage={50} />
    {/if}
  </section>
</div>
