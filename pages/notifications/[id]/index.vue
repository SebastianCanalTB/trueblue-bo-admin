<script lang="ts" setup>
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
const route = useRoute();
const notificationStore = useNotificationsStore();
const { getNotificationDetail: detail } = storeToRefs(notificationStore);
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.notification"),
    url: localePath({ name: "notifications" }),
  },
  {
    text: t("breadcrumb.id") + route.params.id,
    url: route.fullPath,
  },
]);
const { handleSubmit, errors, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      subject: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      message: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") })
        .max(500, { message: t("rule.validation.length.max", { data: 500 }) }),
    })
  ),
});
const { value: message } = useField<string>("message");
const { value: subject } = useField<string>("subject");

const getData = async () => {
  useLoading(true);
  await notificationStore.getOneNotification(Number(route.params.id));
  resetForm({
    values: {
      subject: useSearchItemJson("subject", detail.value),
      message: useSearchItemJson("message", detail.value),
    },
  });
  useLoading(false);
};
const editorModules = {
  toolbar: [
    ["bold", "italic", "underline"], // estilos
    [{ list: "ordered" }, { list: "bullet" }], // listas
  ],
};
const onSubmit = handleSubmit(async (values) => {
  const formData = {
    subject: values.subject,
    message: values.message,
  };
  const response = await notificationStore.updateNotification(
    Number(route.params.id),
    formData
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
  } else {
    useShowAlert({
      type: "success",
      message: response.message,
    });
  }
});
const editorFormats = ["bold", "italic", "underline", "list"];
onMounted(() => {
  nextTick(async () => {
    getData();
  });
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="flex justify-content-center align-items-center w-full">
      <form class="mt-5 flex flex-column gap-3" style="width: 512px">
        <h3 class="h3-primary mb-3">
          {{ useSearchItemJson("event", detail) }}
        </h3>
        <span class="general-input form">
          <label for="subject">{{ t("notifiactions.subject.label") }}</label>
          <InputText
            v-model="subject"
            type="text"
            :placeholder="t('notifiactions.subject.placeholder')"
            :maxLength="255"
          />
          <GeneralInputError :error="errors['subject']" />
        </span>
        <span class="general-textarea form editor">
          <label for="message">{{ t("notifiactions.message") }}</label>
          <Editor
            v-model="message"
            :placeholder="t('notifiactions.subject.placeholder')"
            :modules="editorModules"
            :formats="editorFormats"
            :maxLength="255"
            editorStyle="height: 120px"
          />
          <GeneralInputError :error="errors['message']" />
        </span>
        <div class="flex gap-3 justify-content-end">
          <Button
            class="app-general-button app-btn-transparent label-gray"
            @click="router.push(localePath({ name: 'notifications' }))"
            :label="t('button.cancel')"
            type="button"
          >
          </Button>
          <Button
            class="app-general-button app-btn-primary"
            @click="onSubmit"
            :label="t('button.save')"
            style="width: 130px"
          >
          </Button>
        </div>
      </form>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
