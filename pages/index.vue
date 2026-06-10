<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

const store = useOnboardingStore();
const { t } = useI18n();
const localePath = useLocalePath();
const router = useRouter();

definePageMeta({ layout: "login" });

const { handleSubmit, errors, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      email: z
        .string({ message: `${t("rule.validation.requireEmail")}` })
        .email({ message: `${t("rule.validation.email")}` })
        .min(1, { message: `${t("rule.validation.requireEmail")}` }),
      password: z
        .string({ message: `${t("rule.validation.requirePassword")}` })
        .min(1, { message: `${t("rule.validation.requirePassword")}` }),
    })
  ),
});

// define variable
const { value: email } = useField<string>("email");
const { value: password } = useField<string>("password");
const iconPassword = ref(false);

// methods

const validatePassword = computed(() => {
  let icon = "/icons/login/ic_eyePassword.svg";
  if (iconPassword.value) {
    icon = "/icons/login/ic_eyePassword_fill.svg";
  }
  return {
    icon,
  };
});

const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  const formData = { ...values };
  formData.password = useEncrypt(formData.password);
  formData.iv = formData.password.iv;
  formData.password = formData.password.password;
  formData.platform = "backoffice";
  formData.version = "1.0.0";
  formData.pushToken = "";
  formData.type = "lc";

  const result = await store.login(formData);

  if (result.status && result.code === 100) {
  } else {
    useShowAlert({
      type: "error",
      message: result.message,
    });
  }
  router.push(localePath({ path: "/plans" }));
  useLoading(false);
});
</script>
<template>
  <Card
    class="card-login"
    style="max-width: 592px; margin-right: 30%"
    :pt="{
      footer: {
        class: 'flex justify-content-end mt-5',
      },
    }"
  >
    <template #title>
      <h5 class="h3-primary">
        {{ t("title.welcome") }}
      </h5>
    </template>
    <template #content>
      <Form @submit.prevent="onSubmit" class="w-full">
        <div class="flex flex-column">
          <span class="general-input form mt-3">
            <label for="email">{{ t("form.email.label") }}</label>
            <InputText
              v-model="email"
              :class="{
                error: errors['email'],
              }"
              type="email"
              placeholder="ej.: correo@ejemplo.com"
            />
            <GeneralInputError :error="errors['email']" />
          </span>
          <span class="general-input form mt-4">
            <label for="password">{{ t("form.password.label") }}</label>
            <IconField>
              <InputText
                v-model="password"
                :class="{ error: errors['password'] }"
                :type="iconPassword ? 'text' : 'password'"
                placeholder="••••••"
              />
              <InputIcon
                class="cursor-pointer"
                @click="iconPassword = !iconPassword"
              >
                <img :src="validatePassword.icon" alt="icon password" />
              </InputIcon>
            </IconField>
            <GeneralInputError :error="errors['password']" />
          </span>
          <div class="flex justify-content-end w-full mt-3">
            <nuxt-link
              class="forgot-password-link"
              :to="localePath({ name: 'forgot-password' })"
            >
              {{ t("button.forgotPassword") }}</nuxt-link
            >
          </div>
        </div>
        <div class="flex justify-content-end mt-6">
          <Button
            type="submit"
            class="app-general-button w-full"
            :class="meta.valid ? 'app-btn-primary' : 'app-btn-disabled'"
            :disabled="!meta.valid"
            style="max-width: 205px; height: 46px"
            :label="t('button.login')"
            @click="onSubmit"
          />
        </div>
      </Form>
    </template>
  </Card>
  <div class="card-image"></div>
</template>
