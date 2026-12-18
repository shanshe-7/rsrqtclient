<script lang="ts">
  import { onMount } from "svelte";
  import { PUBLIC_BASE_URL } from "$app/env/public";
  import { api } from "#lib/api/index.js";
  import { Button } from "#lib/components/ui/button/index.js";

  type Settings = { sign_in_required: boolean; restricted: boolean; addresses: string[]; current_ip: string };

  const endpoint = PUBLIC_BASE_URL + "/protected/site-access";
  const defaultIP = "185.115.7.36";
  let settings = $state<Settings | null>(null);
  let address = $state("");
  let email = $state("");
  let approvedEmails = $state<string[]>([]);
  let saving = $state(false);
  let error = $state("");
  let notice = $state("");

  function fail(problem: unknown) {
    error = problem && typeof problem === "object" && "error" in problem && typeof problem.error === "string"
      ? problem.error
      : "წვდომის პარამეტრები ვერ განახლდა. სცადეთ ხელახლა.";
  }

  onMount(async () => {
    try {
      settings = await api.get(endpoint);
      if (settings?.sign_in_required) approvedEmails = await api.get(endpoint + "/accounts");
    } catch (problem) {
      fail(problem);
    }
  });

  async function save(restricted: boolean, addresses: string[]) {
    if (saving) return false;
    saving = true;
    error = "";
    notice = "";
    try {
      settings = await api.put(endpoint, { restricted, addresses });
      notice = "წვდომის პარამეტრები განახლდა.";
      return true;
    } catch (problem) {
      fail(problem);
      return false;
    } finally {
      saving = false;
    }
  }

  async function approve(event: SubmitEvent) {
    event.preventDefault();
    if (saving || !email.trim()) return;
    saving = true;
    error = "";
    notice = "";
    try {
      const account = await api.post(endpoint + "/accounts", { email: email.trim() });
      if (!approvedEmails.includes(account.email)) {
        approvedEmails = [...approvedEmails, account.email].sort();
      }
      email = "";
      notice = "ანგარიშს საიტზე წვდომა მიენიჭა.";
    } catch (problem) {
      fail(problem);
    } finally {
      saving = false;
    }
  }

  async function add(event: SubmitEvent) {
    event.preventDefault();
    if (!settings || !address.trim()) return;
    if (await save(settings.restricted, [...settings.addresses, address.trim()])) address = "";
  }
</script>

<section class="panel grid gap-4 p-5 sm:p-7" aria-labelledby="site-access-title" aria-busy={saving}>
  <div>
    <h2 id="site-access-title" class="text-lg font-bold">საიტზე წვდომა</h2>
    {#if settings}
      <p class="mt-1 text-sm text-muted-foreground">
        {#if settings.restricted}
          {settings.sign_in_required ? "საიტი ხელმისაწვდომია მხოლოდ დაშვებული ანგარიშით შესვლის შემდეგ." : "საიტი ხელმისაწვდომია მხოლოდ დაშვებული IP მისამართებიდან."}
        {:else}
          საიტი საჯაროა.
        {/if}
      </p>
    {/if}
  </div>

  {#if settings}
    {@const access = settings}
    <Button variant="outline" class="w-fit" disabled={saving} onclick={() => save(!access.restricted, access.addresses)}>
      {access.restricted ? "საიტის გახსნა ყველასთვის" : access.sign_in_required ? "შესვლის მოთხოვნის ჩართვა" : "IP შეზღუდვის ჩართვა"}
    </Button>
    {#if access.sign_in_required}
      <form class="flex flex-wrap items-end gap-2" onsubmit={approve}>
        <label class="min-w-0 flex-1 basis-48 text-sm font-medium">
          რეგისტრირებული ელფოსტა
          <input class="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-3" type="email" required maxlength="254" autocomplete="off" bind:value={email} disabled={saving} />
        </label>
        <Button type="submit" disabled={saving}>წვდომის მინიჭება</Button>
      </form>
      <ul class="divide-y divide-border" aria-label="დაშვებული ანგარიშები">
        {#each approvedEmails as approved (approved)}
          <li class="break-all py-2 text-sm">{approved}</li>
        {/each}
      </ul>
    {:else}
      {#if access.current_ip}
        <p class="text-sm">თქვენი მიმდინარე IP: <span class="font-mono">{access.current_ip}</span></p>
      {/if}
      <form class="flex flex-wrap items-end gap-2" onsubmit={add}>
        <label class="min-w-0 flex-1 basis-48 text-sm font-medium">
          დაშვებული IP მისამართის დამატება
          <input class="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-3" required maxlength="45" spellcheck="false" autocomplete="off" bind:value={address} disabled={saving} />
        </label>
        <Button type="submit" disabled={saving}>დამატება</Button>
      </form>
      <ul class="divide-y divide-border" aria-label="დაშვებული IP მისამართები">
        {#each access.addresses as ip (ip)}
          <li class="flex flex-wrap items-center justify-between gap-2 py-2">
            <span class="break-all font-mono text-sm">{ip}</span>
            {#if ip === defaultIP}
              <span class="text-sm text-muted-foreground">ნაგულისხმევი</span>
            {:else}
              <Button variant="outline" disabled={saving} aria-label={"წაშლა: " + ip} onclick={() => save(access.restricted, access.addresses.filter((value) => value !== ip))}>წაშლა</Button>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
  {#if saving}<p role="status">ინახება…</p>{:else if notice}<p role="status">{notice}</p>{/if}
  {#if error}<p role="alert" class="text-destructive">{error}</p>{/if}
</section>
