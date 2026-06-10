<script lang="ts" setup>
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
/* Store */
const faqStore = useFaqStore();
/* Emits */
const emit = defineEmits(["closeModal", "createCategory"]);
/* Variables */
const dialog = ref(true);
const { handleSubmit, errors, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      categoryName: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") })
        .max(40, {
          message: t("rule.validation.value.max", { data: "40" }),
        }),
    })
  ),
  validateOnMount: false,
});
const { value: categoryName } = useField<string>("categoryName");
/* Methods */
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
  const formData = ref({
    name: values.categoryName,
  });
  const response = await faqStore.createCategory(formData.value);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    emit("closeModal");
    emit("createCategory");
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
});
</script>

<template>
  <Dialog
    :visible="dialog"
    modal
    style="width: 388px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title" style="font-size: 20px">
        {{ t("form.faq.createCategory") }}
      </p>
    </template>
    <template #default>
      <span class="general-input form dialog pt-2">
        <label for="shipping">{{ t("form.products.name.label") }}</label>
        <InputText
          v-model="categoryName"
          type="text"
          :placeholder="t('form.products.name.placeholder')"
        />
        <GeneralInputError :error="errors['categoryName']" />
      </span>
    </template>
    <template #footer>
      <div class="flex gap-5">
        <Button
          class="app-general-button app-btn-cancel"
          type="button"
          :label="$t('button.cancel')"
          @click="emit('closeModal')"
        />
        <Button
          type="submit"
          class="app-general-button app-btn-primary px-5"
          :label="$t('button.save')"
          @click="onSubmit"
        />
      </div>
    </template>
  </Dialog>
</template>

<style lang="scss" scoped></style>
