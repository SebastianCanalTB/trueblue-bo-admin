<script lang="ts" setup>
import type { PropType } from "vue";
import type {
  StatusPlans,
  Status,
  OrderStatus,
  PaymentStatus,
} from "~/interfaces/Enums.interface";
/* emits */
const emit = defineEmits(["changeStatus"]);
/* Props */
const props = defineProps({
  currentStatus: {
    type: String,
    required: true,
  },
  options: {
    type: Object as PropType<
      {
        key: string;
        value: StatusPlans | Status | OrderStatus | PaymentStatus;
      }[]
    >,
    required: true,
  },
});
/* Variables */
const { t } = useI18n();
const status = ref(props.currentStatus);
/* Methods */

const changeStatus = () => {
  //  Emitir solo un evento con formato consistente
  // const payload = ["canceled", "paused"].includes(status.value)
  //   ? { status: status.value }
  //   : status.value;

  emit("changeStatus", status.value);
};
watch(
  () => props.currentStatus,
  (newVal) => {
    status.value = newVal;
  }
);
onMounted(() => {
  nextTick(async () => {
    status.value = props.currentStatus;
  });
});
</script>
<template>
  <div class="detail-status">
    <div
      v-if="
        currentStatus === 'delivered' ||
        currentStatus === 'cancelled' ||
        currentStatus === 'refunded' ||
        currentStatus === 'orderCancelled' ||
        currentStatus === 'returned' ||
        currentStatus === 'deleted'
      "
      class="tag"
      :class="currentStatus"
    >
      {{ t(`table.enums.status.${currentStatus}`) }}
    </div>

    <span v-else class="general-dropdown detail-status">
      <Select
        v-model="status"
        :placeholder="t('table.filters.status')"
        option-value="value"
        option-label="key"
        :class="currentStatus"
        @change="changeStatus"
        :options="[...options]"
      >
        <template #dropdownicon>
          <i class="pi pi-chevron-down" style="font-size: 12px"></i>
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

<style lang="scss" scoped>
.detail-status {
  .tag {
    width: fit-content;
    height: 25px;
    padding: 4px 8px 3px 8px;
    font-size: $font-size-13;
    font-family: "heading-pro-treble-book";
    color: $color-white;
    border-radius: 4px;
    display: flex;
    justify-content: center;
    align-items: center;
    &.refunded,
    &.cancelled,
    &.deleted,
    &.inactive,
    &.returned {
      background-color: $error-messages;
    }
    &.orderCancelled {
      background-color: $color-575e6b;
    }
    &.delivered {
      background-color: $confirmation-messages;
    }
    &.pending_payment {
      background-color: $color-fc8a34;
    }
  }
}
</style>
