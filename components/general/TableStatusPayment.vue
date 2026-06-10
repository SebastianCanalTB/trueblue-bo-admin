<script setup lang="ts">
import { PaymentStatus } from "~/interfaces/Enums.interface";
const emit = defineEmits(["reload"]);
const { t } = useI18n();
const props = defineProps({
  id: {
    type: [String, Number],
    required: true,
  },
  status: {
    type: String,
    required: true,
  },
  service: {
    type: String,
    required: true,
  },
});
/* List */
const statusList = Object.entries(PaymentStatus).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));

const statusSelected = ref(props.status);
const changeStatus = async () => {
  useLoading(true);

  const result = await useApiServices({
    url: "order/change-payment-status/" + props.id,
    method: "PATCH",
    typeHeader: "auth",
    data: { status: props.status === "paid" ? "to_refund" : "refunded" },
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

  emit("reload");
  useLoading(false);
};

onMounted(() => {
  nextTick(async () => {});
});
</script>
<template>
  <div class="detail-status-page">
    <span
      class="general-dropdown detail-status-payment table"
      :class="statusSelected"
    >
      <Select
        v-model="statusSelected"
        :placeholder="t('table.filters.status')"
        option-value="value"
        option-label="key"
        :class="status"
        @change="changeStatus"
        :options="[...statusList]"
        :pt="{}"
      >
        <template #dropdownicon>
          <i
            class="pi pi-chevron-down icon-dropdown"
            :class="statusSelected"
          ></i>
        </template>
        <template #option="slotProps">
          <span
            :class="[
              status === slotProps.option.value
                ? 'not-option hidden'
                : 'selected-option',
            ]"
          >
            {{ slotProps.option.key }}
          </span>
        </template>
      </Select>
    </span>
  </div>
</template>
