<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { Status } from "~/interfaces/Enums.interface";
import type { TableFields } from "~/interfaces/Table.interface";
import { debounce } from "chart.js/helpers";
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const openMenuRef = ref();
const openEdit = ref(false);
const openDelete = ref(false);
/* Store */
const faqStore = useFaqStore();
const {
  getQuestions: questions,
  filterQuestion: formQuestions,
  getCategory: category,
} = storeToRefs(faqStore);
/* List */
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.faq"),
    url: localePath({ name: "faq" }),
  },
  {
    text: useSearchItemJson("name", category.value),
    url: route.fullPath,
  },
]);
const optionsFaq = ref([
  {
    label: t("faq.menu.edit"),
    action: "openEdit",
  },
  {
    label: t("faq.menu.delete"),
    action: "openDelete",
  },
]);

/* Variables */
const fullDate = ref();
const table = ref<TableFields>({
  headers: [
    {
      header: t("table.faq.create.question"),
      field: "question",
      fieldClass: "not-border ",
      type: "link",
    },
    {
      header: t("table.faq.create.answer"),
      field: "answer",
      type: "longText",
    },
    {
      header: t("table.faq.create.creationDate"),
      field: "createdAt",
      type: "date",
    },
    {
      header: t("table.faq.create.status"),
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
const openMenu = (event: any) => {
  openMenuRef.value.toggle(event);
};
const selectOption = (action: string) => {
  openMenuRef.value.hide();
  action === "openEdit" && (openEdit.value = true);
  action === "openDelete" && (openDelete.value = true);
};
const editQuestion = ($event: any) => {
  router.push(
    localePath({
      name: "faq-id-edit-question",
      params: { id: route.params.id, question: $event.id },
    })
  );
};

const getQuestions = async () => {
  useLoading(true);
  table.value.pages = 0;
  table.value.limit = formQuestions.value.limit;
  const response = await faqStore.getQuestionsList(route.params.id);
  table.value.pages = response?.data?.rows || 0;
  useLoading(false);
};

const getCategory = async () => {
  useLoading(true);
  await faqStore.getCategoryById(route.params.id);
  useLoading(false);
};

const deleteCategory = async () => {
  useLoading(true);
  const response = await faqStore.deleteCategory(route.params.id);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(localePath({ name: "faq" }));
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};

const changeStatus = async () => {
  useLoading(true);
  const response = await faqStore.changeCategoryStatus(route.params.id);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    await getCategory();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};

const changePage = async (page: number) => {
  console.log(page);

  formQuestions.value.offset = page.page;
  formQuestions.value.limit = page.rows;
  table.value.limit = page.rows;
};
const changeRows = async (rows: number) => {
  formQuestions.value.limit = rows;
  table.value.limit = rows;
  getQuestions();
};

const debouncedGetList = debounce(getQuestions, 500);

watch(
  formQuestions.value,
  async (currentFilter) => {
    if (!currentFilter.filter) {
      await getQuestions();
    } else {
      debouncedGetList();
    }
  },
  { deep: true }
);

const dateManagement = () => {
  formQuestions.value.createDate = "";
  formQuestions.value.createDate = useFormatDate(
    fullDate.value.toISOString(),
    "date-send"
  );
};

onMounted(() => {
  nextTick(async () => {
    await getQuestions();
    await getCategory();
  });
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="flex align-content-center gap-3 mt-6 mb-1">
      <p class="body-l-highlighted capitalize">
        {{ useSearchItemJson("name", category) }}
      </p>
      <i
        class="pi pi-ellipsis-h cursor-pointer"
        style="color: #5f6368; font-size: 1rem"
        @click="openMenu"
      ></i>
      <Popover ref="openMenuRef" class="detail-menu">
        <ul class="list-none p-0 m-0 flex flex-column">
          <li
            v-for="option in optionsFaq"
            :key="option.label"
            class="options-menu-detail"
            @click="selectOption(option.action)"
          >
            <span class="body-m">{{ option.label }}</span>
          </li>
        </ul>
      </Popover>
    </div>
    <p class="body-s-black">
      {{ t("faq.creation") }}:
      {{
        useFormatDate(useSearchItemJson("createdAt", category), "date-table")
      }}
    </p>
    <GeneralDetailStatus
      v-if="category.status"
      class="mt-1"
      :currentStatus="category.status"
      :options="status"
      @change-status="changeStatus"
    />
    <section v-if="questions.length > 0" class="mt-5">
      <div class="flex gap-2 flex-wrap mb-4">
        <span class="general-input filter" style="width: 280px">
          <IconField iconPosition="right">
            <InputText
              v-model="formQuestions.filter"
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
            v-model="formQuestions.status"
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
          @click="
            router.push(
              localePath({
                name: 'faq-id-create',
                params: { id: route.params.id },
              })
            )
          "
        >
          <i class="pi pi-plus" style="color: #ffff"></i>
          {{ t("faq.buttonFaq") }}
        </Button>
      </div>
      <GeneralTable
        :headers="table.headers"
        :fields="questions"
        :empty="table.empty"
        :loading="table.loading"
        :limit="table.limit"
        :pages="table.pages"
        :offset="formQuestions.offset"
        @change-page="changePage"
        @change-rows="changeRows"
        @view-details="editQuestion"
      />
    </section>
    <section v-else class="empty-faq-message">
      <img src="public/icons/faq/ic_empty.svg" alt="empty_message" />
      <p class="body-s-gray mb-4">{{ $t("faq.emptyQuestions") }}</p>
      <Button
        class="app-general-button app-btn-input px-5"
        style="height: 38px"
        @click="
          router.push(
            localePath({
              name: 'faq-id-create',
              params: { id: route.params.id },
            })
          )
        "
      >
        <i class="pi pi-plus" style="color: #003b71; font-size: 1rem"></i>
        {{ t("faq.buttonFaq") }}
      </Button>
    </section>
  </div>
  <FaqCategoryEdit
    v-if="openEdit"
    @close-modal="openEdit = false"
    @updateCategory="getCategory"
    :name="useSearchItemJson('name', category)"
    :id="useSearchItemJson('id', category)"
  />
  <GeneralDialog
    v-if="openDelete"
    @close-modal="openDelete = false"
    @on-submit="deleteCategory"
    :title="t('faq.alert.category.title')"
    :description="t('faq.alert.category.message')"
    :button-text="t('faq.alert.category.button')"
    :width="'480px'"
  />
</template>
<style scoped lang="scss">
.empty-faq-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 400px);
  padding-bottom: 4rem;
  img {
    width: 200px;
    height: 200px;
    margin-left: 4rem;
  }
}
</style>
