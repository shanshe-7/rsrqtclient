<script lang="js">
  import { publicApi } from "#lib/api/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import Link from "../../common/link.svelte";

  import { PUBLIC_BASE_URL } from "$app/env/public";

  let isDownloading = false;

  async function handleDownload(event) {
    event.preventDefault();

    try {
      isDownloading = true;

      const response = await publicApi.get(
        PUBLIC_BASE_URL + "/public/download/example",
        {
          isFile: true,
        }
      );

      const url = window.URL.createObjectURL(response);

      const link = document.createElement("a");
      link.href = url;

      const filename = "მაგალითი.docx";

      link.download = filename;
      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("error", error);
    } finally {
      isDownloading = false;
    }
  }
</script>

<svelte:head>
  <title>ატვირთვის ინსტრუქცია · კითხვების არქივი</title>
</svelte:head>

<article class="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-6 [overflow-wrap:anywhere]">
  <h1 class="page-title">ატვირთვის ინსტრუქცია</h1>

  <div class="panel flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
    <Link href="/upload-file">ატვირთვა</Link>
    <Button
      class="cursor-pointer"
      onclick={handleDownload}
      disabled={isDownloading}
    >
      {#if isDownloading}
        მაგალითი...
      {:else}
        მაგალითი
      {/if}
    </Button>
  </div>

  <p class="text-lg w-full">
    ინსტრუქციის უკეთ გასაგებად გთხოვთ წაკითხვის შემდეგ <button
      on:click={handleDownload}
      class="site-link font-bold">გადმოწეროთ</button
    > მაგალითი ფაილი.
  </p>

  <p class="text-lg w-full">ფაილის ასატვირთად აუცილებელია იყოთ დალოგინებული.</p>

  <p class="text-lg w-full">ფაილი უნდა იყოს doc, docx ფორმატის.</p>

  <div class="panel grid gap-3 p-5 sm:p-7">
    <h2 class="text-lg font-bold">ტურნირის შესახებ ინფორმაცია უნდა იყოს შემდეგი ფორმატის:</h2>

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
  </div>

  <div class="panel grid gap-3 p-5 sm:p-7">
    <h2 class="text-lg font-bold">კითხვა უნდა იყოს შემდეგი ფორმატის:</h2>

    <p><strong>tour_question: 1.</strong> შეკითხვის ძირითადი ნაწილი</p>
    <p class="text-muted-foreground align-middle">
      * - ეს ნაწილია აუცილებალია - ქივორდი, შემდეგ ორწერტილი, კითხვის ნომერი,
      წერტილი.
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

  </div>

  <div class="panel grid gap-3 p-5 sm:p-7">
    <h2 class="text-lg font-bold">შეკითხვის მაგალითი:</h2>
    <p>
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

  <div class="panel grid gap-3 p-5 sm:p-7">
    <h2 class="text-lg font-bold">დუპლეტის მაგალითი:</h2>
    <p>
      tour_question: 13. დუპლეტი: \n <br />1. პირველი კითხვა \n <br />2. მეორე
      კითხვა.
      <br /> question_answer: 1. პასუხი1 2. პასუხი2
      <br /> question_comment: კომენტარი <br />
      question_source: წყარო
      <br /> question_author: ავტორი
    </p>
  </div>

  <div class="panel grid gap-3 p-5 sm:p-7">
    <h2 class="text-lg font-bold">მასალიანი შეკითხვის მაგალითი:</h2>
    <p>
      tour_question: 14. . დასარიგებელი მასალა: \n additional_resource: [ფოტო]
      \n შეკითხვის ძირითადი ნაწილი
      <br /> question_answer: პასუხი
      <br /> question_comment: კომენტარი <br />
      question_source: წყარო
      <br /> question_author: ავტორი
    </p>
  </div>

  <div class="panel grid gap-3 p-5 sm:p-7">
    <p class="text-underline underline italic">
      <b>მნიშვნელოვანი ინფორმაცია:</b>
    </p>
    <p>
      ატვირთვის შემდეგ შეამოწმეთ ატვირთული ტურნირი. თუ მოხდა ისე რომ სწორად არ
      აიტვირთა, წაშალეთ ტურნირი, ჩაასწორეთ ფაილი და თავიდან ატვირთეთ.
    </p>
  </div>
</article>
