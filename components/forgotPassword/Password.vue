<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
/** emits */
const emit = defineEmits(["return"]);
const router = useRouter();
const { t } = useI18n();
const props = defineProps(["user"]);
const localePath = useLocalePath();

const { handleSubmit, errorBag, values, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      password: z
        .string()
        .nonempty("require")
        .min(8, { message: "min" })
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d*]+$/, {
          message: "validation",
        }),
      confirmPassword: z.string().refine((value) => value === values.password, {
        message: "mask",
      }),
    })
  ),
});

// variables
const iconPassword = ref(false);
const iconPasswordConfirm = ref(false);
const { value: password } = useField<string>("password");
const { value: confirmPassword } = useField<string>("confirmPassword");

// method

const validatePassword = computed(() => {
  let icon = "/icons/validation/icon_password_validation.svg";
  let styleValidation = "";

  if (password.value) {
    if (
      validateErrors("password", "min") &&
      validateErrors("password", "validation")
    ) {
      icon = "/icons/validation/icon_password_validation_success.svg";
      styleValidation = "success";
    } else {
      icon = "/icons/validation/icon_password_validation_error.svg";
      styleValidation = "error";
    }
  }
  return {
    icon,
    styleValidation,
  };
});

const validateConfirmPassword = computed(() => {
  let icon = "/icons/validation/icon_password_validation.svg";
  let styleValidation = "";

  if (password.value) {
    if (validateErrors("confirmPassword", "mask")) {
      icon = "/icons/validation/icon_password_validation_success.svg";
      styleValidation = "success";
    } else {
      icon = "/icons/validation/icon_password_validation_error.svg";
      styleValidation = "error";
    }
  }
  return {
    icon,
    styleValidation,
  };
});

const validateErrors = (input: string, text: string) => {
  let validate = false;

  if (values[input] && errorBag.value[input]) {
    const error = errorBag.value[input];
    if (!error?.includes(text)) {
      validate = true;
    }
  }

  if (values[input] && !errorBag.value[input]) {
    validate = true;
  }

  return validate;
};

const onSubmit = handleSubmit(async (values) => {
  const formData = { ...values };
  const encripPass = useEncrypt(formData.password);
  formData.password = encripPass.password;
  formData.iv = encripPass.iv;

  const result = await useOnboardingStore().updatePassword({
    ...formData,
    pushToken: "",
    version: "1.0.0",
  });

  if (result.status && result.code === 100) {
    useShowAlert({
      type: "success",
      message: result.message,
    });
  } else {
    useShowAlert({
      type: "error",
      message: result.message,
    });
  }

  router.push(localePath({ path: "/" }));
});
</script>
<template>
  <form @submit.prevent="onSubmit">
    <h1 class="h3-primary">
      {{ t("title.changePassword") }}
    </h1>
    <div class="flex flex-column gap-4 mt-6">
      <span class="general-input form">
        <label for="password">
          {{ t("form.passwordNew.label") }}
        </label>
        <IconField icon-position="right">
          <InputText
            v-model="password"
            placeholder="••••••"
            :type="iconPassword ? 'text' : 'password'"
            aria-describedby="text-error"
          />
          <InputIcon
            class="cursor-pointer"
            @click="iconPassword = !iconPassword"
          >
            <img
              :src="`/icons/login/${!iconPassword ? 'ic_eyePassword' : 'ic_eyePassword_fill'}.svg`"
              alt="show"
            />
          </InputIcon>
        </IconField>
        <div class="flex flex-column mt-3">
          <small
            class="flex align-items-center gap-2 color-gray text-xs heading-pro-treble-book password-validation"
            :class="validatePassword.styleValidation"
          >
            <img :src="validatePassword.icon" alt="" />
            {{ t("rule.validation.password.valid") }}
          </small>
        </div>
      </span>
      <span class="general-input form">
        <label for="password">
          {{ t("form.confirmPassword.label") }}
        </label>

        <IconField icon-position="right">
          <InputText
            v-model="confirmPassword"
            placeholder="••••••"
            :type="iconPasswordConfirm ? 'text' : 'password'"
            aria-describedby="text-error"
          />
          <InputIcon
            class="cursor-pointer"
            @click="iconPasswordConfirm = !iconPasswordConfirm"
          >
            <img
              :src="`/icons/login/${!iconPasswordConfirm ? 'ic_eyePassword' : 'ic_eyePassword_fill'}.svg`"
              alt="show"
            />
          </InputIcon>
        </IconField>
        <div class="flex flex-column mt-3">
          <small
            class="flex align-items-center heading-pro-treble-book gap-2 color-gray text-xs password-validation"
            :class="validateConfirmPassword.styleValidation"
          >
            <img :src="validateConfirmPassword.icon" alt="" />
            {{ t("rule.validation.password.confirm") }}
          </small>
        </div>
      </span>
    </div>
    <div class="flex justify-content-end w-full mt-5">
      <Button
        :type="meta.valid ? 'submit' : 'button'"
        class="app-general-button w-full"
        :class="{
          'app-btn-disabled': !meta.valid,
          ' app-btn-primary': meta.valid,
        }"
        style="max-width: 130px"
        :label="t('button.save')"
      />
    </div>
  </form>
</template>
<style scoped lang="scss">
.password-validation {
  &.success {
    color: $confirmation-messages !important;
  }
  &.error {
    color: $error-messages !important;
  }
}
</style>
