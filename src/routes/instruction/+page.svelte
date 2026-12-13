<script>
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Download from "@lucide/svelte/icons/download";
  import { Button } from "#lib/components/ui/button/index.js";
  import { PUBLIC_BASE_URL } from "$app/env/public";
  import { asset } from "$app/paths";

  let isDownloading = $state(false);
  let downloadError = $state("");

  async function handleDownload() {
    isDownloading = true;
    downloadError = "";

    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 15_000);

    try {
      const response = await fetch(PUBLIC_BASE_URL + "/public/download/example", { signal: request.signal });
      if (!response.ok) throw new Error("Could not download the sample document");
      const file = await response.blob();
      if (file.size === 0) throw new Error("Empty sample document");

      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "მაგალითი.docx";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch {
      downloadError = "მაგალითის ჩამოტვირთვა ვერ მოხერხდა. სცადეთ ხელახლა.";
    } finally {
      clearTimeout(timeout);
      isDownloading = false;
    }
  }
</script>

<svelte:head>
  <title>ატვირთვის ინსტრუქცია · კითხვების არქივი</title>
</svelte:head>

<article class="guide">
  <header class="guide-header">
    <h1 class="page-title pb-2">ტურნირის ატვირთვის ინსტრუქცია</h1>
    <div class="flex flex-wrap gap-3">
      <Button onclick={handleDownload} disabled={isDownloading} class="gap-2">
        <Download size={18} aria-hidden="true" />
        ჩამოტვირთეთ მაგალითი (.docx)
      </Button>
      <a
        href={asset("upload-instructions.md")}
        download="upload-instructions.md"
        class="site-button border border-input hover:bg-accent"
      >
        <Download size={18} aria-hidden="true" />
        ჩამოტვირთეთ ინსტრუქცია (.md)
      </a>
      <a href="/upload-file" class="site-button border border-input hover:bg-accent">
        ატვირთვის გვერდი <ArrowRight size={17} aria-hidden="true" />
      </a>
    </div>
  </header>

  <div class="guide-layout">
    <nav aria-label="ინსტრუქციის ნაბიჯები" class="panel guide-nav">
      <ol>
        <li><a href="#document">1. მოამზადეთ დოკუმენტი</a></li>
        <li><a href="#tournament">2. ჩაწერეთ ტურნირის მონაცემები</a></li>
        <li><a href="#questions">3. დაამატეთ კითხვები</a></li>
        <li><a href="#upload">4. ატვირთეთ და შეამოწმეთ</a></li>
      </ol>
    </nav>

    <div class="guide-steps">
      <section id="document" class="panel guide-step" aria-label="მოამზადეთ დოკუმენტი">
      <p class="reading-text">
        ინსტრუქციის უკეთ გასაგებად გთხოვთ წაკითხვის შემდეგ <button
          type="button" onclick={handleDownload} disabled={isDownloading} aria-busy={isDownloading}
          class="site-link font-bold">გადმოწეროთ</button
        > მაგალითი ფაილი.
      </p>

      {#if downloadError}
        <p role="alert" class="text-destructive">{downloadError}</p>
      {/if}

      <p class="reading-text">ფაილის ასატვირთად აუცილებელია იყოთ დალოგინებული.</p>

      <p class="reading-text">ფაილი უნდა იყოს doc, docx ფორმატის.</p>
      </section>

      <section id="tournament" class="panel guide-step" aria-labelledby="tournament-title">
        <h2 id="tournament-title">ტურნირის შესახებ ინფორმაცია უნდა იყოს შემდეგი ფორმატის:</h2>

        <p><strong>tour_name:</strong> სახელი</p>
        <p><strong>tour_author:</strong> ავტორი1, ავტორი2, ავტორი3</p>
        <p>
          <strong>tour_date:</strong> 2024-03-10 (ამ ფორმატით - YYYY-MM-DD - წელი - თვე
          - დღე)
        </p>

        <p class="text-muted-foreground">
          * - ამ ეტაპზე სამწუხაროდ ვერ მოხერხდა ტესტერების შესახებ ინორმაციის
          დამატება. გთხოვთ ეს ინფორმაცია ამოიღოთ ფაილიდან.

          <br />
          * - ასევე განსაკუთრებული ყურადღება მიაქციეთ იმას, რომ ქივორდები როგორიც არის
          მაგალითად (tour_name:) სწორად იყოს. არ გამოგრჩეთ ორწერტილი.
          <br />
          * - ავტორების სია გამოყავით მძიმით (,).
          <br />
          * - ტურნირის ჩატარების თარიღის ფორმატი უნდა იყოს ისე როგორც მაგალითშია.

          <br />
          * - თანმიმდევრობა მნიშვნელოვანია - უნდა იყოს ჯერ ტურნირის სახელი, შემდეგ ავტორები,
          და ბოლოს თარიღი.
        </p>
      </section>

      <section id="questions" class="panel guide-step" aria-labelledby="questions-title">
        <h2 id="questions-title">კითხვა უნდა იყოს შემდეგი ფორმატის:</h2>

        <p><strong>tour_question: 1.</strong> შეკითხვის ძირითადი ნაწილი</p>
        <p class="text-muted-foreground align-middle">
          * - ეს ნაწილია აუცილებალია - ქივორდი, შემდეგ ორწერტილი, კითხვის ნომერი,
          წერტილი. გასახურებელი კითხვა შეიძლება იყოს <strong>tour_question: 0.</strong> უარყოფითი ნომერი დაუშვებელია.
          <br />
          * - თუ კითხვას აქვს დასარიგებელი მასალა და ეს მასალა არის ფოტო. გთხოვთ მასალას
          წინ მიუწეროთ ეს ქივორდი - <strong>additional_resource:</strong> (ტექსტური
          ტიპის მასალაზე ეს ქივორდი არ არის საჭირო).
          <br />
          * - თუ გინდათ რომ კითხვის რაღაც ნაწილი დაიწყოს ახალი ხაზიდან (მაგალითად ლექსია
          და გინდათ ხაზები გამოყოფილი იყოს) იმ ნაწილს რომლის ახალი ხაზიდან დაწყებაც გინდათ
          წინ დაუსწერეთ ეს - <strong>\n</strong>
          <br />
          * - დუპლეტისა და მასალიანი კითხვის მაგალითები იხილეთ ქვემოთ
        </p>
        <p><strong>question_answer:</strong> პასუხი</p>
        <p class="text-muted-foreground">
          * - თუ კითხვას აქვს ჩათვლაც, ჩათვლის ნაწილიც ქივოდის შემდეგ უნდა მოდიოდეს
        </p>
        <p><strong>question_comment:</strong> კომენტარი</p>
        <p class="text-muted-foreground">
          * - გთხოვთ აუცილებლად მიუთითეთ კომენტარის ნაწილი. თუ კითხვას კომენტარი არ
          აქვს, question_comment: ეს ნაწილი დატოვეთ მხოლოდ.
        </p>
        <p><strong>question_source:</strong> წყაროების სია</p>
        <p class="text-muted-foreground">
          * - რამდენიმე მნიშვნელოვანი შენიშვნა წყაროებთან დაკავშირებით:

          <br />
          * - თუ წყარო არის ლინკი და არა ტექსტი, მიუთითეთ პირდაპირ ლინკი და არა მაგალითი
          "წყარო", ან "ბმული".

          <br />
          * - არ დანომროთ წყაროები. წყაროები ერთმანეთისგან გამოყავით ამ სიმბოლოთი.
          <strong>\n</strong>
          <br />
          * - წყაროს მაგალითი: question_source: ირაკლი მახარაძე „დიადი მუნჯი“ \n https://www.live.ge/fexburti/pirveli-mertskhlis-alegoria/
        </p>
        <p><strong>question_author:</strong> ავტორების სია</p>
        <p class="text-muted-foreground">
          * - ავტორების სია გამოყავით მძიმით (,).
          <br />
          აუცილებლად მიუთითეთ ავტორ(ებ)ი
        </p>

        <div>
          <h3 class="mb-2 font-bold">შეკითხვის მაგალითი:</h3>
        <p class="example">
          tour_question: 12. ერთი წიგნის გმირი სკოლაში შესვლას ენთუზიაზმით არ ხვდება
          და ამბობს, რომ სკოლაში შესვლით იწყება იქსი. ერთი წყაროს თანახმად “იქსის”
          ადაპტაციით 1960-იან წლებში სტენლი კუბრიკი იყო დაინტერესებული. ყურადღება,
          შეკითხვა: დაასახელეთ იქსი ორი სიტყვით. <br /> question_answer: ბავშვობის
          დასასრული.
          <br /> question_comment: პერსონაჟის თქმით სკოლაში შესვლით უდარდელი
          ბავშვობა მთავრდება. სტენლი კუბრიკი 1960-იან წლებში არტურ კლარკის
          ნაწარმოების “ბავშვობის დასასულის” ადაპტაციას აპირებდა, თუმცა საბოლოოდ
          რეჟისორმა კლარკის სხვა ნაწარმოებზე შეაჩერა არჩევანი. <br />
          question_source: “ჩემი წუთისოფელი” - ვახუშტი კოტეტიშვილი \n https://en.wikipedia.org/wiki/Childhood%27s_End#cite_note-Baxter-27
          <br /> question_author: შანშე ქენქაძე.
        </p>
        </div>

        <details>
          <summary>დუპლეტის მაგალითი:</summary>
        <p class="example">
          tour_question: 13. დუპლეტი: \n <br />1. პირველი კითხვა \n <br />2. მეორე
          კითხვა.
          <br /> question_answer: 1. პასუხი1 2. პასუხი2
          <br /> question_comment: კომენტარი <br />
          question_source: წყარო
          <br /> question_author: ავტორი
        </p>
        </details>

        <details>
          <summary>მასალიანი შეკითხვის მაგალითი:</summary>
        <p class="example">
          tour_question: 14. . დასარიგებელი მასალა: \n additional_resource: [ფოტო]
          \n შეკითხვის ძირითადი ნაწილი
          <br /> question_answer: პასუხი
          <br /> question_comment: კომენტარი <br />
          question_source: წყარო
          <br /> question_author: ავტორი
        </p>
        </details>
      </section>

      <section id="upload" class="panel guide-step" aria-labelledby="upload-title">
        <h2 id="upload-title">მნიშვნელოვანი ინფორმაცია:</h2>
        <p>
          ატვირთვის შემდეგ შეამოწმეთ ატვირთული ტურნირი. თუ მოხდა ისე რომ სწორად არ
          აიტვირთა, წაშალეთ ტურნირი, ჩაასწორეთ ფაილი და თავიდან ატვირთეთ.
        </p>
      </section>
    </div>
  </div>
</article>

<style>
  .guide { display: grid; gap: 2rem; max-width: 66rem; margin-inline: auto; overflow-wrap: anywhere; }
  .guide-header, .guide-steps, .guide-step { display: grid; min-width: 0; gap: 1rem; }
  .guide-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; align-items: start; }
  .guide-nav { padding: .5rem; }
  .guide-nav a {
    display: block;
    min-height: 2.75rem;
    padding: .55rem .75rem;
    border-radius: .35rem;
    text-decoration: underline;
    text-underline-offset: .18em;
  }
  .guide-nav a:hover { background: hsl(var(--accent)); }
  .guide-step { padding: clamp(1rem, 3vw, 1.75rem); scroll-margin-top: 1rem; }
  .guide-step:target { outline: 2px solid hsl(var(--ring)); outline-offset: 2px; }
  h2 { font-size: clamp(1.15rem, 2vw, 1.45rem); font-weight: 700; }
  .example {
    padding: .85rem 1rem;
    overflow-wrap: anywhere;
    border: 1px solid hsl(var(--border));
    border-radius: .65rem;
    background: var(--ink);
    font-family: ui-monospace, 'Noto Sans Georgian Variable', monospace;
    line-height: 1.75;
  }
  details { border-top: 1px solid hsl(var(--border)); }
  summary { cursor: pointer; min-height: 2.75rem; padding-block: .55rem; font-weight: 600; }
  summary:focus-visible { outline: 3px solid hsl(var(--ring)); outline-offset: 2px; border-radius: .25rem; }
  details[open] > .example { margin-top: .5rem; }
  @media (min-width: 64rem) {
    .guide-layout { grid-template-columns: 14rem minmax(0, 1fr); gap: 1.75rem; }
    .guide-nav { position: sticky; top: 1rem; }
  }
</style>
