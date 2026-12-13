<script lang="ts">
  import { onMount, tick } from "svelte";
  import { goto } from "$app/navigation";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import Clock from "@lucide/svelte/icons/clock";
  import FileText from "@lucide/svelte/icons/file-text";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import Upload from "@lucide/svelte/icons/upload";
  import * as Dialog from "#lib/components/ui/dialog/index.js";
  import { PUBLIC_BASE_URL } from "$app/env/public";
  import { api } from "#lib/api/index.js";
  import { authStore } from "#lib/auth/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import { addToast } from "#lib/components/toast/Toast.svelte";
  import Question from "../tournament/[id]/Question.svelte";

  const endpoint = PUBLIC_BASE_URL + "/protected";
  const statuses = {
    draft: { label: "მონახაზი", icon: FileText, colors: "border-slate-600 bg-slate-50 text-slate-900" },
    pending: { label: "განხილვის მოლოდინში", icon: Clock, colors: "border-amber-700 bg-amber-100 text-amber-950" },
    published: { label: "გამოქვეყნებულია", icon: CircleCheck, colors: "border-emerald-700 bg-emerald-100 text-emerald-950" },
    deleted: { label: "წაშლილია", icon: Trash2, colors: "border-rose-700 bg-rose-100 text-rose-950" },
  };
  type Status = keyof typeof statuses | "rejected";
  const editable = (status: Status) => status === "draft" || status === "rejected";
  type PacketQuestion = {
    id: number;
    number: number | undefined;
    body: string;
    answer: string;
    comment: string;
    source: string;
    authors: string[];
    image?: { type: string; data: string };
  };
  type SubmissionSummary = {
    id: number;
    status: Status;
    tournament_id?: number | null;
    name: string;
    submitter: string;
  };
  type Submission = Pick<SubmissionSummary, "id" | "status" | "tournament_id"> & {
    rejection_reason?: string;
    packet: { name: string; date: string; authors: string[]; questions: PacketQuestion[] };
  };

  const maxBatchSize = 5;
  const maxFileBytes = 10 * 1024 * 1024;
  type Failure = { name: string; message: string };
  let files = $state<File[]>([]);
  let fileFailures = $state<Failure[]>([]);
  let sendFailures = $state<Failure[]>([]);
  let processed = $state(0);
  let uploadsOpen = $state(false);
  let latestBatchIds = $state<number[]>([]);
  let checkedIds = $state<number[]>([]);
  const workingDrafts = new Map<number, { draft: Submission; authors: string }>();
  const selectable = $derived(own.filter((item) => editable(item.status)));
  const selectAllIds = $derived(
    (latestBatchIds.length ? selectable.filter((item) => latestBatchIds.includes(item.id)) : selectable)
      .slice(0, maxBatchSize).map((item) => item.id)
  );
  let dragging = $state(false);
  let selected = $state<Submission | null>(null);
  let own = $state<SubmissionSummary[]>([]);
  let pendingAction = $state("");
  const busy = $derived(pendingAction !== "");
  let directPublish = $state(false);
  let error = $state("");
  let notice = $state("");
  let deleting = $state<SubmissionSummary | null>(null);
  let deleteOpen = $state(false);
  let fileInput: HTMLInputElement;
  let questionEdit = $state<PacketQuestion | null>(null);
  let editorOpen = $state(false);
  let editAuthors = $state("");
  let editError = $state("");
  let editTrigger: HTMLButtonElement | null = null;
  let authorText = $state("");

  const inputClass = "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-foreground";
  const splitNames = (value: string) => value.split(",").map((name) => name.trim()).filter(Boolean);

  async function refreshLists() {
    own = await api.get(endpoint + "/submissions");
    checkedIds = checkedIds.filter((id) => own.some((item) => item.id === id && editable(item.status)));
  }

  function errorMessage(problem: unknown) {
    return problem && typeof problem === "object" && "error" in problem && typeof problem.error === "string"
      ? problem.error
      : "მოქმედება ვერ შესრულდა. სცადეთ ხელახლა.";
  }

  async function run(action: () => Promise<void>, label = "load") {
    if (busy) return;
    pendingAction = label;
    error = "";
    notice = "";
    try {
      await action();
    } catch (problem) {
      error = errorMessage(problem);
    } finally {
      pendingAction = "";
    }
  }

  onMount(() => {
    run(async () => {
      directPublish = (await authStore.refreshRole()) === "superadmin";
      await refreshLists();
    });
  });

  function rememberSelectedDraft() {
    if (selected && editable(selected.status)) {
      workingDrafts.set(selected.id, { draft: selected, authors: authorText });
    }
  }

  function select(submission: Submission, authors = submission.packet.authors.join(", ")) {
    rememberSelectedDraft();
    deleteOpen = false;
    selected = submission;
    authorText = authors;
    editorOpen = false;
  }

  function chooseFiles(selection: FileList | null) {
    if (!selection?.length) return;
    if (selection.length > maxBatchSize) {
      error = "ერთ ჯერზე აირჩიეთ მაქსიმუმ 5 ფაილი.";
      fileInput.value = "";
      files = [];
      return;
    }
    error = "";
    fileFailures = [];
    files = Array.from(selection);
  }

  function toggleDraft(id: number, checked: boolean) {
    checkedIds = checked ? [...checkedIds, id] : checkedIds.filter((value) => value !== id);
  }

  function toggleAll(checked: boolean) {
    checkedIds = checked ? [...selectAllIds] : [];
  }

  function dragOver(event: DragEvent) {
    event.preventDefault();
    if (!busy && event.dataTransfer?.types.includes("Files")) {
      event.dataTransfer.dropEffect = "copy";
      dragging = true;
    }
  }

  function dragLeave(event: DragEvent) {
    if (event.currentTarget instanceof Element && event.relatedTarget instanceof Node &&
        event.currentTarget.contains(event.relatedTarget)) return;
    dragging = false;
  }

  function dropFile(event: DragEvent) {
    event.preventDefault();
    dragging = false;
    if (!busy) chooseFiles(event.dataTransfer?.files ?? null);
  }

  async function parse(event: SubmitEvent) {
    event.preventDefault();
    await run(async () => {
      if (!files.length) return;
      const batch = [...files];
      fileFailures = [];
      sendFailures = [];
      processed = 0;
      const results: (SubmissionSummary | undefined)[] = new Array(batch.length);
      const failures: (Failure | undefined)[] = new Array(batch.length);
      let next = 0;

      async function uploadNext() {
        while (next < batch.length) {
          const index = next++;
          const file = batch[index];
          try {
            if (!file.name.toLowerCase().endsWith(".docx") || !file.size || file.size > maxFileBytes) {
              failures[index] = { name: file.name, message: "აირჩიეთ .docx ფაილი, მაქსიმუმ 10 მბ." };
              continue;
            }
            const form = new FormData();
            form.append("file", file);
            const draft: Submission = await api.postNonJson(endpoint + "/file", form);
            results[index] = { id: draft.id, status: draft.status, name: draft.packet.name, submitter: "" };
            if (batch.length === 1) select(draft);
          } catch (problem) {
            failures[index] = { name: file.name, message: errorMessage(problem) };
          } finally {
            processed++;
          }
        }
      }

      // Match the backend's two upload slots and keep each request independent.
      await Promise.all([uploadNext(), uploadNext()]);
      const successful = results.filter((item): item is SubmissionSummary => item !== undefined);
      fileFailures = failures.filter((item): item is Failure => item !== undefined);
      if (successful.length) {
        latestBatchIds = successful.map((item) => item.id);
        checkedIds = [];
        own = [...successful, ...own.filter((item) => !latestBatchIds.includes(item.id))];
        if (batch.length > 1) uploadsOpen = true;
        notice = "გადასახედად მზადაა " + successful.length + " მონახაზი.";
      }
      files = [];
      fileInput.value = "";
    }, "parse");
  }

  function open(id: number) {
    if (selected?.id === id) return;
    run(async () => {
      const submission: Submission = await api.get(endpoint + "/submissions/" + id);
      const cached = editable(submission.status) ? workingDrafts.get(id) : undefined;
      select(cached?.draft ?? submission, cached?.authors);
      own = own.map((item) => item.id === id ? { ...item, status: submission.status } : item);
      if (!editable(submission.status)) workingDrafts.delete(id);
    });
  }

  function formatQuestion(question: PacketQuestion) {
    const { image, ...fields } = question;
    for (const field of ["body", "answer", "source"] as const) {
      fields[field] = fields[field].replace(/\r?\n/g, "\\n");
    }
    return fields;
  }

  async function sendDraft(draft: Submission, authors: string[]) {
    const { name, date, questions } = draft.packet;
    const packet = { name: name.trim(), date, authors, questions: questions.map(formatQuestion) };
    const action = directPublish ? "/publish-draft" : "/submit";
    const result = await api.put(endpoint + "/submissions/" + draft.id + action, packet);
    draft.packet.name = packet.name;
    draft.packet.authors = packet.authors;
    draft.status = result.status;
    draft.tournament_id = result.tournament_id;
    own = own.map((item) => item.id === draft.id
      ? { ...item, name: packet.name, status: result.status, tournament_id: result.tournament_id }
      : item);
    checkedIds = checkedIds.filter((id) => id !== draft.id);
    workingDrafts.delete(draft.id);
    return result;
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    await run(async () => {
      const draft = selected;
      if (!draft || !editable(draft.status)) return;
      const result = await sendDraft(draft, splitNames(authorText));
      editorOpen = false;
      if (directPublish) {
        addToast("ტურნირი გამოქვეყნებულია.");
        await goto("/tournament/" + result.tournament_id);
        return;
      }
      notice = "ტურნირი გაგზავნილია ადმინისტრატორთან განსახილველად.";
    }, "submit");
  }

  function sendChecked() {
    void run(async () => {
      rememberSelectedDraft();
      sendFailures = [];
      let sent = 0;
      for (const id of [...checkedIds]) {
        const item = own.find((upload) => upload.id === id && editable(upload.status));
        if (!item) continue;
        try {
          const cached = workingDrafts.get(id);
          const draft: Submission = cached?.draft ?? await api.get(endpoint + "/submissions/" + id);
          const authors = cached ? splitNames(cached.authors) : draft.packet.authors;
          await sendDraft(draft, authors);
          sent++;
        } catch (problem) {
          sendFailures.push({ name: item.name, message: errorMessage(problem) });
        }
      }
      if (sent) notice = (directPublish ? "გამოქვეყნდა: " : "განხილვაზე გაიგზავნა: ") + sent;
    }, "sendChecked");
  }

  function restoreUpload(id: number) {
    void run(async () => {
      await api.put(endpoint + "/submissions/" + id + "/restore", undefined);
      if (selected?.id === id) select(await api.get(endpoint + "/submissions/" + id));
      own = own.map((item) => item.id === id ? { ...item, status: "draft" } : item);
      notice = "ტურნირი მონახაზად აღდგა.";
      await refreshLists();
    });
  }

  function deleteUpload() {
    void run(async () => {
      const item = deleting;
      if (!item || item.status === "published" || item.status === "deleted") return;
      await api.delete(endpoint + "/submissions/" + item.id);
      deleteOpen = false;
      deleting = null;
      if (selected?.id === item.id) {
        selected = null;
        editorOpen = false;
      }
      own = own.filter((upload) => upload.id !== item.id);
      checkedIds = checkedIds.filter((id) => id !== item.id);
      workingDrafts.delete(item.id);
      notice = "ატვირთვა წაიშალა.";
      await tick();
      fileInput?.focus();
    });
  }

  function editQuestion(question: PacketQuestion, event: MouseEvent) {
    editTrigger = event.currentTarget as HTMLButtonElement;
    questionEdit = {
      ...question,
      body: question.body.replaceAll("\\n", "\n"),
      answer: question.answer.replaceAll("\\n", "\n"),
      source: question.source.replaceAll("\\n", "\n"),
    };
    editAuthors = question.authors.join(", ");
    editError = "";
    editorOpen = true;
  }

  function applyQuestion(event: SubmitEvent) {
    event.preventDefault();
    if (!questionEdit || !selected || !editable(selected.status)) return;
    const { id, number, body, answer } = questionEdit;
    const authors = splitNames(editAuthors);
    if (!body.trim() || !answer.trim()) {
      editError = "მიუთითეთ კითხვის ტექსტი და პასუხი.";
      return;
    }
    if (selected.packet.questions.some((question) => question.id !== id && question.number === number)) {
      editError = "ეს ნომერი უკვე გამოყენებულია.";
      return;
    }
    const updatedQuestion = { ...questionEdit, authors: authors.length ? authors : ["n/a"] };
    selected.packet.questions = selected.packet.questions.map((question) =>
      question.id === id ? updatedQuestion : question
    );
    editorOpen = false;
    addToast("კითხვის ცვლილებები გამოყენებულია.");
  }

  function preview(question: PacketQuestion) {
    const image = question.image;
    return {
      ...formatQuestion(question),
      id: "preview-" + question.id,
      question_number: question.number,
      files: image ? [{ url: "data:" + image.type + ";base64," + image.data }] : [],
    };
  }
