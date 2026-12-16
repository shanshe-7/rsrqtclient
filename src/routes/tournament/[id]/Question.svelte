<script>
  import ChevronDown from "@lucide/svelte/icons/chevron-down";

  export let question;
  export let isHidden = false;
  export let searchTerm = "";

  function literalPattern(term) {
    if (!term) return null;
    const special = ".*+?^${}()|[]\\";
    const escaped = [...term].map((character) => special.includes(character) ? "\\" + character : character).join("");
    return new RegExp(`(${escaped})`, "giu");
  }

  $: searchPattern = literalPattern(searchTerm);

  $: localHidden = isHidden;
  $: files = question.files ?? [];
  $: body = question.body ?? "";
  // Word stores the brackets as text and the picture as a separate attachment.
  $: imageMarker = files.length ? /\[(?:\s|\\n)*\]/u.exec(body) : null;
  $: beforeImage = imageMarker ? body.slice(0, imageMarker.index).trimEnd() : body;
  $: afterImage = imageMarker ? body.slice(imageMarker.index + imageMarker[0].length).trimStart() : "";
  $: answerId = `answer-${question.id}`;
  $: answerLines = question.answer?.split("\\n") ?? [];
  $: [firstAnswer = "", ...otherAnswers] = answerLines;
  $: [answer, ...acceptedAnswers] = firstAnswer.split("ჩათვლა:");

  function isLink(value) {
    return /^https?:\/\//i.test(value.trim());
  }
</script>

{#snippet highlight(text)}
  {#if searchPattern}
    {#each (text ?? "").split(searchPattern) as part, index}
      {#if index % 2}
        <mark class="search-match">{part}</mark>
      {:else}{part}{/if}
    {/each}
  {:else}{text ?? ""}{/if}
{/snippet}

{#snippet bracketedImages()}
  {#if files.length}
    <div class="my-4 flex w-fit max-w-full items-center gap-2 sm:gap-3">
      <span class="shrink-0 text-3xl font-medium text-muted-foreground" aria-hidden="true">[</span>
      <div class="grid min-w-0 gap-2">
        {#each files as file}
          <img class="max-h-[32rem] max-w-full rounded-md object-contain" src={file.url} alt="დასარიგებელი მასალა" loading="lazy" />
        {/each}
      </div>
      <span class="shrink-0 text-3xl font-medium text-muted-foreground" aria-hidden="true">]</span>
    </div>
  {/if}
{/snippet}

<article class="panel grid gap-4 p-5 sm:p-7">
  <div class="reading-text">
    <h2 class="mb-3 text-sm font-bold text-[var(--link)]">კითხვა {question.question_number}</h2>
    {#each beforeImage.split("\\n") as line, index}
      {#if line.trim()}
        <p class:mt-2={index > 0}>{@render highlight(line)}</p>
      {/if}
      {#if !imageMarker && index === 0}
        {@render bracketedImages()}
      {/if}
    {/each}
    {#if imageMarker}
      {@render bracketedImages()}
      {#each afterImage.split("\\n") as line}
        {#if line.trim()}
          <p class="mt-2">{@render highlight(line)}</p>
        {/if}
      {/each}
    {/if}
  </div>

  <button
    type="button"
    class="site-button w-fit border bg-secondary hover:bg-accent"
    aria-expanded={!localHidden}
    aria-controls={answerId}
    on:click={() => (localHidden = !localHidden)}
  >
    {localHidden ? "პასუხის ჩვენება" : "პასუხის დამალვა"}
    <ChevronDown size={16} aria-hidden="true" class={localHidden ? "" : "rotate-180"} />
  </button>

  <div id={answerId} hidden={localHidden}>
    {#if !localHidden}
      <div class="grid gap-4 border-t pt-4">
        <div class="reading-text">
          <p><strong>პასუხი:</strong> {@render highlight(answer)}</p>
          {#each acceptedAnswers as accepted}
            <p><strong>ჩათვლა:</strong> {@render highlight(accepted)}</p>
          {/each}
          {#each otherAnswers as line}
            <p>{@render highlight(line)}</p>
          {/each}
        </div>
        <div class="grid gap-2 break-words text-sm text-muted-foreground">
          {#if question.comment}
            <p><strong>კომენტარი:</strong> {@render highlight(question.comment)}</p>
          {/if}
          {#if question.source}
            <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <p class="font-semibold">წყარო:</p>
              <ol role="list" class="flex min-w-0 list-inside list-decimal flex-wrap gap-x-4 gap-y-1">
                {#each question.source.split("\\n") as line}
                  <li>
                    {#if isLink(line)}
                      <a class="site-link" href={line.trim()} target="_blank" rel="noreferrer nofollow">{#if searchPattern && line.search(searchPattern) !== -1}<mark class="search-match">ბმული</mark>{:else}ბმული{/if}</a>
                    {:else}
                      {@render highlight(line)}
                    {/if}
                  </li>
                {/each}
              </ol>
            </div>
          {/if}
          {#if question.authors?.some(Boolean)}
            <p><strong>ავტორი:</strong> {question.authors.filter(Boolean).join(", ")}</p>
          {/if}
        </div>
      </div>
    {/if}
  </div>
</article>

<style>
  .search-match {
    color: #10352a;
    background: #d4efdf;
    border-radius: 0.25em;
    padding-inline: 0.16em;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  :global([data-theme="dark"]) .search-match {
    color: #e3f8eb;
    background: #275140;
  }
</style>
