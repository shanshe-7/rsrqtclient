<script lang="js">
  import { publicApi } from "./../../lib/api/index.js";
  import { page } from "$app/state";
  import * as Form from "#lib/components/ui/form/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { superForm } from "sveltekit-superforms";
  import Link from "../../common/link.svelte";
  import Toast, { addToast } from "#lib/components/toast/Toast.svelte";
  import { goto } from "$app/navigation";
  import { PUBLIC_BASE_URL } from "$app/env/public";
  // Use 'goto' instead of 'navigate' for client-side routing

  import { z } from "zod";

  const formSchema = z.object({
    password: z
      .string()
      .min(6, "პასვორდი უნდა შედგებოდეს მინიმუმ 6 სიმბოლოსგან"),
    repeat: z.string().min(6, "პასვორდი უნდა შედგებოდეს მინიმუმ 6 სიმბოლოსგან"),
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
      const token = page.url.searchParams.get("token");

      if ($formData.password !== $formData.repeat) {
        errors["repeat"] = "პასვორდი არ ემთხვევა";
        return;
      }

      try {
        errors = {};
        isSubmitting = true;

        await publicApi.post(PUBLIC_BASE_URL + "/public/reset-password", {
          password: $formData.password,
          token,
        });

        await addToast("პასვორდი წარმატებით განახლდა", "success", 1000);

        setTimeout(() => {
          goto("/login");
        }, 900);
      } catch (error) {
        addToast(error?.error || error?.statusText, "error");
        console.log("error", error);
      } finally {
        isSubmitting = false;
      }
    }
  }
</script>

<Toast />

<div class="flex justify-center items-center flex-col gap-8 p-5 w-full">
  <form on:submit={handleSubmit} class="w-full md:w-2/4">
    <Form.Field {form} name="password">
      <Form.Control>
        {#snippet children({ props: attrs })}
          <Form.Label>პასვორდი</Form.Label>
          <Input
            required
            type="password"
            {...attrs}
            bind:value={$formData.password}
          />
        {/snippet}
      </Form.Control>
      <Form.FieldErrors
        ><p class="p-0 h-5">
          {errors.hasOwnProperty("password") ? errors["password"] : ""}
        </p></Form.FieldErrors
      >
    </Form.Field>

    <Form.Field {form} name="repeat">
      <Form.Control>
        {#snippet children({ props: attrs })}
          <Form.Label>გაიმეორეთ პასვორდი</Form.Label>
          <Input
            type="password"
            required
            {...attrs}
            bind:value={$formData.repeat}
          />
        {/snippet}
      </Form.Control>
      <Form.FieldErrors
        ><p class="p-0 h-5">
          {errors.hasOwnProperty("repeat") ? errors["repeat"] : ""}
        </p></Form.FieldErrors
      >
    </Form.Field>

    <Form.Button class="mt-6" type="submit" disabled={isSubmitting}>
      {#if isSubmitting}
        გაგზავნა...
      {:else}
        გაგზავნა
      {/if}</Form.Button
    >
  </form>
</div>
