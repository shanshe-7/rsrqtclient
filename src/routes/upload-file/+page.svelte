<script lang="ts">
  import { onMount, tick } from "svelte";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import Clock from "@lucide/svelte/icons/clock";
  import FileText from "@lucide/svelte/icons/file-text";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import Upload from "@lucide/svelte/icons/upload";
  import * as Dialog from "#lib/components/ui/dialog/index.js";
  import { PUBLIC_BASE_URL } from "$app/env/public";
  import { api } from "#lib/api/index.js";
  import { authStore } from "#lib/auth/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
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

  let file = $state<File | null>(null);
  let dragging = $state(false);
  let selected = $state<Submission | null>(null);
  let own = $state<SubmissionSummary[]>([]);
  let busy = $state(false);
  let directPublish = $state(false);
  let error = $state("");
  let notice = $state("");
  let deleting = $state<SubmissionSummary | null>(null);
  let deleteOpen = $state(false);
  let fileInput: HTMLInputElement;
  let editing = $state<number | null>(null);
  let authorText = $state("");

  const inputClass = "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-foreground";
  const splitNames = (value: string) => value.split(",").map((name) => name.trim()).filter(Boolean);

  async function refreshLists() {
    own = await api.get(endpoint + "/submissions");
  }

  async function run(action: () => Promise<void>) {
    if (busy) return;
    busy = true;
    error = "";
    notice = "";
    try {
      await action();
    } catch (problem) {
      error = problem && typeof problem === "object" && "error" in problem && typeof problem.error === "string"
        ? problem.error
        : "მოქმედება ვერ შესრულდა. სცადეთ ხელახლა.";
    } finally {
      busy = false;
    }
  }

  onMount(() => {
    run(async () => {
      directPublish = (await authStore.refreshRole()) === "superadmin";
      await refreshLists();
    });
  });

  function select(submission: Submission) {
    deleteOpen = false;
    selected = submission;
    authorText = submission.packet.authors.join(", ");
    editing = null;
  }

  function chooseFile(files: FileList | null) {
    const candidate = files?.[0];
    if (!candidate) return;
    error = "";
    if (files.length !== 1 || !candidate.name.toLowerCase().endsWith(".docx") || candidate.size > 10 * 1024 * 1024) {
      error = "აირჩიეთ ერთი .docx ფაილი, მაქსიმუმ 10 მბ.";
      file = null;
      fileInput.value = "";
      return;
    }
    fileInput.files = files;
    file = candidate;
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
    if (!busy) chooseFile(event.dataTransfer?.files ?? null);
  }

  async function parse(event: SubmitEvent) {
    event.preventDefault();
    await run(async () => {
      if (!file || !file.name.toLowerCase().endsWith(".docx") || file.size > 10 * 1024 * 1024) {
        error = "აირჩიეთ .docx ფაილი, მაქსიმუმ 10 მბ.";
        return;
      }
      const form = new FormData();
      form.append("file", file);
      select(await api.postNonJson(endpoint + "/file", form));
      await refreshLists();
    });
  }

  function open(id: number) {
    run(async () => {
      const submission: Submission = await api.get(endpoint + "/submissions/" + id);
      select(submission);
      own = own.map((item) => item.id === id ? { ...item, status: submission.status } : item);
    });
  }

  function formatQuestion(question: PacketQuestion) {
    const { image, ...fields } = question;
    for (const field of ["body", "answer", "source"] as const) {
      fields[field] = fields[field].replace(/\r?\n/g, "\\n");
    }
    return fields;
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    await run(async () => {
      const draft = selected;
      if (!draft || !editable(draft.status)) return;
      const { name, date, questions } = draft.packet;
      const packet = {
        name: name.trim(),
        date,
        authors: splitNames(authorText),
        questions: questions.map(formatQuestion),
      };
      const action = directPublish ? "/publish-draft" : "/submit";
      const result = await api.put(endpoint + "/submissions/" + draft.id + action, packet);
      draft.packet.name = packet.name;
      draft.packet.authors = packet.authors;
      draft.status = result.status;
      draft.tournament_id = result.tournament_id;
      editing = null;
      notice = directPublish ? "ტურნირი გამოქვეყნებულია." : "ტურნირი გაგზავნილია ადმინისტრატორთან განსახილველად.";
      await refreshLists();
    });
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
        editing = null;
      }
      own = own.filter((upload) => upload.id !== item.id);
      notice = "ატვირთვა წაიშალა.";
      await tick();
      fileInput?.focus();
    });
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
    <p>{directPublish ? "აირჩიეთ .docx ფაილი, გადაამოწმეთ კითხვები და გამოაქვეყნეთ." : "აირჩიეთ .docx ფაილი, გადაამოწმეთ კითხვები და გაგზავნეთ განსახილველად."} <a class="site-link" href="/instruction">ატვირთვის ინსტრუქცია</a></p>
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
          required
          disabled={busy}
          bind:this={fileInput}
          onchange={(event) => chooseFile(event.currentTarget.files)}
          aria-label="Word-ის ფაილის არჩევა"
          aria-describedby="upload-file-hint"
        />
        <span class="grid size-11 place-items-center rounded-md bg-secondary" aria-hidden="true">
          <Upload size={22} />
        </span>
        <span class="grid min-w-0 gap-1">
          <span class="break-all font-semibold">{file ? file.name : "ჩააგდეთ ფაილი ან დააწკაპუნეთ ასარჩევად"}</span>
          <span id="upload-file-hint" class="text-sm text-muted-foreground">ერთი .docx ფაილი, მაქსიმუმ 10 მბ</span>
        </span>
      </label>
      <Button type="submit" class="w-fit" disabled={busy}>ფაილის გადახედვა</Button>
    </form>
  </section>

  {#if error}
    <p class="panel border-input p-4 text-destructive" role="alert">{error}</p>
  {/if}
  <div role="status" class:sr-only={!notice}>{notice}</div>

  {#if own.length}
    <section class="panel grid gap-4 p-5 sm:p-7">
      {#if own.length}
        <h2 class="text-lg font-bold">ჩემი ატვირთვები</h2>
        <ul class="divide-y divide-border">
          {#each own as item (item.id)}
            <li class="flex flex-wrap items-center justify-between gap-2 py-2">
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
      {/if}
    </section>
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
          <div class="grid gap-3">
            <label>ტურნირის სახელი<input class={inputClass} required maxlength="255" bind:value={selected.packet.name} /></label>
            <label>ჩატარების თარიღი<input class={inputClass} required type="date" bind:value={selected.packet.date} /></label>
            <label>ავტორები (მძიმით გამოყოფილი)<input class={inputClass} required bind:value={authorText} /></label>
          </div>
        {:else}
          <p>{selected.packet.authors.join(", ")} · <time datetime={selected.packet.date}>{selected.packet.date}</time></p>
        {/if}

        {#each selected.packet.questions as question, index (question.id)}
          <div class="grid gap-2">
            <Question question={preview(question)} />
            {#if editable(selected.status)}
              <Button
                type="button"
                variant="outline"
                class="w-fit"
                aria-expanded={editing === index}
                onclick={() => (editing = editing === index ? null : index)}
              >{editing === index ? "რედაქტირების დახურვა" : "კითხვის რედაქტირება"} · {question.number}</Button>
              {#if editing === index}
                <fieldset class="grid min-w-0 gap-3 rounded-md border border-input p-3">
                  <legend class="px-2 font-semibold">კითხვა {question.number}</legend>
                  <label>ნომერი<input class={inputClass} type="number" min="1" max="2147483647" required bind:value={question.number} /></label>
                  <label>კითხვის ტექსტი<textarea class={inputClass} rows="4" required bind:value={question.body}></textarea></label>
                  <label>პასუხი<textarea class={inputClass} rows="2" required bind:value={question.answer}></textarea></label>
                  <label>კომენტარი<textarea class={inputClass} rows="2" bind:value={question.comment}></textarea></label>
                  <label>წყარო<textarea class={inputClass} rows="2" bind:value={question.source}></textarea></label>
                  <label>ავტორები (მძიმით გამოყოფილი)
                    <input class={inputClass} required value={question.authors.join(", ")} onchange={(event) => (question.authors = splitNames(event.currentTarget.value))} />
                  </label>
                </fieldset>
              {/if}
            {/if}
          </div>
        {/each}
        {#if editable(selected.status)}
          <Button type="submit" class="w-fit" disabled={busy}>{directPublish ? "გამოქვეყნება" : "განხილვაზე გაგზავნა"}</Button>

        {/if}
      </form>
    </section>
  {/if}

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
