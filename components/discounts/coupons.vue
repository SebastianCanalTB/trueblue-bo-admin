<script lang="ts" setup>
import type { TableFields } from "~/interfaces/Table.interface";
import { debounce } from "chart.js/helpers";
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
/* Store */
const cuponStore = useCuponStore();
const { getAllCupons: cuponsData, filter: filterCoupons } =
  storeToRefs(cuponStore);
/* Variables */
const fullDate = ref();

const couponsTable = ref<TableFields>({
  headers: [
    {
      header: t("table.coupons.principal.id"),
      field: "id",
      type: "link",
      fieldClass: "not-border",
    },
    {
      header: t("table.coupons.principal.code"),
      field: "code",
      fieldClass: "color-p-black border",
    },
    {
      header: t("table.coupons.principal.couponName"),
      field: "name",
      fieldClass: "color-p-black w-10rem",
    },
    {
      header: t("table.coupons.principal.type"),
      field: "type",
      type: "typeCoupon",
    },
    {
      header: t("table.coupons.principal.value"),
      field: "valueType",
      typeValue: "type",
      type: "value",
    },
    {
      header: t("table.coupons.principal.used"),
      field: "totalUses",
      headerStyle: "justify-items: end",
      fieldClass: "text-center",
    },
    { header: "/", field: "", type: "separator" },
    {
      header: t("table.coupons.principal.created"),
      field: "valueTotalUses",
      type: "couponsCreated",
    },
    {
      header: t("table.coupons.principal.startDate"),
      field: "startDate",
      type: "date",
    },
    {
      header: t("table.coupons.principal.endDate"),
      field: "endDate",
      type: "date",
    },
    {
      header: t("table.coupons.principal.status"),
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
const editCoupon = ($event: any) => {
  router.push(
    localePath({ name: "discounts-coupons-id-edit", params: { id: $event.id } })
  );
};

const getListCoupons = async () => {
  useLoading(true);
  couponsTable.value.pages = 0;
  couponsTable.value.limit = filterCoupons.value.limit;
  const response = await cuponStore.getCuponsList();
  couponsTable.value.pages = response?.data?.rows || 0;
  useLoading(false);
};

const debouncedGetListCoupons = debounce(getListCoupons, 500);

const changePageCoupons = async (page: number) => {
  filterCoupons.value.offset = page?.page;
  filterCoupons.value.limit = page?.rows;
  couponsTable.value.limit = page?.rows;
};

watch(
  filterCoupons.value,
  async (currentFilter) => {
    if (!currentFilter.filter) {
      await getListCoupons();
    } else {
      debouncedGetListCoupons();
    }
  },
  { deep: true }
);

const dateManagement = () => {
  if (filterCoupons.value.startDate && filterCoupons.value.endDate) {
    filterCoupons.value.startDate = "";
    filterCoupons.value.endDate = "";
  }
  filterCoupons.value.startDate = useFormatDate(
    useSearchItemJson("[0]", fullDate.value).toISOString(),
    "date-send"
  );

  filterCoupons.value.endDate = useFormatDate(
    useSearchItemJson("[1]", fullDate.value).toISOString(),
    "date-send"
  );
};

onMounted(() => {
  nextTick(async () => {
    await getListCoupons();
  });
});
</script>
<template>
  <div class="content-page px-8">
    <section class="flex gap-2 flex-wrap mb-4">
      <span class="general-input filter" style="width: 290px">
        <IconField iconPosition="right">
          <InputText
            v-model="filterCoupons.filter"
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
      <span class="general-date filter">
        <DatePicker
          v-model="fullDate"
          style="width: 270px"
          dateFormat="dd/mm/yy"
          :placeholder="t('table.filters.dateRange')"
          showIcon
          fluid
          selectionMode="range"
          iconDisplay="input"
          @update:model-value="dateManagement"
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
        @click="router.push(localePath({ name: 'discounts-coupons-create' }))"
      >
        <i class="pi pi-plus" style="color: #ffff"></i>
        {{ t("table.filters.addCoupons") }}
      </Button>
    </section>
    <GeneralTable
      :headers="couponsTable.headers"
      :fields="cuponsData"
      :empty="couponsTable.empty"
      :loading="couponsTable.loading"
      :limit="couponsTable.limit"
      :pages="couponsTable.pages"
      :offset="filterCoupons.offset"
      @change-page="changePageCoupons"
      @view-details="editCoupon"
    />
  </div>
</template>
