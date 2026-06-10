<script lang="ts" setup>
import type { TableFields } from "~/interfaces/Table.interface";
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
const notificationsStore = useNotificationsStore();
const { getAllNotifications: notifications, getNotificationDetail: detail } =
  storeToRefs(notificationsStore);
const historyRefPlan = ref();
const table = ref<TableFields>({
  headers: [
    {
      header: t("table.notifications.event"),
      field: "event",
      type: "link",
    },
    {
      header: t("table.notifications.event"),
      type: "see-message",
      field: "id",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});

const editNotification = ($event: any) => {
  router.push(
    localePath({ name: "notifications-id", params: { id: $event.id } })
  );
};

const visible = ref(false);

const showDetail = async ($event: any) => {
  useLoading(true);
  await notificationsStore.getOneNotification($event.id);
  visible.value = true;
  useLoading(false);
};

const getData = async () => {
  useLoading(true);
  await notificationsStore.getNotifications();
  useLoading(false);
  historyRefPlan.value.getSecondaryLog();
};
onMounted(() => {
  nextTick(async () => {
    getData();
  });
});
</script>

<template>
  <div class="content-page">
    <div class="my-5">
      <GeneralActivityHistory ref="historyRefPlan" />
    </div>
    <GeneralTable
      :headers="table.headers"
      :fields="notifications"
      :empty="table.empty"
      :loading="table.loading"
      :limit="table.limit"
      :pages="table.pages"
      :offset="0"
      :paginator="false"
      @view-details="editNotification"
      @edit-item="showDetail"
    />
    <Dialog
      v-model:visible="visible"
      modal
      :style="{ width: '500px' }"
      :draggable="false"
    >
      <template #header>
        <div class="flex justify-content-between">
          <h5 class="h6-primary my-3">{{ detail.event }}</h5>
        </div>
      </template>
      <div class="flex flex-column gap-3">
        <span class="font-bold block mb-2 whitespace-pre-line">{{
          detail.subject
        }}</span>
        <p class="m-0" v-html="detail.message"></p>
      </div>
    </Dialog>
  </div>
</template>

<style lang="scss" scoped></style>
