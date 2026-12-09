<script>
  import BookOpen from "@lucide/svelte/icons/book-open";
  import Moon from "@lucide/svelte/icons/moon";
  import Sun from "@lucide/svelte/icons/sun";
  import { onMount } from "svelte";
  import LogIn from "@lucide/svelte/icons/log-in";
  import Upload from "@lucide/svelte/icons/upload";
  import { page } from "$app/state";
  import { authStore } from "#lib/auth/index.js";
  import "@fontsource-variable/noto-sans-georgian";
  import "../app.css";
  import Toast from "#lib/components/toast/Toast.svelte";

  const { children } = $props();
  const currentPath = $derived(page.url.pathname);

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

<a href="#content" class="skip-link">შინაარსზე გადასვლა</a>
<header class="site-header border-b">
  <div class="site-width flex min-h-[4.75rem] flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3">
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
    <nav aria-label="მთავარი ნავიგაცია" class:grid-cols-2={$authStore.user?.role === "superadmin"} class:grid-cols-3={$authStore.user?.role !== "superadmin"} class="grid w-full gap-1 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2">
      <a href="/" class="site-button !px-2 hover:bg-muted sm:!px-4" aria-current={currentPath === "/" ? "page" : undefined}>ტურნირები</a>
      <a href="/upload-file" class="site-button !px-2 hover:bg-muted sm:!px-4" aria-current={currentPath === "/upload-file" ? "page" : undefined}>
        <Upload size={16} aria-hidden="true" class="hidden sm:block" /> ატვირთვა
      </a>
      {#if $authStore.user?.role === "superadmin"}
        <a href="/admin" class="site-button !px-2 hover:bg-muted sm:!px-4" aria-current={currentPath === "/admin" ? "page" : undefined}>ადმინისტრირება</a>
      {/if}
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
