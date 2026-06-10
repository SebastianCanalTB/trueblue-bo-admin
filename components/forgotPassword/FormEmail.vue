<script setup>
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

const emit = defineEmits(["change"]);
const localePath = useLocalePath();
const { t } = useI18n();

const { handleSubmit, errors, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      user: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .email({ message: `${t("rule.validation.email")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
    })
  ),
});

// define variable
const { value: user } = useField("user");

// methods
const onSubmit = handleSubmit(async (values) => {
  useLoading(true);
  const result = await useOnboardingStore().passwordRecovery(values);

  if (result.status && result.code === 100) {
    useShowAlert({
      type: "success",
      message: result.message,
    });
    emit("change", { data: values, change: "validateCode" });
  } else {
    useShowAlert({
      type: "error",
      message: result.message,
    });
  }
  useLoading(false);
});
</script>
<template>
  <form @submit.prevent="onSubmit">
    <h1 class="h3-primary">
      {{ t("title.forgotPassword") }}
    </h1>
    <p class="body-m mt-2">{{ t("text.forgotPassword") }}</p>
    <div class="mt-5 flex flex-column gap-3">
      <span class="general-input form">
        <label for="user">{{ t("form.email.label") }}</label>
        <InputText
          v-model="user"
          type="email"
          :placeholder="t('form.email.placeholder', { at: '@' })"
        />
        <GeneralInputError :error="errors['user']" />
      </span>
      <div class="flex align-items-center justify-content-end w-full">
        <Button
          type="submit"
          class="app-general-button w-full app-btn-primary mt-2"
          style="max-width: 114px"
          :label="t('button.sendCode')"
        />
      </div>
    </div>
  </form>
</template>
