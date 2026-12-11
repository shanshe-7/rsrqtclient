<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { PUBLIC_BASE_URL } from "$app/env/public";
  import { api } from "#lib/api/index.js";
  import { authStore } from "#lib/auth/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Dialog from "#lib/components/ui/dialog/index.js";
  import { addToast } from "#lib/components/toast/Toast.svelte";
  import SiteAccess from "./SiteAccess.svelte";
  import Question from "../tournament/[id]/Question.svelte";

  type Pending = { id: number; name: string; submitter: string };
  type ReviewQuestion = {
    id: number; number: number; body: string; answer: string; comment: string; source: string;
    authors: string[]; image?: { type: string; data: string };
  };
  type Review = {
    id: number; status: string;
    packet: { name: string; date: string; authors: string[]; questions: ReviewQuestion[] };
  };
  type Failure = { id: number; name: string; error: string };

  const endpoint = PUBLIC_BASE_URL + "/protected/submissions";
  let allowed = $state(false);
  let checking = $state(true);
  let queue = $state<Pending[]>([]);
  let selected = $state<Review | null>(null);
  let pendingAction = $state("");
  const busy = $derived(pendingAction !== "");
  let message = $state("");
  let error = $state("");
  let failures = $state<Failure[]>([]);
  let confirmAll = $state(false);
  let confirmReject = $state(false);
  let reason = $state("");

  function errorMessage(problem: unknown) {
    return problem && typeof problem === "object" && "error" in problem && typeof problem.error === "string"
      ? problem.error
      : "მოქმედება ვერ შესრულდა. განაახლეთ მოთხოვნების სია და სცადეთ ხელახლა.";
  }

  async function run(action: () => Promise<void>, label = "load") {
    if (busy) return;
    pendingAction = label;
    error = "";
    message = "";
    failures = [];
    try {
      await action();
    } catch (problem) {
      error = errorMessage(problem);
    } finally {
      pendingAction = "";
    }
  }

  async function refresh() {
    queue = await api.get(endpoint + "?queue=pending");
    if (selected && !queue.some((item) => item.id === selected?.id)) selected = null;
  }

  async function load(id: number) {
    selected = await api.get(endpoint + "/" + id);
  }

  onMount(() => {
    void run(async () => {
      try {
        if ((await authStore.refreshRole()) !== "superadmin") {
          await goto("/", { replace: true });
          return;
        }
        allowed = true;
        await refresh();
        const id = Number(page.url.searchParams.get("submission"));
        if (queue.some((item) => item.id === id)) await load(id);
      } finally {
        checking = false;
      }
    });
  });

  function approve() {
    void run(async () => {
      const id = selected?.id;
      if (!id) return;
      const result = await api.post(endpoint + "/" + id + "/publish", undefined);
      addToast("ტურნირი გამოქვეყნებულია.");
      await goto("/tournament/" + result.tournament_id);
    }, "approve");
  }

  function reject(event: SubmitEvent) {
    event.preventDefault();
    void run(async () => {
      const id = selected?.id;
      if (!id) return;
      await api.post(endpoint + "/" + id + "/reject", { reason: reason.trim() });
      confirmReject = false;
      reason = "";
      selected = null;
      queue = queue.filter((item) => item.id !== id);
      message = "მოთხოვნა უარყოფილია.";
      await refresh();
    }, "reject");
  }

  function approveAll() {
    void run(async () => {
      const result = await api.post(endpoint + "/publish-all", undefined);
      confirmAll = false;
      message = "გამოქვეყნდა: " + result.published;
      failures = result.failures ?? [];
      if (result.published > 0 && failures.length === 0) {
        addToast(message);
        await goto("/");
        return;
      }
      await refresh();
    }, "approveAll");
  }

  function preview(question: ReviewQuestion) {
    return {
      ...question,
      id: "review-" + question.id,
      question_number: question.number,
      files: question.image ? [{ url: "data:" + question.image.type + ";base64," + question.image.data }] : [],
    };
  }
</script>

<svelte:head>
  <title>ტურნირების განხილვა · კითხვების არქივი</title>
  <meta name="robots" content="noindex" />
</svelte:head>

