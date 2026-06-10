<script setup lang="ts">
const props = defineProps({
  routeName: {
    type: String,
    required: false,
    default: "",
  },
});
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const localePath = useLocalePath();
/* Variables */
const openHistory = ref(false);
const activityStore = useActivityStore();

const { formAudit, getAllAudits: log } = storeToRefs(activityStore);
const totalItem = ref(0);
const lastDate = ref("");
const getLog = async () => {
  // formAudit.value.entityType = route?.name?.split("-")[0];
  // formAudit.value.entityId = Number(route.params.id) | 0;
  await activityStore.getActivityLog(
    route?.name?.split("-")[0],
    route.params.id,
  );
  detailActivity();
};
const getSecondaryLog = async (routeName?: string) => {
  await activityStore.getActivityLogsForOthers(
    routeName
      ? routeName
      : route?.name?.split("_")[0].includes("-")
        ? route?.name?.split("_")[0].split("-")[0]
        : route?.name?.split("_")[0],
    route.params.id ?? "",
  );
  detailActivity();
};
const detailActivity = () => {
  totalItem.value = log.value.length;
  lastDate.value =
    log.value.length > 0 ? useSearchItemJson("createdAt", log.value[0]) : "-";
};
const reloadAll = (isSecondary: boolean) => {
  if (!isSecondary) {
    console.log(isSecondary);

    getSecondaryLog();
  } else {
    getLog();
  }
};
defineExpose({ getLog, getSecondaryLog });
</script>
<template>
  <div class="flex flex-column justify-content-center align-items-end">
    <Button
      class="app-general-button app-btn-transparent"
      @click="openHistory = true"
    >
      <div class="flex justify-content-center align-items-center gap-2">
        <span class="btn-secondary">{{ t("plan.viewActivity") }}</span>
        <img
          class="icon-arrow"
          src="/icons/general/ic_chat.svg"
          alt="ic_chat"
        />
        <span class="btn-secondary">{{ totalItem }}</span>
      </div>
    </Button>
    <p class="body-s-black">{{ t("plan.lastActivity") }} {{ lastDate }}</p>
  </div>

  <PlansActivityHistory
    v-if="openHistory"
    @close-drawer="openHistory = false"
    @refresh-activity-log="reloadAll"
  />
</template>
<style lang="scss" scoped></style>
