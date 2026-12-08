<script>
  import BookOpen from "@lucide/svelte/icons/book-open";
  import LogIn from "@lucide/svelte/icons/log-in";
  import Upload from "@lucide/svelte/icons/upload";
  import { page } from "$app/state";
  import { authStore } from "#lib/auth/index.js";
  import "@fontsource-variable/noto-sans-georgian";
  import "../app.css";
  import Toast from "#lib/components/toast/Toast.svelte";

  const { children } = $props();
  const currentPath = $derived(page.url.pathname);
</script>

<svelte:head>
  <meta name="theme-color" content="#1a1216" />
</svelte:head>

<a href="#content" class="skip-link">შინაარსზე გადასვლა</a>
<header class="border-b bg-[var(--ink)]">
  <div class="site-width flex min-h-[4.75rem] flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3">
    <a href="/" class="flex min-h-11 items-center gap-3 rounded-md font-bold">
      <span class="grid size-10 shrink-0 place-items-center rounded-md bg-primary">
        <BookOpen size={20} aria-hidden="true" />
      </span>
      კითხვების არქივი
    </a>
    <nav aria-label="მთავარი ნავიგაცია" class="grid w-full grid-cols-3 gap-1 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2">
      <a href="/" class="site-button !px-2 hover:bg-muted sm:!px-4" aria-current={currentPath === "/" ? "page" : undefined}>ტურნირები</a>
      <a href="/upload-file" class="site-button !px-2 hover:bg-muted sm:!px-4" aria-current={currentPath === "/upload-file" ? "page" : undefined}>
        <Upload size={16} aria-hidden="true" class="hidden sm:block" /> ატვირთვა
      </a>
      {#if $authStore.isAuthenticated}
        <button onclick={authStore.logout} class="site-button border !px-2 hover:bg-muted sm:!px-4">გამოსვლა</button>
      {:else}
        <a href="/login" class="site-button border !px-2 hover:bg-muted sm:!px-4" aria-current={currentPath === "/login" ? "page" : undefined}>
          <LogIn size={16} aria-hidden="true" class="hidden sm:block" /> შესვლა
        </a>
      {/if}
    </nav>
  </div>
</header>

<main id="content" tabindex="-1" class="site-width pb-16 pt-6 sm:pt-10">
  {#key currentPath}
    <div class="page-enter">
      {@render children()}
    </div>
  {/key}
</main>
<Toast />

<style>
  main:focus-visible { outline: 2px solid hsl(var(--ring)); outline-offset: -2px; }
  [aria-current="page"] { background: hsl(var(--muted)); text-decoration: underline; text-underline-offset: .3em; }
  .skip-link { position: fixed; top: 1rem; left: 1rem; z-index: 60; transform: translateY(-200%); background: var(--ink); padding: .75rem 1rem; }
  .skip-link:focus { transform: none; }
</style>
