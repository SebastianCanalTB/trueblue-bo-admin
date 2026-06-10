<script setup lang="ts">
import { Status } from "~/interfaces/Enums.interface";
import { debounce } from "chart.js/helpers";

const router = useRouter();
const localePath = useLocalePath();
const { t } = useI18n();

const productsStore = useProductsStore();
const { getAllProducts: products, filter: productFilter } =
  storeToRefs(productsStore);

const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));

const loading = ref(false);
const currentPage = ref(1);
const totalPages = ref(1);
const table = ref<TableFields>({
  headers: [
    {
      header: t("table.products.productId"),
      field: "id",
      type: "link",
      fieldClass: "not-border",
      headerStyle: "width: 130px",
    },
    {
      header: t("table.products.photo"),
      field: "imageProduct",
      type: "photo",
      headerStyle: "justify-items: center; width: 130px",
    },
    {
      header: t("table.products.name"),
      field: "name",
      fieldClass: "color-p-black border",
      headerStyle: "width: 250px",
    },
    {
      header: t("table.products.category"),
      field: "typePet",
    },
    {
      header: t("table.products.quantity"),
      field: "amount(gr)",
      type: "grams",
    },
    {
      header: t("table.products.creationDate"),
      field: "createdAt",
      type: "date",
    },
    {
      header: t("table.products.status"),
      field: "status",
      type: "status",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});

const getList = async () => {
  useLoading(true);
  table.value.pages = 0;
  table.value.limit = productFilter.value.limit;
  const response = await productsStore.getProducts();
  table.value.pages = response?.data?.rows || 0;
  useLoading(false);
};
const changePage = async (page: number) => {
  productFilter.value.offset = page?.page;
  productFilter.value.limit = page?.rows;
  table.value.limit = page?.rows;
  getList();
};
const changeRows = async (rows: number) => {
  productFilter.value.limit = rows;
  table.value.limit = rows;
  getList();
};
const editProduct = (product) => {
  console.log("Editar producto:", product);
};
const debouncedGetList = debounce(getList, 500);
const viewProductDetails = ($event: any) => {
  router.push(
    localePath({
      name: "products-id",
      params: { id: $event.id },
    })
  );
};

const toggleProductStatus = (product) => {
  console.log("Cambiar estado del producto:", product);

  const index = products.value.findIndex((p) => p.id === product.id);
  if (index !== -1) {
    products.value[index].status =
      products.value[index].status === "Activo" ? "Inactivo" : "Activo";
  }
};
watch(
  productFilter.value,
  async (currentFilter) => {
    if (!currentFilter.filter) {
      await getList();
    } else {
      debouncedGetList();
    }
  },
  { deep: true }
);
onMounted(() => {
  nextTick(async () => {
    await getList();
  });
});
</script>

<template>
  <div class="content-page">
    <div class="w-full flex justify-content-between mb-3">
      <div class="flex gap-2 w-10">
        <span class="general-input filter" style="width: 343px">
          <IconField iconPosition="right">
            <InputText
              v-model="productFilter.filter"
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
            v-model="productFilter.status"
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
      </div>

      <Button
        class="app-general-button app-btn-primary w-full"
        @click="router.push(localePath({ name: 'products-new-product' }))"
        style="max-width: 205px"
        label="Nuevo Producto"
        icon="pi pi-plus"
      />
    </div>
    <GeneralTable
      :headers="table.headers"
      :fields="products"
      :empty="table.empty"
      :loading="table.loading"
      :limit="table.limit"
      :pages="table.pages"
      :offset="productFilter.offset"
      @change-page="changePage"
      @change-rows="changeRows"
      @edit-item="editProduct"
      @reload="getList"
      @view-details="viewProductDetails"
      @toggle-status="toggleProductStatus"
    />
  </div>
</template>