</script>

{#snippet statusBadge(status: Status)}
  {@const badge = statuses[status === "rejected" ? "draft" : status]}
  {@const Icon = badge.icon}
  <span class="inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold leading-snug {badge.colors}">
    <Icon size={16} class="shrink-0" aria-hidden="true" />
    <span>{badge.label}</span>
  </span>
{/snippet}

<svelte:head>
  <title>ტურნირის ატვირთვა · კითხვების არქივი</title>
</svelte:head>

<div class="mx-auto grid max-w-4xl gap-5">
  <section class="panel grid gap-4 p-5 sm:p-7">
    <h1 class="page-title">ტურნირის ატვირთვა</h1>
    <p>{directPublish ? "აირჩიეთ .docx ფაილები, გადაამოწმეთ კითხვები და გამოაქვეყნეთ." : "აირჩიეთ .docx ფაილები, გადაამოწმეთ კითხვები და გაგზავნეთ განსახილველად."} <a class="site-link" href="/instruction">ატვირთვის ინსტრუქცია</a></p>
    <form class="grid gap-3" onsubmit={parse}>
      <label
        class="group grid min-h-40 cursor-pointer place-items-center gap-3 rounded-lg border-2 border-dashed border-input bg-muted px-4 py-6 text-center hover:bg-accent focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-4 focus-within:outline-ring sm:min-h-44"
        class:bg-accent={dragging}
        ondragover={dragOver}
        ondragleave={dragLeave}
        ondrop={dropFile}
      >
        <input
          class="sr-only"
          type="file"
          accept=".docx"
          multiple
          disabled={busy}
          bind:this={fileInput}
          onchange={(event) => chooseFiles(event.currentTarget.files)}
          aria-label="Word-ის ფაილების არჩევა"
          aria-describedby="upload-file-hint"
        />
        <span class="grid size-11 place-items-center rounded-md bg-secondary" aria-hidden="true">
          <Upload size={22} />
        </span>
        <span class="grid min-w-0 gap-1">
          <span class="break-all font-semibold">ჩააგდეთ ფაილები ან დააწკაპუნეთ ასარჩევად</span>
          <span id="upload-file-hint" class="text-sm text-muted-foreground">მაქსიმუმ 5 .docx ფაილი, თითოეული მაქსიმუმ 10 მბ</span>
        </span>
      </label>
      {#if files.length}
        <ul class="grid gap-1 break-all text-sm" aria-label="არჩეული ფაილები">
          {#each files as file}<li>{file.name}</li>{/each}
        </ul>
      {/if}
      <Button type="submit" class="w-fit" disabled={busy || !files.length} aria-busy={pendingAction === "parse"}>
        {pendingAction === "parse" ? `მუშავდება… ${processed}/${files.length}` : "ფაილების გადახედვა"}
      </Button>
    </form>
  </section>

  {#if error}
    <p class="panel border-input p-4 text-destructive" role="alert">{error}</p>
  {/if}
  <div role="status" class:sr-only={!notice}>{notice}</div>
  {#if fileFailures.length || sendFailures.length}
    <section class="panel grid gap-2 p-5" aria-labelledby="batch-errors-title" role="alert">
      <h2 id="batch-errors-title" class="font-semibold text-destructive">ზოგი ფაილი ვერ დამუშავდა</h2>
      <ul class="grid gap-2 break-words">
        {#each [...fileFailures, ...sendFailures] as failure}
          <li><strong>{failure.name}</strong> · {failure.message}</li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if own.length}
    <details class="panel group" bind:open={uploadsOpen}>
      <summary class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-5 py-4 text-lg font-bold hover:bg-muted/30 sm:px-7 [&::-webkit-details-marker]:hidden">
        ჩემი ატვირთვები
        <ChevronDown size={20} class="shrink-0 motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      {#if selectable.length}
        <div class="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3 sm:px-7">
          {#if selectAllIds.length}
            <label class="flex min-h-11 items-center gap-2 text-sm font-semibold">
              <input type="checkbox" class="size-4" checked={selectAllIds.length === checkedIds.length && selectAllIds.every((id) => checkedIds.includes(id))} disabled={busy} onchange={(event) => toggleAll(event.currentTarget.checked)} />
              {latestBatchIds.length ? "ბოლო ატვირთული მონახაზების არჩევა" : "ყველას არჩევა (მაქს. 5)"}
            </label>
          {/if}
          <Button type="button" disabled={busy || !checkedIds.length} aria-busy={pendingAction === "sendChecked"} onclick={sendChecked}>
            {pendingAction === "sendChecked" ? "მუშავდება…" : directPublish ? "არჩეულის გამოქვეყნება" : "არჩეულის განხილვაზე გაგზავნა"} ({checkedIds.length})
          </Button>
        </div>
      {/if}
      <ul class="divide-y divide-border border-t border-border px-5 py-2 sm:px-7">
        {#each own as item (item.id)}
          <li class="flex flex-wrap items-center justify-between gap-2 py-2">
            {#if editable(item.status)}
              <label class="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-muted">
                <input type="checkbox" class="size-4" checked={checkedIds.includes(item.id)} disabled={busy || (!checkedIds.includes(item.id) && checkedIds.length >= maxBatchSize)}
                  onchange={(event) => toggleDraft(item.id, event.currentTarget.checked)} />
                <span class="sr-only">არჩევა: {item.name}</span>
              </label>
            {/if}
            <Button variant="outline" class="min-w-0 max-w-full !whitespace-normal text-left" disabled={busy} onclick={() => open(item.id)}>{item.name}</Button>
            <div class="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
              {@render statusBadge(item.status)}
              {#if item.status === "deleted"}
                <Button variant="outline" disabled={busy} onclick={() => restoreUpload(item.id)}>მონახაზად აღდგენა</Button>
              {:else if item.status !== "published"}
                <Button
                  variant="outline"
                  class="text-destructive"
                  aria-label={"წაშლა: " + item.name}
                  disabled={busy}
                  onclick={() => { deleting = item; deleteOpen = true; }}
                >წაშლა</Button>
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    </details>
  {/if}

  {#if selected}
    <section class="panel grid gap-4 p-5 sm:p-7" aria-labelledby="preview-title">
      <h2 id="preview-title" class="break-words text-xl font-bold">{selected.packet.name}</h2>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        {@render statusBadge(selected.status)}
        <span>{selected.packet.questions.length} კითხვა</span>
      </div>
      {#if editable(selected.status) && selected.rejection_reason}
        <p class="break-words"><strong>უარყოფის მიზეზი:</strong> {selected.rejection_reason}</p>
      {/if}
      {#if selected.tournament_id}
        <a class="site-link" href={"/tournament/" + selected.tournament_id}>გამოქვეყნებული ტურნირი</a>
      {/if}

      <form class="grid gap-5" onsubmit={submit}>
        {#if editable(selected.status)}
          <div class="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 sm:grid-cols-2">
            <h3 class="font-semibold sm:col-span-2">ტურნირის მონაცემები</h3>
            <label class="sm:col-span-2">ტურნირის სახელი<input class={inputClass} required maxlength="255" bind:value={selected.packet.name} /></label>
            <label>ჩატარების თარიღი<input class={inputClass} required type="date" bind:value={selected.packet.date} /></label>
            <label>ავტორები (მძიმით გამოყოფილი)<input class={inputClass} required bind:value={authorText} /></label>
          </div>
        {:else}
          <p>{selected.packet.authors.join(", ")} · <time datetime={selected.packet.date}>{selected.packet.date}</time></p>
        {/if}

        {#each selected.packet.questions as question (question.id)}
          <div class="grid gap-2">
            <Question question={preview(question)} />
            {#if editable(selected.status)}
              <Button
                type="button"
                variant="outline"
                class="w-fit"
                aria-label={"კითხვის რედაქტირება " + question.number}
                onclick={(event) => editQuestion(question, event)}
              ><Pencil size={16} aria-hidden="true" /> კითხვის რედაქტირება</Button>
            {/if}
          </div>
        {/each}
        {#if editable(selected.status)}
          <Button type="submit" class="w-fit" disabled={busy} aria-busy={pendingAction === "submit"}>
            {#if directPublish}{pendingAction === "submit" ? "ქვეყნდება…" : "გამოქვეყნება"}
            {:else}{pendingAction === "submit" ? "იგზავნება…" : "განხილვაზე გაგზავნა"}{/if}
          </Button>

        {/if}
      </form>
    </section>
  {/if}

  <Dialog.Root bind:open={editorOpen}>
    <Dialog.Content class="max-h-[90dvh] overflow-y-auto sm:max-w-2xl" onCloseAutoFocus={(event) => {
      event.preventDefault();
      editTrigger?.focus();
    }}>
      {#if questionEdit}
        <Dialog.Title class="flex items-center gap-2 pr-10">
          <Pencil size={18} aria-hidden="true" /> კითხვის რედაქტირება
        </Dialog.Title>
        <Dialog.Description>გამოყენებული ცვლილებები გადახედვაში გამოჩნდება და ტურნირის გაგზავნისას შეინახება.</Dialog.Description>
        <form class="grid min-w-0 gap-4" onsubmit={applyQuestion}>
          <div class="grid gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
            <label class="text-sm font-semibold">ნომერი<input class={inputClass} type="number" min="0" max="2147483647" required bind:value={questionEdit.number} /></label>
            <label class="text-sm font-semibold">ავტორები (მძიმით გამოყოფილი)<input class={inputClass} placeholder="n/a" bind:value={editAuthors} /></label>
          </div>
          <label class="text-sm font-semibold">კითხვის ტექსტი<textarea class={inputClass} rows="4" required bind:value={questionEdit.body}></textarea></label>
          <label class="text-sm font-semibold">პასუხი<textarea class={inputClass} rows="2" required bind:value={questionEdit.answer}></textarea></label>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="text-sm font-semibold">კომენტარი<textarea class={inputClass} rows="2" bind:value={questionEdit.comment}></textarea></label>
            <label class="text-sm font-semibold">წყარო<textarea class={inputClass} rows="2" bind:value={questionEdit.source}></textarea></label>
          </div>
          {#if editError}<p role="alert" class="text-sm text-destructive">{editError}</p>{/if}
          <div class="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onclick={() => (editorOpen = false)}>გაუქმება</Button>
            <Button type="submit">ცვლილებების გამოყენება</Button>
          </div>
        </form>
      {/if}
    </Dialog.Content>
  </Dialog.Root>

  <Dialog.Root bind:open={deleteOpen}>
    <Dialog.Content>
      <Dialog.Title class="pr-10">ატვირთვის წაშლა</Dialog.Title>
      {#if deleting}
        <p class="break-words">გსურთ ატვირთვის წაშლა? <strong>{deleting.name}</strong></p>
      {/if}
      {#if error}<p role="alert" class="text-destructive">{error}</p>{/if}
      <div class="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" disabled={busy} onclick={() => (deleteOpen = false)}>გაუქმება</Button>
        <Button type="button" variant="destructive" disabled={busy} onclick={deleteUpload}>წაშლა</Button>
      </div>
    </Dialog.Content>
  </Dialog.Root>
</div>
