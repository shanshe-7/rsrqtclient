<script>
  import Pause from "@lucide/svelte/icons/pause";
  import Play from "@lucide/svelte/icons/play";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import Volume2 from "@lucide/svelte/icons/volume-2";
  import VolumeX from "@lucide/svelte/icons/volume-x";
  import { onDestroy } from "svelte";

  const duration = 60_000;
  let remaining = $state(duration);
  let running = $state(false);
  let muted = $state(false);
  let audio;
  let deadline = 0;
  let nextTick;
  let runDuration = $state(duration);

  const seconds = $derived(Math.ceil(remaining / 1000));
  const completed = $derived(remaining === 0);
  const startLabel = $derived(remaining === duration ? "დაწყება" : completed ? "თავიდან დაწყება" : "გაგრძელება");

  onDestroy(() => {
    clearTimeout(nextTick);
    stopAlarm();
  });

  function stopAlarm() {
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }

  function update() {
    clearTimeout(nextTick);
    if (!running) return;

    remaining = Math.max(0, deadline - performance.now());
    if (remaining === 0) {
      running = false;
      if (audio && !muted) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
      return;
    }

    // Wake at the next visible second boundary. The deadline remains the source of truth.
    nextTick = setTimeout(update, remaining % 1000 || 1000);
  }

  function toggleRunning() {
    if (running) {
      update();
      running = false;
      clearTimeout(nextTick);
      return;
    }

    stopAlarm();
    runDuration = completed ? duration : remaining;
    deadline = performance.now() + runDuration;
    remaining = runDuration;
    running = true;
    update();
  }

  function reset() {
    running = false;
    clearTimeout(nextTick);
    stopAlarm();
    remaining = duration;
  }

  function toggleMute() {
    muted = !muted;
    if (muted) stopAlarm();
  }
</script>

<svelte:document onvisibilitychange={update} />

<div
  class="page-enter grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 lg:flex lg:flex-col"
  class:running
  style:--run-duration={`${runDuration}ms`}
  style:--start-offset={1 - runDuration / duration}
  style:--start-angle={`${(1 - runDuration / duration) * 360}deg`}
>
  <audio src="/alarm.mp3" preload="auto" bind:this={audio}></audio>

  <svg viewBox="-50 -50 100 100" class="row-span-2 size-[4.5rem] lg:size-36" role="img" aria-label={`დარჩენილი დრო: ${seconds} წმ`}>
    <g fill="none" stroke-width="3">
      <circle stroke="var(--timer-track)" class="timer-track" r="46" />
      <path
        stroke="currentColor"
        class="timer-progress"
        d="M 0 -46 a 46 46 0 0 0 0 92 46 46 0 0 0 0 -92"
        pathLength="1"
        stroke-dasharray="1"
        stroke-dashoffset={1 - remaining / duration}
      />
    </g>
    {#if !completed}
      <g fill="currentColor" class="timer-marker" style:transform={`rotate(${(1 - remaining / duration) * 360}deg)`}>
        <circle r="3.5" cy="-46" />
      </g>
    {/if}
    <text x="0" y="5" text-anchor="middle" font-size="15" fill="currentColor" class="tabular-nums">
      {seconds}
    </text>
  </svg>

  <div class="grid h-5 place-items-center self-end text-xs font-semibold text-foreground lg:self-center" role="status">
    {#if completed}
      <span class="timer-finished">დრო ამოიწურა</span>
    {/if}
  </div>

  <div class="flex flex-wrap justify-center gap-1 self-start lg:mt-2 lg:gap-2 lg:self-center">
    <button
      type="button"
      class="timer-control site-button min-w-11 bg-primary !p-2 hover:bg-accent"
      aria-label={running ? "შეჩერება" : startLabel}
      onclick={toggleRunning}
    >
      {#if running}
        <Pause size={20} aria-hidden="true" />
      {:else}
        <Play size={20} aria-hidden="true" />
      {/if}
    </button>

    <button
      type="button"
      aria-label="განულება"
      onclick={reset}
      class="timer-control site-button min-w-11 bg-primary !p-2 hover:bg-accent"
    >
      <RotateCcw size={20} aria-hidden="true" />
    </button>

    <button
      type="button"
      class="timer-control site-button min-w-11 bg-secondary !p-2 hover:bg-accent"
      aria-label="ხმის გამორთვა"
      aria-pressed={muted}
      onclick={toggleMute}
    >
      {#if muted}
        <VolumeX size={20} aria-hidden="true" />
      {:else}
        <Volume2 size={20} aria-hidden="true" />
      {/if}
    </button>
  </div>
</div>

<style>
  @media (prefers-reduced-motion: no-preference) {
    .running .timer-progress {
      animation: drain var(--run-duration) linear both;
    }

    .running .timer-marker {
      animation: orbit var(--run-duration) linear both;
    }

    .timer-control {
      transition: background-color 140ms ease, transform 140ms ease;
    }

    .timer-control:active {
      transform: scale(.96);
    }

    .timer-finished {
      animation: settle 180ms ease-out both;
    }

    @keyframes drain {
      from { stroke-dashoffset: var(--start-offset); }
      to { stroke-dashoffset: 1; }
    }

    @keyframes orbit {
      from { transform: rotate(var(--start-angle)); }
      to { transform: rotate(360deg); }
    }

    @keyframes settle {
      from { opacity: 0; transform: translateY(3px); }
    }
  }
</style>
