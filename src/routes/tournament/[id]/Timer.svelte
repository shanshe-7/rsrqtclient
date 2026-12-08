<script>
  import { onDestroy } from "svelte";
  import { prefersReducedMotion, tweened } from "svelte/motion";
  import { linear as easing } from "svelte/easing";

  let countdown = 60;
  let audio;
  let muted = false;

  let now = Date.now();
  let end = now + countdown * 1000;
  let intervalId;
  let resetId;

  onDestroy(() => {
    clearInterval(intervalId);
    clearTimeout(resetId);
  });

  const duration = 1000;
  let offset = tweened(1, { duration, easing });
  let rotation = tweened(360, { duration, easing });

  $: count = Math.max(Math.ceil((end - now) / 1000), 0);
  $: offset.set(count / countdown, { duration: prefersReducedMotion.current ? 0 : duration });
  $: rotation.set((count / countdown) * 360, { duration: prefersReducedMotion.current ? 0 : duration });

  function tick() {
    now = Date.now();

    if (now >= end) {
      clearInterval(intervalId);
      intervalId = undefined;
      if (audio && !muted) {
        audio.play();
      }

      const delay = muted ? 1000 : 2900;
      resetId = setTimeout(handleReset, delay);
    }
  }

  function handleStart() {
    now = Date.now();
    end = now + count * 1000;

    clearInterval(intervalId);
    intervalId = setInterval(tick, 100);
  }

  function handlePause() {
    clearInterval(intervalId);
    intervalId = undefined;
  }

  function handleReset() {
    clearInterval(intervalId);
    clearTimeout(resetId);
    intervalId = undefined;

    offset.set(1);
    rotation.set(360);
    now = Date.now();
    end = now + countdown * 1000;
  }

  function toggleMute() {
    muted = !muted;
  }
</script>

<div class="page-enter flex w-full flex-col items-center">
  <audio src="/alarm.mp3" bind:this={audio}></audio>

  <svg viewBox="-50 -50 100 100" class="h-36 w-full max-w-36" role="img" aria-label={`დარჩენილი დრო: ${count} წმ`}>
    <g fill="none" stroke-width="3">
      <circle stroke="var(--timer-track)" class="timer-track" r="46" />
      <path
        stroke="currentColor"
        class="timer-progress"
        d="M 0 -46 a 46 46 0 0 0 0 92 46 46 0 0 0 0 -92"
        pathLength="1"
        stroke-dasharray="1"
        stroke-dashoffset={$offset}
      />
    </g>

    <g fill="currentColor" stroke="none" class="timer-marker">
      <g transform="rotate({$rotation})">
        <g transform="translate(0 -46)">
          <circle r="4" />
        </g>
      </g>
    </g>

    <g text-anchor="middle" dominant-baseline="baseline" font-size="13">
      <text x="0" y="5" fill="currentColor">
        {count}
      </text>
    </g>
  </svg>

  <div class="mt-3 flex flex-wrap justify-center gap-2">
    {#if !intervalId}
      <!-- Start -->
      <button
        class="site-button min-w-11 bg-primary !p-2 hover:bg-accent"
        aria-label="დაწყება"
        disabled={count === 0}
        on:click={handleStart}
      >
        <svg viewBox="-50 -50 100 100" width="20" height="20">
          <path
            d="M -25 -40 l 60 40 -60 40z"
            fill="none"
            stroke="currentColor"
            stroke-width="20"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    {:else}
      <!-- Pause -->
      <button
        class="site-button min-w-11 bg-primary !p-2 hover:bg-accent"
        aria-label="შეჩერება"
        on:click={handlePause}
      >
        <svg viewBox="-50 -50 100 100" width="20" height="20">
          <path
            d="M -25 -30 v 60 m 50 0 v -60"
            fill="none"
            stroke="currentColor"
            stroke-width="20"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    {/if}

    <!-- Reset -->
    <button
      aria-label="განულება"
      on:click={handleReset}
      class="site-button min-w-11 bg-primary !p-2 hover:bg-accent"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path d="M12 5V2L8 6l4 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" />
      </svg>
    </button>

    <button class="site-button min-w-11 bg-secondary !p-2 hover:bg-accent" aria-label="ხმის გამორთვა" aria-pressed={muted} on:click={toggleMute}>
      {#if muted}
        <!-- Muted icon -->
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
          <path
            d="M16 7.41L14.59 6 12 8.59 9.41 6 8 7.41 10.59 10 8 12.59 9.41 14 12 11.41 14.59 14 16 12.59 13.41 10z"
          />
          <path d="M5 9v6h4l5 5V4l-5 5H5z" />
        </svg>
      {:else}
        <!-- Unmuted / volume icon -->
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
          <path d="M3 9v6h4l5 5V4L7 9H3z" />
          <path
            d="M14.5 12c0-1.77-1.02-3.29-2.5-4.03v8.06c1.48-.74 2.5-2.26 2.5-4.03z"
          />
        </svg>
      {/if}
    </button>
  </div>
</div>
