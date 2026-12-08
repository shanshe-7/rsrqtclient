<script lang="js">
  import { authStore } from "#lib/auth/index.js";
  import { publicApi } from "./../../lib/api/index.js";
  import * as Form from "#lib/components/ui/form/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { superForm } from "sveltekit-superforms";
  import Link from "../../common/link.svelte";
  import Toast, { addToast } from "#lib/components/toast/Toast.svelte";
  import { PUBLIC_BASE_URL } from "$app/env/public";

  import { z } from "zod";

  const formSchema = z.object({
    email: z.string().email("მეილის არასწორი მისამართი"), // Required valid email
  });

  export let data = {};
  let isSubmitting = false;

  const form = superForm(data);

  export let errors = {};

  const { form: formData, errors: formErrors, reset } = form;

  async function handleSubmit(event) {
    event.preventDefault();

    const validationResult = formSchema.safeParse($formData);

    if (!validationResult.success) {
      errors = z.flattenError(validationResult.error).fieldErrors;
    } else {
      errors = {};
      isSubmitting = true;
      try {
        await publicApi.post(
          PUBLIC_BASE_URL + "/public/forgot-password",
          $formData
        );
        addToast("მოთხოვნა წარმატებით გაიგზავნა, გთხოვთ შეამოწმოთ მეილი");
        reset();
      } catch (error) {
        console.error(error);
        addToast(error?.error || error?.statusText, "error");

        console.error("error", error);
      } finally {
        isSubmitting = false;
      }
    }
  }
</script>

<Toast />

<div class="flex justify-center items-center flex-col gap-8 p-5 w-full">
  <form on:submit={handleSubmit} class="w-full md:w-2/4">
    <Form.Field {form} name="email">
      <Form.Control>
        {#snippet children({ props: attrs })}
          <Form.Label>მოქმედი მეილი</Form.Label>
          <Input required type="email" {...attrs} bind:value={$formData.email} />
        {/snippet}
      </Form.Control>
      <Form.FieldErrors
        ><p class="p-0 h-5">
          {errors.hasOwnProperty("email") ? errors["email"] : ""}
        </p></Form.FieldErrors
      >
    </Form.Field>

    <Form.Button class="mt-6 w-20" type="submit" disabled={isSubmitting}>
      {#if isSubmitting}
        გაგზავნა...
      {:else}
        გაგზავნა
      {/if}
    </Form.Button>
  </form>
</div>
