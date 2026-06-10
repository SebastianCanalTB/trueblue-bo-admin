<script lang="ts" setup>
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

/* Emits */
const emit = defineEmits(["closeModal", "onSubmit"]);

/* Props */
const props = defineProps<{
  orderId: number;
}>();

/* Stores */
const orderStore = useOrderStore();
const productsStore = useProductsStore();
const { getAllProducts: products, filter } = storeToRefs(productsStore);

/* Variables */
const dialog = ref(true);
const { t } = useI18n();

const subOrderTypes = [
  { key: t("orders.subOrder.typeChange"), value: "change" },
  { key: t("orders.subOrder.typeRefund"), value: "refund" },
];

const originItems = ref<any[]>([]);

const destinationItems = ref<any[]>([]);

const totalOriginItems = computed(() =>
  originItems.value.reduce((acc, item) => acc + item.amount, 0),
);

const totalReturnAmount = computed(() =>
  originItems.value.reduce((acc, item) => acc + item.returnAmount, 0),
);

const totalOriginChangeAmount = computed(() =>
  originItems.value.reduce((acc, item) => acc + item.changeAmount, 0),
);

const totalDestinationChangeAmount = computed(() =>
  destinationItems.value.reduce((acc, item) => acc + item.changeAmount, 0),
);

const originChangeItems = computed(() =>
  originItems.value.filter((i) => i.changeAmount > 0),
);

const destinationChangeItems = computed(() =>
  destinationItems.value.filter((i) => i.changeAmount > 0),
);

/* Validation Schema */
const { handleSubmit, errors, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      subOrderType: z.string({
        message: t("rule.validation.requireForm"),
      }),
      reason: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
    }),
  ),
});

const { value: subOrderType } = useField<string>("subOrderType");
const { value: reason } = useField<string>("reason");

/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  if (values.subOrderType === "refund") {
    if (totalReturnAmount.value === 0) {
      useShowAlert({
        type: "error",
        message: t("orders.subOrder.errors.selectItemsReturn"),
      });
      return;
    }
    if (totalReturnAmount.value > totalOriginItems.value) {
      useShowAlert({
        type: "error",
        message: t("orders.subOrder.errors.exceedsOriginReturn"),
      });
      return;
    }
  } else if (values.subOrderType === "change") {
    if (totalOriginChangeAmount.value === 0) {
      useShowAlert({
        type: "error",
        message: t("orders.subOrder.errors.selectItemsChange"),
      });
      return;
    }
    if (totalDestinationChangeAmount.value > totalOriginItems.value) {
      useShowAlert({
        type: "error",
        message: t("orders.subOrder.errors.exceedsOriginChange"),
      });
      return;
    }
    if (totalOriginChangeAmount.value !== totalDestinationChangeAmount.value) {
      useShowAlert({
        type: "error",
        message: t("orders.subOrder.errors.mismatchChange"),
      });
      return;
    }
  }

  emit("onSubmit", {
    ...values,
    originItems: originItems.value,
    destinationItems: destinationItems.value,
  });
});

const changeSummaryText = computed(() => {
  const origin = originChangeItems.value.map(
    (item: any) =>
      `<strong class="primary-strong">${item.changeAmount} (${item.name})</strong>`,
  );
  const destination = destinationChangeItems.value.map(
    (item: any) =>
      `<strong class="primary-strong">${item.changeAmount} (${item.name})</strong>`,
  );

  const formatList = (list: string[]) =>
    list.length > 1
      ? list.slice(0, -1).join(", ") + " y " + list[list.length - 1]
      : list[0] || "";

  return t("orders.subOrder.changeSummaryText", {
    origin: formatList(origin),
    destination: formatList(destination),
  });
});

const handleCloseModal = () => {
  resetForm();
  emit("closeModal");
};

/* Watchers */
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      handleCloseModal();
    }
  },
);

watch(
  () => products.value,
  (newProducts) => {
    if (newProducts) {
      destinationItems.value = newProducts.map((p: any) => ({
        id: p.id,
        name: p.name,
        type: p.typePet,
        changeAmount: 0,
      }));
    }
  },
  { immediate: true },
);

onMounted(async () => {
  await Promise.all([
    productsStore.getProducts({
      limit: 100,
      offset: 0,
      status: "active",
      filter: "",
    }),
    orderStore.getSubOrderProducts(props.orderId),
  ]);
  originItems.value = orderStore.subOrderProducts.map((p: any) => ({
    id: p.id,
    name: p.name,
    amount: Number(p.numberOfPackages),
    returnAmount: Number(p.numberOfPackages),
    changeAmount: Number(p.numberOfPackages),
  }));
});
</script>

