<script lang="ts" setup>
const { t } = useI18n();
/* Emits */
const emit = defineEmits(["closeModal", "onSubmit"]);
/* Props */
const props = defineProps({
  title: {
    type: String,
    default: "",
    required: true,
  },
  description: {
    type: String,
    default: "",
    required: false,
  },
  secondSection: {
    type: Boolean,
    default: false,
    required: false,
  },
  secondtext: {
    type: String,
    default: "",
    required: false,
  },
  buttonText: {
    type: String,
    default: 't("button.next")',
    required: false,
  },
  cancelButton: {
    type: Boolean,
    default: true,
    required: false,
  },
  width: {
    type: String,
    default: "550px",
    required: false,
  },
});
/* Variables */
const dialog = ref(true);
const checkboxValue = ref(true);
const onSubmit = () => {
  if (props.secondSection === true) {
    emit("onSubmit", checkboxValue.value);
    return;
  }
  emit("onSubmit");
};
/* Methods */
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  }
);
</script>

<template>
  <Dialog
    :visible="dialog"
    modal
    :style="{ width: width }"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">{{ title }}</p>
    </template>
    <template #default>
      <slot v-if="!description" name="default" />
      <p v-else>{{ description }}</p>
      <div v-if="secondSection" class="flex gap-3 align-items-center">
        <Checkbox v-model="checkboxValue" binary />
        <p>
          {{ secondtext }}
        </p>
      </div>
    </template>
    <template #footer>
      <span class="flex gap-4">
        <Button
          v-if="cancelButton"
          class="app-general-button app-btn-cancel"
          :label="t('button.cancel')"
          @click="emit('closeModal')"
        />
        <Button
          type="submit"
          class="app-general-button app-btn-primary px-5"
          :label="buttonText"
          @click="onSubmit"
        />
      </span>
    </template>
  </Dialog>
</template>
