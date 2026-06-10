<script lang="ts" setup>
const { t } = useI18n();
/* Emits */
const emit = defineEmits(["closeModal", "changeStatus"]);
const plansStore = usePlans();
const { getAllReasonsToInactive: reasons } = storeToRefs(plansStore);
const reason = ref("");
const rejectionReasonId = ref(0);
/* props */
const props = defineProps({
  generalInformation: {
    type: Object,
    required: true,
  },
});
/* Variables */
const dialog = ref(true);
/* Methods */
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  },
);
onMounted(() => {
  nextTick(async () => await plansStore.getReasonsToInactive());
});
</script>

<template>
  <Dialog
    :visible="dialog"
    modal
    style="width: 412px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">
        {{ generalInformation?.title }}
      </p>
    </template>
    <template #default>
      <p class="body-m mb-3">{{ generalInformation?.description }}</p>
      <span class="general-dropdown form dialog mb-3">
        <label for="city">{{ t("plan.inactive.select.label") }}</label>
        <Select
          v-model="rejectionReasonId"
          optionValue="id"
          :options="[...reasons]"
          filter
          optionLabel="name"
          :placeholder="t('plan.inactive.select.label')"
        >
          <template #dropdownicon>
            <img
              class="icon-arrow"
              src="/icons/form/ic_arrow.svg"
              alt="ic_arrow"
            />
          </template>
        </Select>
      </span>
      <span class="general-textarea modal">
        <label for="reason">{{ t("plan.inactive.reason.label") }}</label>
        <Textarea
          v-model="reason"
          rows="8"
          style="resize: none"
          :placeholder="t('plan.inactive.reason.placeholder')"
        />
      </span>
    </template>
    <template #footer>
      <span class="flex gap-4">
        <Button
          class="app-general-button app-btn-cancel"
          :label="'Cancelar'"
          @click="emit('closeModal')"
        />
        <Button
          class="app-general-button app-btn-primary px-5"
          :class="generalInformation?.type"
          :label="generalInformation?.button"
          @click="emit('changeStatus', { reason, rejectionReasonId })"
        />
      </span>
    </template>
  </Dialog>
</template>
