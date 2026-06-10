<script lang="ts" setup>
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
/* Emits */
const emit = defineEmits(["closeModal"]);
/* Variables */
const dialog = ref(true);
const iconCurrentPassword = ref(false);
const iconPassword = ref(false);
const iconPasswordConfirm = ref(false);
const { handleSubmit, errorBag, errors, values, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      currentPassword: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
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
const { value: currentPassword } = useField<string>("currentPassword");
const { value: password } = useField<string>("password");
const { value: confirmPassword } = useField<string>("confirmPassword");
/* Methods */
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  }
);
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
  useLoading(true);
  const formData = { ...values };

  const encripPass = useEncrypt(formData.password);
  const encripOldPass = useEncrypt(formData.currentPassword);
  formData.oldPassword = encripOldPass.password;
  formData.oldIv = encripOldPass.iv;
  formData.newPassword = encripPass.password;
  formData.newIv = encripPass.iv;

  const result = await useOnboardingStore().updatePasswordProfile({
    ...formData,
    pushToken: "",
    version: "1",
  });

  if (result.status && result.code === 100) {
    useShowAlert({
      type: "success",
      message: result.message,
    });
    emit("closeModal");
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
  <Dialog
    :visible="dialog"
    modal
    style="width: 560px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">{{ t("profile.menu.changePassword") }}</p>
    </template>
    <template #default>
      <div class="flex flex-column gap-3 my-2">
        <span class="general-input profile">
          <label for="name">{{
            t("form.profile.changePassword.currentPassword")
          }}</label>
          <IconField icon-position="right">
            <InputText
              v-model="currentPassword"
              :placeholder="t('form.profile.changePassword.currentPassword')"
              :type="iconCurrentPassword ? 'text' : 'password'"
              aria-describedby="text-error"
            />
            <InputIcon
              class="cursor-pointer"
              @click="iconCurrentPassword = !iconCurrentPassword"
            >
              <img
                :src="`/icons/login/${!iconCurrentPassword ? 'ic_eyePassword' : 'ic_eyePassword_fill'}.svg`"
                alt="show"
              />
            </InputIcon>
          </IconField>
          <GeneralInputError :error="errors['currentPassword']" />
        </span>
        <span class="general-input profile">
          <label for="name">{{
            t("form.profile.changePassword.newPassword")
          }}</label>
          <IconField icon-position="right">
            <InputText
              v-model="password"
              :placeholder="t('form.profile.changePassword.newPassword')"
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

          <div class="flex flex-column mt-1">
            <small
              class="flex align-items-center gap-2 color-gray text-xs heading-pro-treble-book password-validation"
              :class="validatePassword.styleValidation"
            >
              <img :src="validatePassword.icon" alt="" />
              {{ t("rule.validation.password.valid") }}
            </small>
          </div>
        </span>
        <span class="general-input profile">
          <label for="name">{{
            t("form.profile.changePassword.newPassword")
          }}</label>
          <IconField icon-position="right">
            <InputText
              v-model="confirmPassword"
              :placeholder="t('form.profile.changePassword.newPassword')"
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

          <div class="flex flex-column mt-1">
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
    </template>
    <template #footer>
      <span class="flex gap-4">
        <Button
          class="app-general-button app-btn-cancel"
          :label="t('button.cancel')"
          @click="emit('closeModal')"
        />
        <Button
          type="submit"
          class="app-general-button app-btn-primary px-5"
          :label="t('button.update')"
          @click="onSubmit"
        />
      </span>
    </template>
  </Dialog>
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
