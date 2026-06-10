<script lang="ts" setup>
const { t } = useI18n();
/* Emits */
const emit = defineEmits(["closeDrawer", "refreshActivityLog"]);
/* Variables */
const drawer = ref(true);
/* Methods */
const route = useRoute();
const activityStore = useActivityStore();
const commentValue = ref("");
const { getAllAudits: log } = storeToRefs(activityStore);
const sendComment = async (routeName?: string) => {
  const cleanedComment = commentValue.value.replace(/^\s*\n+/, "").trimStart();

  if (!cleanedComment.trim()) {
    return;
  }

  useLoading(true);
  const isSecondaryRoute = route?.name?.split("_")[0].includes("-");
  let response;
  const entityType = routeName
    ? routeName
    : route?.name?.split("_")[0].includes("-")
      ? route?.name?.split("_")[0].split("-")[0]
      : route?.name?.split("_")[0];

  if (!isSecondaryRoute) {
    const entityId = route.params.id ?? "";

    response = await activityStore.createCommentForOthers(
      entityType,
      +entityId,
      { comment: cleanedComment }
    );
  } else {
    response = await activityStore.createComment(
      route?.name?.split("-")[0],
      +route.params.id,
      { comment: cleanedComment }
    );
  }
  console.log(isSecondaryRoute);

  if (response.status && response.code === 100) {
    commentValue.value = "";
    emit("refreshActivityLog", isSecondaryRoute);
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }

  useLoading(false);
};
const formatDescription = (text: string) => {
  if (!text) return "";

  let formatted = text.replace(/&nbsp;/g, " ");

  formatted = formatted.replace(/<[^>]*>/g, "");

  const textArea = document.createElement("textarea");
  textArea.innerHTML = formatted;
  return textArea.value;
};
watch(
  () => drawer.value,
  (newVal: boolean) => {
    if (!newVal) {
      drawer.value = false;
      setTimeout(() => {
        emit("closeDrawer");
      }, 150);
    }
  }
);
</script>

<template>
  <Drawer
    v-model:visible="drawer"
    position="right"
    class="general-drawer activity-history"
  >
    <template #header> {{ t("form.viewActivity") }} </template>
    <template #closeicon>
      <i class="pi pi-times" style="font-size: 18px"></i>
    </template>
    <template #default>
      <div v-for="items in log" :key="items.id" class="mb-2">
        <span class="flex justify-content-between gap-4">
          <p class="body-m flex flex-column" style="white-space: pre-line">
            {{ formatDescription(items.description) }}
            <small>
              {{
                `${
                  items?.user?.fullName ||
                  `${items?.userWeb?.firstName ?? ""} ${items?.userWeb?.lastName ?? ""}`.trim()
                } (${items?.role?.name ?? "Cliente"})`
              }}
            </small>
          </p>
          <p class="body-s-gray" style="min-width: 120px">
            {{ items.createdAt }}
          </p>
        </span>
        <div v-if="items.comment" class="message">
          <p class="body-m" style="white-space: pre-line">
            {{ items.comment }}
          </p>
        </div>
      </div>
    </template>
    <template #footer>
      <span class="general-input drawer">
        <InputGroup iconPosition="right">
          <InputGroupAddon>
            <i class="pi pi-paperclip" style="font-size: 18px"></i>
          </InputGroupAddon>
          <IconField class="w-full">
            <Textarea
              v-model="commentValue"
              style="
                width: 100%;
                background-color: #f2f4f7;
                border: none;
                resize: none;
                outline: none;
                max-height: 40px;
              "
              :placeholder="t('form.commentary')"
              :maxlength="499"
            />
            <InputIcon>
              <img
                class="icon-send"
                :class="!commentValue.trim() ? '' : 'cursor-pointer'"
                @click="sendComment"
                :src="
                  !commentValue.trim()
                    ? '/icons/chat/ic_send_fill.svg'
                    : '/icons/chat/ic_send_fill_blue.svg'
                "
                alt="ic_send"
            /></InputIcon>
          </IconField>
        </InputGroup>
      </span>
    </template>
  </Drawer>
</template>
<style scoped lang="scss">
.message {
  background-color: $color-f5f6fa;
  padding: 16px 18px;
  border-radius: 13px;
  margin: 10px 0;
}
</style>
