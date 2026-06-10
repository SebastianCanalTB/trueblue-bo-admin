<script lang="ts" setup>
import type { TableFields } from "~/interfaces/Table.interface";
import { Status } from "~/interfaces/Enums.interface";
import { debounce } from "chart.js/helpers";
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const localePath = useLocalePath();

/* Store */
const discountStore = useDiscountStore();
const { getAllDiscounts: discounts, filter: filterDiscounts } =
  storeToRefs(discountStore);
/* List */
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
/* Variables */
const fullDateDiscount = ref();

const discountTable = ref<TableFields>({
  headers: [
    {
      header: t("table.coupons.discount.id"),
      field: "id",
      type: "link",
      fieldClass: "not-border",
    },
    {
      header: t("table.coupons.discount.applicableOrder"),
      field: "applicableOrderNumber",
      headerStyle: "justify-items: center; text-align: center",
      fieldClass: "color-p-black border text-center ",
    },
    {
      header: t("table.coupons.discount.type"),
      field: "type",
      type: "typeCoupon",
    },
    {
      header: t("table.coupons.discount.value"),
      field: "valueType",
      typeValue: "type",
      type: "value",
    },
    {
      header: t("table.coupons.discount.description"),
      field: "description",
      type: "description",
    },
    {
      header: t("table.coupons.discount.startDate"),
      field: "startDate",
      type: "date",
      headerStyle: "justify-items: center",
      fieldClass: "text-center",
    },
    {
      header: t("table.coupons.discount.endDate"),
      field: "endDate",
      type: "date",
      headerStyle: "justify-items: center",
      fieldClass: "text-center",
    },
    {
      header: t("table.coupons.discount.status"),
      field: "status",
      type: "status",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});
/* Methods */
const editDiscount = ($event: any) => {
  router.push(
    localePath({ name: "discounts-id-edit", params: { id: $event.id } })
  );
};

const getListDiscounts = async () => {
  useLoading(true);
  discountTable.value.pages = 0;
  discountTable.value.limit = filterDiscounts.value.limit;
  const response = await discountStore.getDiscountsList();
  discountTable.value.pages = response?.data?.rows || 0;
  useLoading(false);
};

const debouncedGetListDiscounts = debounce(getListDiscounts, 500);

const changePageDiscounts = async (page: number) => {
  filterDiscounts.value.offset = page?.page;
  filterDiscounts.value.limit = page?.rows;
  discountTable.value.limit = page?.rows;
};

watch(filterDiscounts.value, async (currentFilter) => {
  if (!currentFilter.filter) {
    await getListDiscounts();
  } else {
    debouncedGetListDiscounts();
  }
});

const dateManagementDiscount = () => {
  if (filterDiscounts.value.startDate && filterDiscounts.value.endDate) {
    filterDiscounts.value.startDate = "";
    filterDiscounts.value.endDate = "";
  }
  filterDiscounts.value.startDate = useSearchItemJson(
    "[0]",
    fullDateDiscount.value
  ).toISOString();

  filterDiscounts.value.endDate = useSearchItemJson(
    "[1]",
    fullDateDiscount.value
  ).toISOString();
};

onMounted(() => {
  nextTick(async () => {
    await getListDiscounts();
  });
});
</script>
<template>
  <div class="content-page px-8">
    <section class="flex gap-2 flex-wrap mb-4">
      <span class="general-input filter" style="width: 290px">
        <IconField iconPosition="right">
          <InputText
            v-model="filterDiscounts.filter"
            :placeholder="t('table.filters.searchBar')"
          />
          <InputIcon>
            <img
              class="icon-arrow"
              src="/icons/form/ic_search_bar.svg"
              alt="ic_search"
          /></InputIcon>
        </IconField>
      </span>
      <span class="general-dropdown filter" style="width: 166px">
        <Select
          v-model="filterDiscounts.status"
          :placeholder="t('table.filters.status')"
          option-value="value"
          option-label="key"
          :options="[{ key: 'Todos', value: '' }, ...status]"
        >
          <template #option="slotProps">
            <span class="selected-option">
              {{ slotProps.option.key }}
            </span>
          </template>
          <template #dropdownicon>
            <img
              class="icon-arrow"
              src="/icons/form/ic_arrow.svg"
              alt="ic_arrow"
            />
          </template>
        </Select>
      </span>
      <span class="general-date filter">
        <DatePicker
          v-model="fullDateDiscount"
          style="width: 265px"
          dateFormat="dd/mm/yy"
          :placeholder="t('table.filters.dateRange')"
          showIcon
          fluid
          selectionMode="range"
          iconDisplay="input"
          @update:model-value="dateManagementDiscount"
        >
          <template #inputicon="slotProps">
            <img
              class="icon-arrow"
              src="/icons/form/ic_calendar_fill.svg"
              alt="ic_calendar"
              @click="slotProps.clickCallback"
            />
          </template>
        </DatePicker>
      </span>
      <Button
        class="app-general-button app-btn-primary px-5 ml-auto"
        @click="router.push(localePath({ name: 'discounts-create' }))"
      >
        <i class="pi pi-plus" style="color: #ffff"></i>
        {{ t("table.filters.addDiscount") }}
      </Button>
    </section>
    <GeneralTable
      :headers="discountTable.headers"
      :fields="discounts"
      :empty="discountTable.empty"
      :loading="discountTable.loading"
      :limit="discountTable.limit"
      :pages="discountTable.pages"
      @change-page="changePageDiscounts"
      @view-details="editDiscount"
    />
  </div>
</template>
