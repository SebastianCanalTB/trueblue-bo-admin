<script lang="ts" setup>
import type { TableFields } from "~/interfaces/Table.interface";
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
/* Store */
const bannerStore = useBannerStore();
const { getBanners: banners } = storeToRefs(bannerStore);
/* Variables */
const form = ref({
  filter: "",
});
const activityHistoryRef = ref();
const bannerTable = ref<TableFields>({
  headers: [
    {
      header: t("table.banners.principal.id"),
      field: "id",
      type: "link",
      fieldClass: "not-border my-3",
    },
    {
      header: t("table.banners.principal.module"),
      field: "module",
      fieldClass: "border",
    },
    {
      header: t("table.banners.principal.content"),
      field: "image",
      type: "banner-img",
    },
    {
      header: t("table.banners.principal.url"),
      field: "link",
      fieldClass: "w-9",
      type: "new-link",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});
/* Methods */
const viewBannersDetails = ($event: any) => {
  router.push(
    localePath({
      name: "advertisements-banners-id-edit",
      params: { id: $event.id },
    })
  );
};

const getBanners = async () => {
  useLoading(true);
  await bannerStore.getAllBanners(form.value);
  activityHistoryRef.value?.getSecondaryLog("banner");
  useLoading(false);
};

watch(
  form.value,
  () => {
    setTimeout(() => {
      getBanners();
    }, 500);
  },
  { deep: true }
);

onMounted(() => {
  nextTick(async () => {
    await getBanners();
  });
});
</script>
<template>
  <div class="content-page px-8">
    <section class="flex gap-2 flex-wrap mb-4">
      <span class="general-input filter mt-auto" style="width: 290px">
        <IconField iconPosition="right">
          <InputText
            v-model="form.filter"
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
      <div class="ml-auto flex gap-3 flex-column">
        <GeneralActivityHistory ref="activityHistoryRef" />
      </div>
    </section>
    <GeneralTable
      :headers="bannerTable.headers"
      :fields="banners"
      :empty="bannerTable.empty"
      :loading="bannerTable.loading"
      :limit="bannerTable.limit"
      :pages="bannerTable.pages"
      :paginator="false"
      @view-details="viewBannersDetails"
    />
  </div>
</template>
