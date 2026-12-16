# Convert a Word question packet for Questions Archive

Turn an existing tournament packet into a new **Word Document (.docx)** that the uploader at [rsrquestions.com](https://rsrquestions.com/) can import. Use one tournament per file. Preserve the source language, names, wording, and citations. Field markers are always written in English. This guide follows the [Georgian upload instructions](https://rsrquestions.com/instruction) and accounts for how the current parser reads Word documents.

## 1. Extract the source content

1. Work from a copy. Read the questions in document order, including images, hyperlinks, tables, and notes that belong to a question. Open or convert legacy `.doc` files in a Word-compatible application before extracting their content.
2. Identify the tournament name, tournament authors, and exact date. Keep tournament credits separate from individual question credits.
3. For each question capture its number, prompt, official answer, accepted variants, comment, sources, authors, and any handout. Preserve the original numbering and order. Treat a double question (Georgian **დუპლეტი**) as one numbered record.
4. Leave tester credits and decorative elements out of the upload copy. Keep relevant handout text with its question.
5. Ask about missing or ambiguous answers, dates, tournament credits, and photo assignments. Use `n/a` when question author credits are unavailable. Do not invent them, infer an exact date from a year, or assume the tournament authors wrote every question. Report unresolved items separately from the Word file.

## 2. Write the tournament header

Start with these three fields in order, one Word paragraph per field. Use the actual title, authors, and date. The example values are illustrative.

~~~text
tour_name: თბილისის ჩემპიონატი
tour_author: ნინო მაისურაძე, გიორგი ლომიძე
tour_date: 2025-12-14
~~~

- `tour_name:` takes the complete tournament title. The platform rejects a title that already exists.
- `tour_author:` takes the names separated by ordinary ASCII commas.
- `tour_date:` takes a real calendar date in `YYYY-MM-DD` format, with two digits for the month and day. Start the first question immediately after the header. Any text between the date and the first question marker becomes part of the date value.

## 3. Write one five-field block per question

Write each marker once per question and in this exact order, even if the source document uses a different order:

1. `tour_question:`
2. `question_answer:`
3. `question_comment:`
4. `question_source:`
5. `question_author:`

Start each field on its own Word paragraph. Keep all five markers when a value is blank. Move any early author credit to the last field, after the comment and sources. Start the next `tour_question:` only after the current `question_author:`.

~~~text
tour_question: 1. კითხვის ტექსტი
question_answer: პასუხი
question_comment:
question_source: წყაროს დასახელება \n https://example.org/source
question_author: ნინო მაისურაძე, გიორგი ლომიძე
~~~

| Field | Instructions |
| --- | --- |
| `tour_question:` | Put a non-negative integer in ASCII digits immediately before a period, then a space and the prompt. Preserve question 0 when the original packet starts with a warm-up, using `tour_question: 0. Warm-up text`. Keep the following question numbers as written. Negative numbers are invalid. Write each number explicitly and use it only once per tournament. |
| `question_answer:` | Put the official answer here. Add accepted alternatives using `ჩათვლა:` as explained below. |
| `question_comment:` | Put the explanation here. When there is no comment, keep the marker and leave its value empty. |
| `question_source:` | Retain citations and full URLs. For a hyperlink shown as friendly text, extract its destination and write the bare URL on its own logical line. Separate sources with literal `\n` and omit list numbering. Keep the marker even when the source provides no citation. |
| `question_author:` | Credit the actual question authors, separated by ASCII commas. Use `n/a` when no question author is provided. This is always the last field of the block. |

Use the exact lowercase markers and ASCII colons. The parser matches these strings anywhere in the document body. A repeated marker, a pasted copy of this guide, or a reserved marker quoted within a question can split a record or mix up its fields. Flag such source content for review before declaring the file ready.

For example, if the original places the author before the comment, move the entire author line to the end:

~~~text
tour_question: 1. კოსტა გავრასის ფილმში ოფიცერ გერშტეინს ამის გაკეთების შემდეგ იღლია გამოერღვევა. ყურადღება, შეკითხვა: რის გაკეთებაზეა საუბარი?
question_answer: არიული მისალმების. ჩათვლა: აზრობრივად.
question_comment: გახმაურებული ფილმის „ამინ“ მოქმედება ნაცისტურ გერმანიაში ხდება, ოფიცერი გერშტეინი კი შესაბამისად ნაცისტი სამხედროა. შეკითხვა პირველი იყო, რაც დამატებით მინიშნებას წარმოადგენდა.
question_source: კ/ფ „ამინ“.
question_author: ანტონ ვაჭარაძე
~~~

If the importer reports `Check the number and field order in question block 1`, check the first question in the file. The block number refers to its position in the file. Check for a number of 0 or higher followed by a period and all five markers in the order above.

### Line breaks and accepted answers

Write `\n` as **two literal characters**, a backslash and lowercase `n`, for a display line break inside a prompt, answer, or sources. A Word paragraph is useful for separating fields, but its break does not produce a display line break in those fields. The comment field does not use this display convention.

Write `ჩათვლა:` after the official answer and before the first literal `\n` in that answer. The reader looks for the marker only on the first logical answer line.

~~~text
question_answer: ოფიციალური პასუხი. ჩათვლა: დასაშვები ვარიანტი \n პასუხის დამატებითი ხაზი
~~~

### Double question

Keep both prompts inside one question field and both responses inside one answer field. The outer number is the archive question number. The inner numbers are ordinary text.

~~~text
tour_question: 13. დუპლეტი: \n 1. პირველი კითხვა \n 2. მეორე კითხვა.
question_answer: 1. პირველი პასუხი \n 2. მეორე პასუხი
question_comment: კომენტარი
question_source: წყარო
question_author: ავტორი
~~~

### Questions with handouts

- **Text handout:** Include the handout inside the prompt, after `დასარიგებელი მასალა:` and before the question text. Put one pair of square brackets around the handout text only, with a space inside each bracket for newly formatted handouts (for example, `[ Switzzzerland ]`). If the original handout is already enclosed in square brackets, preserve it exactly, including its spacing, and do not add another pair. Use literal `\n` to separate the label, handout, and question text. Omit `additional_resource:` for text-only material.
- **Photo handout:** Put `additional_resource:` in the question block before `question_answer:`. Place one real embedded image inline after `additional_resource:`. If the image is already enclosed in square brackets, preserve that pair and its spacing. Otherwise, type `[ ` immediately before the image and ` ]` immediately after it, as in `additional_resource: [ image ]`. The word `image` represents the embedded picture. A URL, path, description, or printed placeholder cannot substitute for it.
- The importer matches each embedded picture to the question block containing it. Include one picture per marked question and remove unrelated pictures such as logos, especially inside question blocks. If a question needs several pictures, get approval for how to combine or handle them before upload.
- The reader renders the photo after the first logical line of the question. The exact position of the picture in Word does not choose where it displays.

Example of a text handout in the `tour_question:` field:

```text
tour_question: 14. დასარიგებელი მასალა: \n [ Switzzzerland ] \n შვეიცარიის უშფოთველ გარემოს ჯორჯ ელიოტი ადარებდა… \n დაასრულეთ წინადადება სიტყვით, რომელშიც სამი ერთნაირი ხმოვანია
```

In the photo example below, replace the word `image` with the actual inline picture in the same Word paragraph. Keep the brackets and place the entire paragraph before the answer.

~~~text
tour_question: 14. დასარიგებელი მასალა: \n შეკითხვის ძირითადი ნაწილი
additional_resource: [ image ]
question_answer: პასუხი
question_comment: კომენტარი
question_source: წყარო
question_author: ავტორი
~~~

## 4. Generate the .docx

- Save a genuine OOXML Word document at or below **10 MiB (10,485,760 bytes)**. The upload page mentions `.doc`, but the backend opens the file as a ZIP package and reads `word/document.xml`. Renaming a legacy Word file or a text file does not convert it.
- Use ordinary paragraphs in the main body. Move necessary source content from tables, headers, footers, text boxes, or other structures into the appropriate field. Use explicit numbers rather than Word's automatic numbering.
- When generating programmatically, keep each field in one plain Word run where practical. The parser trims each XML text node before joining it. Splitting a sentence across differently formatted runs can remove spaces around styled words.
- Keep this guide, Markdown fences, and agent notes out of the Word file.

## 5. Validate before handing it over

1. Reopen the output in Word or another Word-compatible reader and verify that the Georgian text, punctuation, URLs, and photos survived saving.
2. Confirm the three header markers occur once each in order. Check for one complete five-field block per original question, with the five markers in exact order, unique question numbers, and no repeated or omitted markers.
3. Compare the prompts, answers, comments, sources, and credits against the original. Check that the date field contains only the date, the author lists use ASCII commas, and display breaks use literal `\n`.
4. Count the marked photo questions and embedded body pictures. Check that they match one to one and in order and that each embedded image has exactly one pair of square brackets around it. If inspecting the package directly, each embedded image used by a question should resolve via `word/_rels/document.xml.rels` to a file under `word/media/`.
5. Deliver the validated `.docx` and report any unresolved items separately. Upload only when explicitly requested.

## 6. Preview, submit for approval, and verify

1. Sign in, open the upload page, select the finished file, and open the preview. This creates a private draft.
2. Check the title, authors, date, and question count. Review the prompts, answers, sources, and photos on their assigned questions. Edit any individual question in the preview before submitting.
3. Send the packet for approval. It stays private until a superadmin approves and publishes it. The upload page lists the packet's current status and any rejection reason. Superadmins are notified by email and manage pending packets from the admin page. A superadmin who uploads their own packet can publish it directly from the preview.
4. After publication, open the public tournament and check the result. Ask the superadmin to remove any incorrect published packet before resubmitting it under the same tournament title.
