<script lang="js">
  import { authStore } from "#lib/auth/index.js";
  import * as Form from "#lib/components/ui/form/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { superForm } from "sveltekit-superforms";
  import { page } from "$app/state";

  import { z } from "zod";
  import { publicApi } from "#lib/api/index.js";
  import { addToast } from "#lib/components/toast/Toast.svelte";
  import { goto } from "$app/navigation";
  import { PUBLIC_BASE_URL } from "$app/env/public";

  const formSchema = z.object({
    email: z.string().email("მეილის არასწორი მისამართი"), // Required valid email
    password: z
      .string()
      .min(6, "პასვორდი უნდა შედგებოდეს მინიმუმ 6 სიმბოლოსგან"),
  });

  export let data = {};

  const form = superForm(data);

  export let errors = {};
  let isSubmitting = false;

  const { form: formData, errors: formErrors } = form;

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const validationResult = formSchema.safeParse($formData);

    if (!validationResult.success) {
      errors = z.flattenError(validationResult.error).fieldErrors;
    } else {
      try {
        errors = {};
        isSubmitting = true;
        const data = await publicApi.post(
          PUBLIC_BASE_URL + "/public/login",
          $formData
        );
        const { user, token } = data || {};

        if (!user || !token) {
          addToast("მონაცემები არასწორია", "error");
          return;
        }

        authStore.login({ user, token });
        const redirectUrl = page.url.searchParams.get("redirect") || "/";

        addToast("წარმატებით შეხვედით.");
        await goto(redirectUrl);
      } catch (error) {
        addToast(error?.error || error?.statusText, "error");
        console.error("error", error);
      } finally {
        isSubmitting = false;
      }
    }
  }
</script>

<form on:submit={handleSubmit} class="grid w-full gap-4">
  <Form.Field {form} name="email">
    <Form.Control>
      {#snippet children({ props: attrs })}
        <Form.Label>მეილი</Form.Label>
        <Input required type="email" {...attrs} bind:value={$formData.email} />
      {/snippet}
    </Form.Control>
    <Form.FieldErrors
      ><p class="break-words leading-relaxed">
        {errors.hasOwnProperty("email") ? errors["email"] : ""}
      </p></Form.FieldErrors
    >
  </Form.Field>

  <Form.Field {form} name="password">
    <Form.Control>
      {#snippet children({ props: attrs })}
        <Form.Label>პასვორდი</Form.Label>
        <Input
          type="password"
          required
          {...attrs}
          bind:value={$formData.password}
        />
      {/snippet}
    </Form.Control>
    <Form.FieldErrors
      ><p class="break-words leading-relaxed">
        {errors.hasOwnProperty("password") ? errors["password"] : ""}
      </p></Form.FieldErrors
    >
  </Form.Field>

  <Form.Button class="mt-2 w-fit" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
    {#if isSubmitting}
      შესვლა...
    {:else}
      შესვლა
    {/if}</Form.Button
  >
</form>
