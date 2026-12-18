<script>
  import { page } from "$app/state";
  import Login from "./Login.svelte";
  import Register from "./Register.svelte";
  import Link from "../../../common/link.svelte";

  let isRegister = $state(false);
  const privateSignIn = $derived(page.url.searchParams.get("siteAccess") === "1");
</script>

<svelte:head>
  <title>{isRegister && !privateSignIn ? "რეგისტრაცია" : "შესვლა"} · კითხვების არქივი</title>
</svelte:head>

<section class="form-page panel">
  <h1 class="page-title">{isRegister && !privateSignIn ? "რეგისტრაცია" : "შესვლა"}</h1>
  {#if privateSignIn}
    <p class="text-muted-foreground">საიტზე წვდომისთვის შედით დაშვებული ანგარიშით.</p>
  {:else}
    <div class="flex flex-wrap gap-1 rounded-md bg-muted p-1" role="group" aria-label="ანგარიშის მოქმედება">
      <button class="site-button flex-1 hover:bg-accent aria-pressed:bg-primary aria-pressed:underline" aria-pressed={!isRegister} onclick={() => (isRegister = false)}>შესვლა</button>
      <button class="site-button flex-1 hover:bg-accent aria-pressed:bg-primary aria-pressed:underline" aria-pressed={isRegister} onclick={() => (isRegister = true)}>რეგისტრაცია</button>
    </div>
  {/if}
  {#if isRegister && !privateSignIn}
    <Register />
  {:else}
    <Login />
    <div class="text-sm"><Link href="/forgot-password">დაგავიწყდა პაროლი?</Link></div>
  {/if}
</section>
