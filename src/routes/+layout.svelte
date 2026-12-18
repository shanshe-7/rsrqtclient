<script>
  import BookOpen from "@lucide/svelte/icons/book-open";
  import Menu from "@lucide/svelte/icons/menu";
  import X from "@lucide/svelte/icons/x";
  import Search from "@lucide/svelte/icons/search";
  import { afterNavigate, goto } from "$app/navigation";
  import Moon from "@lucide/svelte/icons/moon";
  import Sun from "@lucide/svelte/icons/sun";
  import { onMount } from "svelte";
  import LogIn from "@lucide/svelte/icons/log-in";
  import Upload from "@lucide/svelte/icons/upload";
  import { page } from "$app/state";
  import { authStore } from "#lib/auth/index.js";
  import "@fontsource-variable/noto-sans-georgian";
  import "../app.css";
  import Toast, { addToast } from "#lib/components/toast/Toast.svelte";

  const { children } = $props();
  const currentPath = $derived(page.url.pathname);

  let menuOpen = $state(false);
  let menuButton;
  let searchTerm = $state("");
  const trimmedSearch = $derived(searchTerm.trim());
  const canSearch = $derived([...trimmedSearch].length >= 3 && [...trimmedSearch].length <= 120);

  $effect(() => {
    searchTerm = currentPath === "/search" ? page.url.searchParams.get("q") ?? "" : "";
  });

  function search(event) {
    event.preventDefault();
    if (canSearch) goto("/search?" + new URLSearchParams({ q: trimmedSearch }));
  }

  afterNavigate(() => { menuOpen = false; });

  let lightMode = $state(true);

  onMount(() => {
    lightMode = document.documentElement.dataset.theme === "light";
    if ($authStore.isAuthenticated) authStore.refreshRole().catch(() => {});
  });

  function toggleTheme() {
    lightMode = !lightMode;
    const theme = lightMode ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", lightMode ? "#5a1727" : "#1a1216");
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // The current page still uses the selected theme.
    }
  }
</script>

<svelte:window onkeydown={(event) => {
  if (event.key === "Escape" && menuOpen) {
    menuOpen = false;
    menuButton?.focus();
  }
}} />
<a href="#content" class="skip-link">შინაარსზე გადასვლა</a>
<header class="site-header border-b">
  <div class="site-width flex min-h-16 flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2.5 sm:gap-x-5 sm:py-3">
    <div class="flex items-center gap-2">
      <a href="/" aria-label="მთავარი გვერდი" class="header-logo grid size-11 shrink-0 place-items-center rounded-md">
        <BookOpen size={20} aria-hidden="true" />
      </a>
      <button
        type="button"
        class="site-button border !px-3"
        aria-label="ღია რეჟიმი"
        aria-pressed={lightMode}
        title={lightMode ? "მუქ რეჟიმზე გადასვლა" : "ღია რეჟიმზე გადასვლა"}
        onclick={toggleTheme}
      >
        {#if lightMode}
          <Moon size={20} aria-hidden="true" />
        {:else}
          <Sun size={20} aria-hidden="true" />
        {/if}
      </button>
    </div>
    <button
      bind:this={menuButton}
      type="button"
      class="site-button border !px-3 sm:hidden"
      aria-controls="main-navigation"
      aria-expanded={menuOpen}
      onclick={() => (menuOpen = !menuOpen)}
    >
      {#if menuOpen}<X size={20} aria-hidden="true" />{:else}<Menu size={20} aria-hidden="true" />{/if}
      მენიუ
    </button>
    <form
      action="/search"
      method="GET"
      role="search"
      class="order-2 flex min-w-0 basis-full items-center gap-1 rounded-lg border bg-white/10 p-1 focus-within:ring-2 focus-within:ring-[hsl(var(--ring))] lg:order-none lg:max-w-sm lg:flex-1"
      onsubmit={search}
    >
      <label for="header-search" class="sr-only">კითხვების ძიება</label>
      <input
        id="header-search"
        name="q"
        type="search"
        class="min-h-11 min-w-0 flex-1 rounded-md bg-transparent px-3 text-base text-white placeholder:text-white/80 focus-visible:outline-none"
        placeholder="მოძებნე კითხვა"
        aria-describedby="header-search-hint"
        bind:value={searchTerm}
      />
      <span id="header-search-hint" class="sr-only">შეიყვანეთ 3-დან 120-მდე სიმბოლო.</span>
      <button
        type="submit"
        class="site-button min-w-11 border bg-white/10 !p-2 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="ძიება"
        disabled={!canSearch}
      ><Search size={21} aria-hidden="true" /></button>
    </form>
    <nav id="main-navigation" aria-label="მთავარი ნავიგაცია" class:hidden={!menuOpen} class="order-3 w-full gap-1 border-t pt-2 lg:order-none max-sm:[&>.site-button]:justify-start sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2 sm:border-0 sm:pt-0" class:grid={menuOpen}>
      <a href="/" class="site-button !px-3 hover:bg-muted sm:!px-4" aria-current={currentPath === "/" ? "page" : undefined}>ტურნირები</a>
      <a href="/upload-file" class="site-button !px-3 hover:bg-muted sm:!px-4" aria-current={currentPath === "/upload-file" ? "page" : undefined}>
        <Upload size={16} aria-hidden="true" class="hidden sm:block" /> ატვირთვა
      </a>
      {#if $authStore.user?.role === "superadmin"}
        <a href="/admin" class="site-button !px-3 hover:bg-muted sm:!px-4" aria-current={currentPath === "/admin" ? "page" : undefined}>ადმინისტრირება</a>
      {/if}
      {#if $authStore.isAuthenticated}
        <button onclick={async () => {
          menuOpen = false;
          if (!(await authStore.logout())) addToast("გამოსვლა ვერ მოხერხდა. სცადეთ ხელახლა.", "error");
        }} class="site-button border !px-3 hover:bg-muted sm:!px-4">გამოსვლა</button>
      {:else}
        <a href="/login" class="site-button border !px-3 hover:bg-muted sm:!px-4" aria-current={currentPath === "/login" ? "page" : undefined}>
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
  .site-header {
    color: white;
    background: var(--header);
    --icon: #d6eaff;
    --border: var(--header-border);
    --muted: var(--header-hover);
    --ring: var(--header-ring);
  }
  .site-header .site-button:hover, .site-header .site-button[aria-pressed="true"],
  .header-logo:hover { background: hsl(var(--header-hover)); }
  .header-logo { background: var(--header-logo); }
  [aria-current="page"] { background: hsl(var(--muted)); text-decoration: underline; text-underline-offset: .3em; }
  .skip-link { position: fixed; top: 1rem; left: 1rem; z-index: 60; transform: translateY(-200%); color: hsl(var(--foreground)); background: var(--ink); padding: .75rem 1rem; }
  .skip-link:focus { transform: none; }
</style>
