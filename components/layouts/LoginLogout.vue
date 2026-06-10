<script lang="ts" setup>
const { t } = useI18n();
/* Emits */
const emit = defineEmits(["closeModal", "logout"]);
/* Variables */
const dialog = ref(true);
/* Methods */
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  }
);
const logoutUser = async () => {
  await logout(true);
};
</script>

<template>
  <Dialog
    :visible="dialog"
    modal
    style="width: 410px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">{{ t("profile.menu.logOut") }}</p>
    </template>
    <template #default>
      <p class="body-m">{{ t("text.logout") }}</p>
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
          :label="t('button.logout')"
          autofocus
          @click="logoutUser"
        />
      </span>
    </template>
  </Dialog>
</template>
