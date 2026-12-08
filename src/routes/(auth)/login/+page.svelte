<script>
  import Login from "./Login.svelte";
  import Register from "./Register.svelte";
  import Link from "../../../common/link.svelte";

  let isRegister = false;
</script>

<svelte:head>
  <title>{isRegister ? "რეგისტრაცია" : "შესვლა"} · კითხვების არქივი</title>
</svelte:head>

<section class="form-page panel">
  <h1 class="page-title">{isRegister ? "რეგისტრაცია" : "შესვლა"}</h1>
  <div class="flex flex-wrap gap-1 rounded-md bg-muted p-1" role="group" aria-label="ანგარიშის მოქმედება">
    <button class="site-button flex-1 hover:bg-accent aria-pressed:bg-primary aria-pressed:underline" aria-pressed={!isRegister} on:click={() => (isRegister = false)}>შესვლა</button>
    <button class="site-button flex-1 hover:bg-accent aria-pressed:bg-primary aria-pressed:underline" aria-pressed={isRegister} on:click={() => (isRegister = true)}>რეგისტრაცია</button>
  </div>
  {#if isRegister}
    <Register />
  {:else}
    <Login />
    <div class="text-sm"><Link href="/forgot-password">დაგავიწყდა პაროლი?</Link></div>
  {/if}
</section>
