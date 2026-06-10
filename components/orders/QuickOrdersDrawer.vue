<script lang="ts" setup>
import { useQuickStore } from "~/stores/Quick.store";
import type { Orders } from "~/interfaces/Orders.interface";

const { t } = useI18n();
const quickStore = useQuickStore();
const { getAllQuickOrders: quickOrders } = storeToRefs(quickStore);

/* Emits */
const emit = defineEmits(["close", "success"]);

/* Props */
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
});

/* Variables */
const drawerVisible = ref(props.visible);
const selectedOrders = ref<Orders[]>([]);
const loading = ref(false);
const sending = ref(false);
const visibleCount = ref(30);
const totalItems = ref(0);

const displayedOrders = computed(() => {
  return quickOrders.value.slice(0, visibleCount.value);
});

/* Methods */
const fetchOrders = async () => {
  loading.value = true;

  const response = await quickStore.getQuickOrders();
  if (response.data) {
    totalItems.value = response.data.rows;
  }
  loading.value = false;
};

const sendOrders = async () => {
  if (selectedOrders.value.length === 0) {
    useShowAlert({
      type: "error",
      message: t("table.empty.orders"),
    });
    return;
  }

  drawerVisible.value = false;
  sending.value = true;
  useShowAlert({
    type: "success",
    message: "Ordenes enviadas, esperando respuesta...",
  });
  const orderId = selectedOrders.value.map((order) => order.id);
  const response = await quickStore.sendOrderToQuick({ orderId });

  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    selectedOrders.value = [];
    emit("success");
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  sending.value = false;
};

const onScroll = (event: Event) => {
  const target = event.target as HTMLElement;
  const closeToBottom =
    target.scrollHeight - target.scrollTop - target.clientHeight < 100;
  if (closeToBottom && visibleCount.value < quickOrders.value.length) {
    visibleCount.value += 30;
  }
};

/* Watchers */
watch(
  () => props.visible,
  (newVal) => {
    drawerVisible.value = newVal;
    if (newVal) {
      visibleCount.value = 30;
      selectedOrders.value = [] as Orders[];
      fetchOrders();
    }
  },
);

watch(
  () => drawerVisible.value,
  (newVal) => {
    if (!newVal) {
      emit("close");
    }
  },
);

const isAllSelected = computed({
  get: () =>
    quickOrders.value.length > 0 &&
    selectedOrders.value.length === quickOrders.value.length,
  set: (value) => {
    if (value) {
      selectedOrders.value = [...quickOrders.value];
    } else {
      selectedOrders.value = [];
    }
  },
});
</script>

<template>
  <Drawer
    v-model:visible="drawerVisible"
    position="right"
    header="Órdenes Quick"
    class="general-drawer quick-orders-drawer"
    :style="{ width: '500px' }"
  >
    <template #header>
      <div class="flex flex-column gap-1">
        <span class="title-m">{{
          t("table.orders.quickTitle") || "Órdenes para Quick"
        }}</span>
        <span class="body-s-gray">{{
          t("table.orders.quickSubtitle") ||
          "Selecciona las órdenes que deseas enviar"
        }}</span>
      </div>
    </template>

    <template #default>
      <div
        v-if="loading"
        class="flex justify-content-center align-items-center h-full"
      >
        <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
      </div>

      <div
        v-else-if="quickOrders.length === 0"
        class="flex flex-column align-items-center justify-content-center h-full gap-3"
      >
        <i class="pi pi-inbox text-4xl text-gray-400"></i>
        <p class="body-m-gray text-center">
          {{ t("table.orders.emptyQuick") }}
        </p>
      </div>

      <div v-else class="flex flex-column gap-3">
        <div class="flex align-items-center gap-3 px-1">
          <Checkbox
            v-model="isAllSelected"
            :binary="true"
            :disabled="sending"
          />
          <span class="body-m-highlighted">
            {{ t("table.orders.selectAll") }}
            <span class="body-s-gray font-normal text-xs ml-1"
              >({{ selectedOrders.length }}/{{ quickOrders.length }})</span
            >
          </span>
        </div>

        <div
          class="flex flex-column gap-3 overflow-y-auto"
          style="max-height: calc(100vh - 220px)"
          @scroll="onScroll"
        >
          <div
            v-for="order in displayedOrders"
            :key="order.id"
            class="order-item p-3 border-round-xl border-1 border-gray-200"
          >
            <div class="flex align-items-start gap-3">
              <Checkbox
                v-model="selectedOrders"
                :value="order"
                :disabled="sending"
              />
              <div class="flex flex-column gap-1 flex-1">
                <div class="flex justify-content-between align-items-center">
                  <span class="body-m-highlighted">#{{ order.id }}</span>
                  <Tag
                    :value="t(`table.enums.status.${order.statusOrder}`)"
                    severity="info"
                    class="text-xs"
                  />
                </div>
                <span class="body-m">{{ order.name }}</span>
                <div class="flex align-items-center gap-2 mt-1">
                  <i class="pi pi-calendar text-xs text-gray-500"></i>
                  <span class="body-s-gray">{{
                    useFormatDate(order.delivery, "date-table")
                  }}</span>
                </div>
                <div class="flex align-items-center gap-2">
                  <i class="pi pi-map-marker text-xs text-gray-500"></i>
                  <span class="body-s-gray"
                    >{{ order.address }}, {{ order.city?.name }}</span
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex gap-3 w-full">
        <Button
          :label="t('button.cancel')"
          class="app-general-button app-btn-secondary flex-1"
          @click="drawerVisible = false"
        />
        <Button
          :label="t('button.confirmSend')"
          class="app-general-button app-btn-primary flex-1"
          :disabled="selectedOrders.length === 0 || sending"
          :loading="sending"
          @click="sendOrders"
        />
      </div>
    </template>
  </Drawer>
</template>

<style scoped lang="scss">
.order-item {
  transition: all 0.2s ease;
  background: white;

  &:hover {
    border-color: $primary-1 !important;
    background: #f9fafb;
  }
}

:deep(.p-drawer-content) {
  padding: 1rem;
}
</style>