{#if checking}
  <p role="status">იტვირთება…</p>
{:else if allowed}
  <div class="mx-auto grid max-w-4xl gap-5">
    <SiteAccess />
    <section class="panel grid gap-4 p-5 sm:p-7">
      <h1 class="page-title">ტურნირების განხილვა</h1>
      <div class="flex flex-wrap gap-2">
        <Button variant="outline" disabled={busy} onclick={() => run(refresh)}>სიის განახლება</Button>
        {#if queue.length}
          <Button disabled={busy} onclick={() => (confirmAll = true)}>ყველას დამტკიცება</Button>
        {/if}
      </div>
      <h2 class="text-lg font-bold">განხილვის მოლოდინში <span class="text-muted-foreground">({queue.length})</span></h2>
      <ul class="divide-y divide-border">
        {#each queue as item (item.id)}
          <li class="flex flex-wrap items-center justify-between gap-3 py-3">
            <div class="min-w-0 break-words">
              <p class="font-semibold">{item.name}</p>
              <p class="text-sm text-muted-foreground">{item.submitter}</p>
            </div>
            <Button variant="outline" disabled={busy} aria-label={"გადახედვა: " + item.name} aria-pressed={selected?.id === item.id} onclick={() => run(() => load(item.id))}>გადახედვა</Button>
          </li>
        {:else}
          <li>განსახილველი მოთხოვნები არ არის.</li>
        {/each}
      </ul>
    </section>

    {#if error}<p class="panel p-4 text-destructive" role="alert">{error}</p>{/if}
    <div role="status" class:sr-only={!message}>{message}</div>
    {#if failures.length}
      <ul class="panel list-disc space-y-2 p-5 pl-9 text-destructive">
        {#each failures as failure (failure.id)}
          <li class="break-words">{failure.name} · {failure.error}</li>
        {/each}
      </ul>
    {/if}

    {#if selected}
      <section class="panel grid gap-4 p-5 sm:p-7" aria-labelledby="review-title">
        <h2 id="review-title" class="break-words text-xl font-bold">{selected.packet.name}</h2>
        <p>{selected.packet.authors.join(", ")} · <time datetime={selected.packet.date}>{selected.packet.date}</time></p>
        {#each selected.packet.questions as question (question.id)}
          <Question question={preview(question)} />
        {/each}
        {#if selected.status === "pending"}
          <div class="flex flex-wrap gap-2">
            <Button disabled={busy} aria-busy={pendingAction === "approve"} onclick={approve}>{pendingAction === "approve" ? "ქვეყნდება…" : "დადასტურება და გამოქვეყნება"}</Button>
            <Button variant="outline" disabled={busy} onclick={() => (confirmReject = true)}>უარყოფა</Button>
          </div>
        {/if}
      </section>
    {/if}

    <Dialog.Root bind:open={confirmAll}>
      <Dialog.Content>
        <Dialog.Title class="pr-10">ყველას დამტკიცება</Dialog.Title>
        <p>განხილვის მოლოდინში მყოფი ყველა ტურნირი გამოქვეყნდება.</p>
        {#if error}<p role="alert" class="text-destructive">{error}</p>{/if}
        <div class="flex flex-wrap gap-2">
          <Button variant="outline" disabled={busy} onclick={() => (confirmAll = false)}>გაუქმება</Button>
          <Button disabled={busy} aria-busy={pendingAction === "approveAll"} onclick={approveAll}>{pendingAction === "approveAll" ? "ქვეყნდება…" : "ყველას გამოქვეყნება"}</Button>
        </div>
      </Dialog.Content>
    </Dialog.Root>

    <Dialog.Root bind:open={confirmReject}>
      <Dialog.Content>
        <Dialog.Title class="pr-10">მოთხოვნის უარყოფა</Dialog.Title>
        <form class="grid gap-4" onsubmit={reject}>
          <label>უარყოფის მიზეზი (არასავალდებულო)
            <textarea class="mt-1 w-full rounded-md border border-input bg-background px-3 py-2" rows="3" maxlength="1000" bind:value={reason}></textarea>
          </label>
          {#if error}<p role="alert" class="text-destructive">{error}</p>{/if}
          <div class="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={busy} onclick={() => (confirmReject = false)}>გაუქმება</Button>
            <Button type="submit" variant="destructive" disabled={busy} aria-busy={pendingAction === "reject"}>{pendingAction === "reject" ? "მოთხოვნა მუშავდება…" : "უარყოფა"}</Button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  </div>
{:else if error}
  <p role="alert" class="text-destructive">{error}</p>
{/if}
