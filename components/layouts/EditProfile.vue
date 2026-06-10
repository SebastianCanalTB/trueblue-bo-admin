<script lang="ts" setup>
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
/* Store */
const store = useOnboardingStore();
const { getProfileData: profileData } = storeToRefs(store);
/* Emits */
const emit = defineEmits(["closeModal"]);
/* Variables */
const dialog = ref(true);
const { handleSubmit, errors, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      name: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      phone: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(10, { message: `${t("rule.validation.minPhone")}` }),
      role: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(10, { message: `${t("rule.validation.minPhone")}` }),
      email: z
        .string({ message: `${t("rule.validation.requireEmail")}` })
        .email({ message: `${t("rule.validation.email")}` })
        .min(1, { message: `${t("rule.validation.requireEmail")}` }),
    })
  ),
});
const { value: name } = useField<string>("name");
const { value: phone } = useField<string>("phone");
const { value: role } = useField<string>("role");
const { value: email } = useField<string>("email");

/* Methods */

const setInformation = () => {
  resetForm({
    values: {
      name: useSearchItemJson("fullName", profileData.value),
      phone: useSearchItemJson("phone", profileData.value),
      role: useSearchItemJson("role.name", profileData.value),
      email: useSearchItemJson("email", profileData.value),
    },
  });
};

watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  }
);

const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  const sendData = ref({
    fullName: values.name,
    phone: values.phone,
  });
  const response = await store.updateProfile(sendData.value);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    await store.getProfile();
    emit("closeModal");
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
});

onMounted(() => {
  nextTick(async () => {
    setInformation();
  });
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
      <p class="title">{{ t("profile.menu.editProfile") }}</p>
    </template>
    <template #default>
      <div class="flex flex-column gap-3 my-2">
        <span class="general-input profile">
          <label for="name">{{ t("form.profile.edit.fullname") }}</label>
          <InputText
            v-model="name"
            type="text"
            :placeholder="t('form.profile.edit.fullname')"
          />
          <GeneralInputError :error="errors['name']" />
        </span>
        <span class="general-input form-group-profile">
          <label for="phone">{{ t("form.profile.edit.phone") }}</label>
          <div class="flex gap-3">
            <InputGroup>
              <InputGroupAddon>
                <Select
                  v-model="localeCode"
                  option-value="value"
                  option-label="key"
                  :placeholder="'+57'"
                  :disabled="true"
                >
                  <template #option="slotProps">
                    <div class="general">
                      {{ slotProps.option.key }}
                    </div>
                  </template>
                </Select>
              </InputGroupAddon>
              <InputMask
                v-model="phone"
                :placeholder="t('form.client.phone')"
                slotChar=""
                mask="3999999999"
                :auto-clear="false"
                type="tel"
              />
            </InputGroup>
          </div>
          <GeneralInputError :error="errors['phone']" />
        </span>
        <!--         <span class="general-dropdown form disabled">
          <label for="role">{{ t("form.profile.edit.role") }}</label>
          <Select
            v-model="role"
            optionValue="value"
            optionLabel="name"
            :placeholder="t('form.pets.placeholder.select')"
            :disabled="true"
          >
            <template #dropdownicon>
              <img
                class="icon-arrow"
                src="/icons/form/ic_arrow.svg"
                alt="ic_arrow"
              />
            </template>
            <template #option="slotProps">
              <div class="general">
                {{ slotProps.option.name }}
              </div>
            </template>
          </Select>
          <GeneralInputError :error="errors['role']" />
        </span> -->
        <span class="general-input profile disabled">
          <label for="name">{{ t("form.profile.edit.role") }}</label>
          <InputText
            v-model="role"
            type="text"
            :placeholder="t('form.pets.placeholder.select')"
            :disabled="true"
          />
          <GeneralInputError :error="errors['name']" />
        </span>
        <span class="general-input profile disabled">
          <label for="email">{{ t("form.profile.edit.email") }}</label>
          <InputText
            v-model="email"
            type="text"
            :placeholder="t('form.profile.edit.email')"
            :disabled="true"
          />
          <GeneralInputError :error="errors['email']" />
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

<style lang="scss" scoped></style>