<template>
  <Dialog
    :visible="dialog"
    :style="{
      width: subOrderType === 'change' ? '650px' : '400px',
      maxWidth: '95vw',
    }"
    modal
    :draggable="false"
    class="general-dialog"
  >
    <template #header>
      <h3 class="title">{{ t("orders.subOrder.modal.title") }}</h3>
    </template>

    <template #default>
      <div
        class="flex justify-content-center align-items-center w-full mt-4 mb-4"
      >
        <div class="container-form">
          <span class="general-dropdown form dialog w-full">
            <label class="body-m-highlighted" for="subOrderType">{{
              t("orders.subOrder.modal.type")
            }}</label>
            <Select
              v-model="subOrderType"
              :options="subOrderTypes"
              option-value="value"
              option-label="key"
              :placeholder="t('orders.subOrder.modal.typePlaceholder')"
            >
              <template #dropdownicon>
                <img
                  class="icon-arrow"
                  src="/icons/form/ic_arrow.svg"
                  alt="ic_arrow"
                />
              </template>
            </Select>
            <GeneralInputError :error="errors['subOrderType']" />
          </span>

          <template v-if="subOrderType === 'refund'">
            <div class="flex gap-6 mt-4 w-full">
              <div class="flex-1 flex flex-column gap-3">
                <p class="body-m-highlighted m-0">
                  {{ t("orders.subOrder.modal.summary") }}
                </p>
                <p
                  v-for="item in originItems"
                  :key="item.id"
                  class="body-m"
                  style="height: 38px; display: flex; align-items: center"
                >
                  {{ item.name }} x {{ item.amount }}
                </p>
              </div>
              <div class="flex-1 flex flex-column gap-3">
                <p class="body-m-highlighted m-0">
                  {{ t("orders.subOrder.modal.itemsToReturn") }}
                </p>
                <div
                  v-for="item in originItems"
                  :key="'ret-' + item.id"
                  class="flex align-items-center justify-content-between"
                >
                  <span class="general-input group-plan">
                    <InputNumber
                      v-model="item.returnAmount"
                      fluid
                      :useGrouping="false"
                      :min="0"
                      :max="item.amount"
                      :showButtons="true"
                      buttonLayout="horizontal"
                      incrementIcon="pi pi-plus"
                      decrementIcon="pi pi-minus"
                    />
                  </span>
                </div>
              </div>
            </div>
          </template>

          <template v-if="subOrderType === 'change'">
            <div class="flex gap-4 mt-4 w-full">
              <div class="w-full flex flex-column gap-3">
                <p class="body-m-highlighted m-0">
                  {{ t("orders.subOrder.modal.summary") }}
                </p>
                <div
                  class="flex justify-content-between body-m"
                  v-for="item in originItems"
                  :key="'res-' + item.id"
                >
                  <span>{{ item.name }}</span>
                  <span>x{{ item.amount }}</span>
                </div>
                <hr class="w-full m-0" />
                <div class="flex justify-content-between body-m">
                  <span>{{ t("orders.subOrder.modal.totalItems") }}</span>
                  <span>x{{ totalOriginItems }}</span>
                </div>
              </div>
            </div>
            <div class="w-full flex gap-4">
              <div class="flex-1 flex flex-column gap-3">
                <p class="body-m-highlighted m-0">
                  {{ t("orders.subOrder.modal.originFlavors") }}
                </p>
                <div
                  v-for="item in originItems"
                  :key="'orig-' + item.id"
                  class="flex align-items-center justify-content-between"
                >
                  <span class="body-m">{{ item.name }}</span>
                  <span class="general-input group-plan" style="width: 130px">
                    <InputNumber
                      v-model="item.changeAmount"
                      fluid
                      :useGrouping="false"
                      :min="0"
                      :max="item.amount"
                      :showButtons="true"
                      buttonLayout="horizontal"
                      incrementIcon="pi pi-plus"
                      decrementIcon="pi pi-minus"
                    />
                  </span>
                </div>
              </div>
              <div class="flex-1 flex flex-column gap-3">
                <p class="body-m-highlighted m-0">
                  {{ t("orders.subOrder.modal.changeFlavors") }}
                </p>
                <div
                  v-for="item in destinationItems"
                  :key="'dest-' + item.id"
                  class="flex align-items-center justify-content-between"
                >
                  <span class="body-m"
                    >{{ item.name }} <small>({{ item.type }})</small></span
                  >
                  <span class="general-input group-plan" style="width: 130px">
                    <InputNumber
                      v-model="item.changeAmount"
                      fluid
                      :useGrouping="false"
                      :min="0"
                      :max="totalOriginChangeAmount"
                      :showButtons="true"
                      buttonLayout="horizontal"
                      incrementIcon="pi pi-plus"
                      decrementIcon="pi pi-minus"
                    />
                  </span>
                </div>
              </div>
            </div>

            <div class="mt-4">
              <p class="body-m-highlighted m-0">
                {{ t("orders.subOrder.modal.changeSummary") }}
              </p>
              <p class="body-s-black mt-2" v-html="changeSummaryText"></p>
            </div>
          </template>

          <span
            class="general-textarea form dialog w-full mt-3"
            v-if="subOrderType"
          >
            <label class="body-m-highlighted" for="reason">{{
              t("orders.subOrder.modal.reason")
            }}</label>
            <Textarea
              v-model="reason"
              rows="3"
              auto-resize
              :placeholder="t('orders.subOrder.modal.reasonPlaceholder')"
            />
            <GeneralInputError :error="errors['reason']" />
          </span>
        </div>
      </div>
    </template>

    <template #footer>
      <span class="flex gap-4">
        <Button
          class="app-general-button app-btn-cancel"
          :label="t('button.cancel')"
          @click="handleCloseModal"
        />
        <Button
          type="submit"
          class="app-general-button app-btn-primary px-5"
          :label="t('button.confirm')"
          @click="onSubmit"
        />
      </span>
    </template>
  </Dialog>
</template>

<style lang="scss" scoped>
.container-form {
  width: 100%;
  display: flex;
  gap: 20px;
  justify-content: space-between;
  flex-direction: column;
}

.body-m,
.body-m-highlighted {
  font-size: 12px;
}
</style>
