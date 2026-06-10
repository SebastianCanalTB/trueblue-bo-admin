<script setup lang="ts">
import { debounce } from "chart.js/helpers";
import type { TableFields } from "~/interfaces/Table.interface";
import { Status } from "~/interfaces/Enums.interface";
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
/* Store */
const faqStore = useFaqStore();
const { getCategories: categories, filterCat: formCategory } =
  storeToRefs(faqStore);
/* List */
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
/* Variables */
const fullDate = ref();
const showDialog = ref(false);
const faqTable = ref<TableFields>({
  headers: [
    {
      header: t("table.faq.categories"),
      field: "name",
      fieldClass: "not-border capitalize",
      type: "link",
    },
    {
      header: t("table.faq.questions"),
      field: "questionsCount",
      type: "questions",
    },
    {
      header: t("table.faq.creationDate"),
      field: "createdAt",
      type: "date",
    },
    {
      header: t("table.faq.status"),
      field: "status",
      type: "status",
      fieldClass: "p-2",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});
/* Methods */

const getCategories = async () => {
  useLoading(true);
  faqTable.value.pages = 0;
  faqTable.value.limit = formCategory.value.limit;
  const response = await faqStore.getCategoriesList();
  faqTable.value.pages = response?.data?.rows || 0;
  useLoading(false);
};

const changePage = async (page: number) => {
  formCategory.value.offset = page?.page;
  formCategory.value.limit = page?.rows;
  faqTable.value.limit = page?.rows;
  getCategories();
};
const changeRows = async (rows: number) => {
  formCategory.value.limit = rows;
  faqTable.value.limit = rows;
  getCategories();
};

const viewDetail = ($event: any) => {
  router.push(localePath({ name: "faq-id", params: { id: $event.id } }));
};
const editItem = ($event: any) => {
  router.push(localePath({ name: "faq-id-create", params: { id: $event.id } }));
};

const debouncedGetCategories = debounce(getCategories, 500);

const dateManagement = () => {
  formCategory.value.createDate = "";
  formCategory.value.createDate = useFormatDate(
    fullDate.value.toISOString(),
    "date-send"
  );
};

useFilteredWatch(formCategory, getCategories);
const hasOptions = ref(false);
onMounted(() => {
  nextTick(async () => {
    await getCategories();
    hasOptions.value = validateFormData(formCategory);
  });
});
</script>

<template>
  <div class="content-page">
    <div
      v-if="categories.length > 0 || hasOptions"
      class="flex gap-2 flex-wrap mb-4"
    >
      <span class="general-input filter" style="width: 290px">
        <IconField iconPosition="right">
          <InputText
            v-model="formCategory.filter"
            :placeholder="t('table.filters.searchBar')"
          />
          <InputIcon>
            <img
              class="icon-arrow"
              src="/icons/form/ic_search_bar.svg"
              alt="ic_search"
            />
          </InputIcon>
        </IconField>
      </span>
      <span class="general-dropdown filter" style="width: 166px">
        <Select
          v-model="formCategory.status"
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
          v-model="fullDate"
          style="width: 255px"
          dateFormat="dd/mm/yy"
          :placeholder="t('table.filters.creationDate')"
          showIcon
          fluid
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
        class="app-general-button app-btn-primary px-4 xl:ml-auto"
        @click="showDialog = true"
      >
        <i class="pi pi-plus" style="color: #ffff"></i>
        {{ t("table.faq.new") }}
      </Button>
    </div>
    <div v-if="categories.length > 0">
      <GeneralTable
        :headers="faqTable.headers"
        :fields="categories"
        :empty="faqTable.empty"
        :loading="faqTable.loading"
        :limit="faqTable.limit"
        :pages="faqTable.pages"
        :offset="formCategory.offset"
        @change-page="changePage"
        @change-rows="changeRows"
        @view-details="viewDetail"
        @edit-item="editItem"
      />
    </div>
    <div v-else class="empty-faq-message">
      <img src="public/icons/faq/ic_empty.svg" alt="empty_message" />
      <p class="body-s-gray mb-4">
        {{ hasOptions ? $t("table.faq.empty.message") : $t("table.empty") }}
      </p>
      <Button
        v-if="!hasOptions"
        class="app-general-button app-btn-input px-5"
        style="height: 38px"
        :label="t('table.faq.empty.create')"
        @click="showDialog = true"
      >
        <i class="pi pi-plus" style="color: #003b71; font-size: 1rem"></i>
        {{ t("table.faq.empty.create") }}
      </Button>
    </div>

    <FaqCategoryCreate
      v-if="showDialog"
      @close-modal="showDialog = false"
      @createCategory="getCategories"
    />
  </div>
</template>
<style scoped lang="scss">
.empty-faq-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 140px);
  padding-bottom: 4rem;

  img {
    width: 200px;
    height: 200px;
    margin-left: 4rem;
  }
}
</style>
