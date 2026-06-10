<script lang="ts" setup>
import type { TableFields } from "~/interfaces/Table.interface";
import { Status } from "~/interfaces/Enums.interface";
import { debounce } from "chart.js/helpers";
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
/* Store */
const popUpMessageStore = usePopUpMessageStore();
const { getAllPopUpMessages: popUpMessages, filter: formPopUpMessage } =
  storeToRefs(popUpMessageStore);
/* List */
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
/* Variables */
const fullDate = ref();
const activityHistoryRef = ref();
const messagesTable = ref<TableFields>({
  headers: [
    {
      header: t("table.banners.messages.id"),
      field: "id",
      type: "link",
      fieldClass: "not-border w-12",
    },
    {
      header: t("table.banners.messages.image"),
      field: "image",
      headerStyle: "justify-items: center; text-align: center",
      fieldClass: "border-round-xl",
      type: "banner-img",
    },
    {
      header: t("table.banners.messages.title"),
      field: "title",
    },
    {
      header: t("table.banners.messages.message"),
      field: "message",
      fieldClass: "p-1 line-height-4",
      headerStyle: "width: 284px;",
      type: "longText",
    },
    {
      header: t("table.banners.messages.frequency"),
      field: "frequency",
      type: "description",
    },
    {
      header: t("table.banners.messages.module"),
      field: "module",
      headerStyle: "justify-items: center",
      fieldClass: "text-center py-2",
    },
    {
      header: t("table.banners.messages.created"),
      field: "createdAt",
      type: "date",
    },
    {
      header: t("table.banners.messages.status"),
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
const editMessages = ($event: any) => {
  router.push(
    localePath({
      name: "advertisements-popUpMessages-id-edit",
      params: { id: $event.id },
    })
  );
};

const getPopUpMessages = async () => {
  useLoading(true);
  messagesTable.value.pages = 0;
  messagesTable.value.limit = formPopUpMessage.value.limit;
  const response = await popUpMessageStore.getPopUpMessagesList();
  messagesTable.value.pages = response?.data?.rows || 0;
  activityHistoryRef.value?.getSecondaryLog("popup");
  useLoading(false);
};

const changePage = async (page: number) => {
  formPopUpMessage.value.offset = page;
};
const changeRows = async (rows: number) => {
  formPopUpMessage.value.limit = rows;
  messagesTable.value.limit = rows;
};

const debouncedGetPopUpMessages = debounce(getPopUpMessages, 500);

watch(
  formPopUpMessage.value,
  async (currentFilter) => {
    if (!currentFilter.filter) {
      await getPopUpMessages();
    } else {
      debouncedGetPopUpMessages();
    }
  },
  { deep: true }
);

const dateManagement = () => {
  formPopUpMessage.value.createDate = "";
  formPopUpMessage.value.createDate = useFormatDate(
    fullDate.value.toISOString(),
    "date-send"
  );
};

onMounted(() => {
  nextTick(async () => {
    await getPopUpMessages();
  });
});
</script>
<template>
  <div class="content-page px-8">
    <section class="flex gap-2 flex-wrap mb-4">
      <div class="flex gap-3 mt-auto">
        <span class="general-input filter" style="width: 290px">
          <IconField iconPosition="right">
            <InputText
              v-model="formPopUpMessage.filter"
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
            v-model="formPopUpMessage.status"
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
            style="width: 260px"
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
      </div>
      <div class="ml-auto flex gap-3 flex-column">
        <GeneralActivityHistory ref="activityHistoryRef" />
        <Button
          class="app-general-button app-btn-primary px-5 ml-auto"
          @click="
            router.push(
              localePath({ name: 'advertisements-popUpMessages-create' })
            )
          "
        >
          <i class="pi pi-plus" style="color: #ffff"></i>
          {{ t("table.banners.newMessage") }}
        </Button>
      </div>
    </section>
    <GeneralTable
      :headers="messagesTable.headers"
      :fields="popUpMessages"
      :empty="messagesTable.empty"
      :loading="messagesTable.loading"
      :limit="messagesTable.limit"
      :pages="messagesTable.pages"
      @change-page="changePage"
      @change-rows="changeRows"
      @view-details="editMessages"
    />
  </div>
</template>
