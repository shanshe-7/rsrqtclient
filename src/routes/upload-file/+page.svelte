<script lang="js">
  import { authStore } from "#lib/auth/index.js";
  import * as Form from "#lib/components/ui/form/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { superForm } from "sveltekit-superforms";
  import Link from "../../common/link.svelte";
  import { PUBLIC_BASE_URL } from "$app/env/public";

  import { z } from "zod";
  import { api } from "#lib/api/index.js";
  import { addToast } from "#lib/components/toast/Toast.svelte";
  import { goto } from "$app/navigation";

  const MB = (size) => {
    return size * 1024 * 1024;
  };

  const formSchema = z.object({
    file: z
      .custom()
      .refine((file) => file instanceof File, {
        message: "Must be a valid file",
      })
      .refine((file) => file.size <= MB(10), {
        message: "File must be less than 10MB",
      })
      .refine(
        (file) =>
          [
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          ].includes(file.type),
        {
          message: "File must be a valid Word document",
        }
      ),
  });
  export let data = {};

  const form = superForm(data);

  export let errors = {};
  let isSubmitting = false;

  const { form: formData, errors: formErrors } = form;

  async function handleSubmit(event) {
    event.preventDefault();

    const validationResult = formSchema.safeParse($formData);

    if (!validationResult.success) {
      errors = z.flattenError(validationResult.error).fieldErrors;
    } else {
      try {
        errors = {};
        isSubmitting = true;

        const fd = new FormData();
        fd.append("file", $formData.file);

        await api.postNonJson(PUBLIC_BASE_URL + "/protected/file", fd);
        addToast("ტურნირი წარმატებით აიტვირთა", "success", 800);

        setTimeout(() => {
          goto("/");
        }, 800);
      } catch (error) {
        addToast(error?.error || error?.statusText, "error");
        console.error("error", error);
      } finally {
        errors = {};
        isSubmitting = false;
      }
    }
  }
</script>

<svelte:head>
  <title>ტურნირის ატვირთვა · კითხვების არქივი</title>
</svelte:head>

<section class="form-page panel">
  <h1 class="page-title">ტურნირის ატვირთვა</h1>

  <p class="text-muted-foreground">
    <strong
      >ფაილის ასატვირთად საჭიროა ფაილს ჰქონდეს სპეციალური ფორმატი. ამიტომ
      ატვირთვამდე გთხოვთ გაეცნოთ</strong
    >
    <Link href="/instruction">ინსტრუქციას</Link>
  </p>

  <form on:submit={handleSubmit} class="grid w-full gap-4">
    <Form.Field {form} name="file">
      <Form.Control>
        {#snippet children({ props: attrs })}
          <Form.Label class="cursor-pointer">ატვირთეთ ფაილი</Form.Label>
          <Input
            on:change={(event) => {
              const file = event.target.files[0];
              $formData.file = file;
            }}
            required
            id="file"
            name="file"
            type="file"
            class="cursor-pointer"
            style={!$formData.file && "font-size: 0px"}
            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            {...attrs}
          />
        {/snippet}
      </Form.Control>
      <Form.FieldErrors
        ><p class="break-words leading-relaxed">
          {errors.hasOwnProperty("file") ? errors["file"] : ""}
        </p></Form.FieldErrors
      >
    </Form.Field>

    <Form.Button class="mt-2 w-fit" type="submit" disabled={isSubmitting}>
      {#if isSubmitting}
        გაგზავნა...
      {:else}
        გაგზავნა
      {/if}</Form.Button
    >
  </form>
</section>
