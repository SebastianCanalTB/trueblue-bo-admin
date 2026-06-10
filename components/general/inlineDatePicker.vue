<script lang="ts" setup>
const { t } = useI18n();

/* Emits */
const emit = defineEmits(["closeModal", "delivery-changed"]);

const props = defineProps({
  currentDate: {
    type: String,
    required: true,
    default: "",
  },
});
const orderStore = useOrderStore();
const planStore = usePlans();
const { getAllHolyDays: holyDates } = storeToRefs(planStore);
/* Variables */
const dialog = ref(true);
const date = ref();
const route = useRoute();
/* Methods */
const onSubmit = async () => {
  emit(
    "delivery-changed",
    useFormatDate(date.value.toISOString(), "date-send")
  );

  // const response = await orderStore.changeOrderDate(route.params.id, {
  //   nextDelivery: useFormatDate(date.value.toISOString(), "date-send"),
  // });
  // if (response.status && response.code === 100) {
  //   useShowAlert({
  //     type: "success",
  //     message: response.message,
  //   });
  //   emit("delivery-changed");
  // } else {
  //   useShowAlert({
  //     type: "error",
  //     message: response.message,
  //   });
  // }
};

const convertStringToDate = (dateString: string) => {
  if (!dateString || dateString.trim() === "") {
    return null;
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    console.warn("Formato de fecha inválido:", dateString);
    return null;
  }

  const dateObj = new Date(dateString);

  if (isNaN(dateObj.getTime())) {
    console.warn("Fecha inválida:", dateString);
    return null;
  }

  const nextDay = new Date(dateObj);
  nextDay.setDate(dateObj.getDate() + 1);

  return nextDay;
};

const setInitialDate = async () => {
  await planStore.getNonShippingDate();
  if (route.path.includes("plans")) {
    await planStore.getNonDeliveryDates();
  }
  const convertedDate = convertStringToDate(props.currentDate);

  if (convertedDate) {
    date.value = convertedDate;
  } else {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    date.value = tomorrow;
  }
};

/* Watchers */
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  }
);

watch(
  () => props.currentDate,
  (newDate: string) => {
    if (newDate) {
      const convertedDate = convertStringToDate(newDate);
      if (convertedDate) {
        date.value = convertedDate;
      }
    }
  },
  { immediate: true }
);
onMounted(() => {
  nextTick(async () => {
    setInitialDate();
  });
});
</script>

<template>
  <Dialog
    :visible="dialog"
    modal
    style="width: 390px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">{{ t("orders.detail.deliveryDate") }}</p>
    </template>
    <template #default>
      <span class="general-date">
        <DatePicker
          v-model="date"
          dateFormat="dd/mm/yy"
          inline
          class="w-full"
          :minDate="new Date()"
          :showButtonBar="true"
          :disabledDates="[
            new Date(),
            ...holyDates.map((t) => {
              const [year, month, day] = t.dates.split('-');
              return new Date(
                parseInt(year),
                parseInt(month) - 1,
                parseInt(day)
              );
            }),
          ]"
          :showIcon="false"
        />
      </span>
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
