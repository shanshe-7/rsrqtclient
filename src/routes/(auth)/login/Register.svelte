<script lang="js">
  import { authStore } from "#lib/auth/index.js";
  import { goto } from "$app/navigation";

  import { publicApi } from "#lib/api/index.js";
  import * as Form from "#lib/components/ui/form/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { superForm } from "sveltekit-superforms";

  import { z } from "zod";
  import { addToast } from "#lib/components/toast/Toast.svelte";
  import { PUBLIC_BASE_URL } from "$app/env/public";

  const formSchema = z.object({
    name: z.string().min(2, "სახელი უნდა შედგებოდეს მინიმუმ 2 სიმბოლოსგან"),
    email: z.string().email("არასწორი მეილ მისამართი"),
    password: z
      .string()
      .min(6, "პასვორდი უნდა შედგებოდეს მინიმუმ 6 სიმბოლოსგან"),
  });

  export let data = {};
  export let onRegistered = () => {};

  const form = superForm(data);

  export let errors = {};
  let isSubmitting = false;
  let confirmPassword = "";
  let passwordMismatch = false;

  const { form: formData, errors: formErrors } = form;

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) return;
    passwordMismatch = $formData.password !== confirmPassword;

    const validationResult = formSchema.safeParse($formData);

    if (!validationResult.success) {
      errors = z.flattenError(validationResult.error).fieldErrors;
    } else if (!passwordMismatch) {
      try {
        errors = {};
        isSubmitting = true;
        const data = await publicApi.post(
          PUBLIC_BASE_URL + "/public/register",
          validationResult.data
        );
        if (data.approval_required) {
          addToast("რეგისტრაცია დასრულდა. საიტზე წვდომისთვის დაელოდეთ ადმინისტრატორის თანხმობას.");
          onRegistered();
          return;
        }
        localStorage.setItem("token", data.token);
        authStore.login({ user: data.user, token: data.token });
        addToast("რეგისტრაცია წარმატებით დასრულდა.");
        await goto("/");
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
  <Form.Field {form} name="name">
    <Form.Control>
      {#snippet children({ props: attrs })}
        <Form.Label>სახელი</Form.Label>
        <Input required {...attrs} bind:value={$formData.name} />
      {/snippet}
    </Form.Control>
    <Form.FieldErrors
      ><p class="break-words leading-relaxed">
        {errors.hasOwnProperty("name") ? errors["name"] : ""}
      </p></Form.FieldErrors
    >
  </Form.Field>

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
          autocomplete="new-password"
          on:input={() => (passwordMismatch = false)}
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

  <div class="grid gap-2">
    <label for="confirm-password" class="text-sm font-medium">პაროლის დადასტურება</label>
    <Input
      id="confirm-password"
      type="password"
      autocomplete="new-password"
      required
      bind:value={confirmPassword}
      aria-invalid={passwordMismatch}
      aria-describedby={passwordMismatch ? "confirm-password-error" : undefined}
      on:input={() => (passwordMismatch = false)}
    />
    {#if passwordMismatch}
      <p id="confirm-password-error" class="text-sm text-destructive" role="alert">პაროლები ერთმანეთს არ ემთხვევა.</p>
    {/if}
  </div>

  <Form.Button class="mt-2 w-fit" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
    {#if isSubmitting}
      რეგისტრაცია...
    {:else}
      რეგისტრაცია
    {/if}</Form.Button
  >
</form>
