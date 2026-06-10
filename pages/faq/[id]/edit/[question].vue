<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { Status } from "~/interfaces/Enums.interface";
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
/* Store */
const faqStore = useFaqStore();
const {
  getCategory: categoryStore,
  getAllCategoriesByQuestion: categoriesByQuestion,
  getQuestion: questionStore,
} = storeToRefs(faqStore);
/* List */
const status = computed(() =>
  Object.entries(Status).map(([key, value]) => ({
    key: t(`table.enums.status.${key}`) || key,
    value,
  }))
);
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.faq"),
    url: localePath({ name: "faq" }),
  },
  {
    text: useSearchItemJson("name", categoryStore.value),
    url: localePath({ name: "faq-id", params: { id: route.params.id } }),
  },
  {
    text: t("breadcrumb.newFaq"),
    url: route.fullPath,
  },
]);
/* Variables */
const openDelete = ref(false);
const currentStatus = ref("");
const { handleSubmit, errors, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      question: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      answer: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      categoryId: z
        .number({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
    })
  ),
});
const { value: question } = useField<string>("question");
const { value: answer } = useField<string>("answer");
const { value: categoryId } = useField<number>("categoryId");

/* Methods */
const setInformation = () => {
  resetForm({
    values: {
      question: useSearchItemJson("question", questionStore.value),
      answer: useSearchItemJson("answer", questionStore.value),
      categoryId: useSearchItemJson("category.id", questionStore.value),
    },
  });
};

const getQuestion = async () => {
  useLoading(true);
  await faqStore.getDetailQuestion(route.params.question);
  currentStatus.value = useSearchItemJson("status", questionStore.value);
  useLoading(false);
};

const getCategory = async () => {
  useLoading(true);
  await faqStore.getCategoryById(route.params.id);
  await faqStore.getCategoriesByQuestion();
  useLoading(false);
};

const deleteQuestion = async () => {
  useLoading(true);
  const response = await faqStore.deleteQuestion(route.params.question);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(
      localePath({ name: "faq-id", params: { id: route.params.id } })
    );
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};

const changeStatus = async (status: string) => {
  useLoading(true);
  const form = ref({
    status: status,
  });
  const response = await faqStore.updateQuestion(
    form.value,
    route.params.question
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    await getQuestion();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};

const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  const form = ref({
    ...values,
  });
  const response = await faqStore.updateQuestion(
    form.value,
    route.params.question
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(
      localePath({ name: "faq-id", params: { id: route.params.id } })
    );
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
});

onMounted(() => {
  nextTick(async () => {
    await getCategory();
    await getQuestion();
    setInformation();
  });
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="full-content">
      <div class="flex flex-column gap-2">
        <p class="h3-primary mb-1">{{ t("form.faq.edit") }}</p>
        <div class="flex justify-content-between align-items-center">
          <GeneralDetailStatus
            v-if="currentStatus"
            :currentStatus="currentStatus"
            :options="status"
            @change-status="changeStatus"
          />
          <Button
            class="app-general-button app-btn-secondary"
            @click="openDelete = true"
          >
            {{ t("button.delete") }}
          </Button>
        </div>
      </div>
      <div class="flex flex-column gap-4 mt-4">
        <span class="general-dropdown form">
          <label for="breed">{{ t("form.faq.category") }}</label>
          <Select
            v-model="categoryId"
            optionValue="id"
            optionLabel="name"
            :placeholder="t('form.faq.category')"
            :options="categoriesByQuestion"
          >
            <template #dropdownicon>
              <img
                class="icon-arrow"
                src="/icons/form/ic_arrow.svg"
                alt="ic_arrow"
              />
            </template>
            <template #option="slotProps">
              <div class="selected-option">
                {{ slotProps.option.name }}
              </div>
            </template>
          </Select>

          <GeneralInputError :error="errors['categoryId']" />
        </span>
        <span class="general-textarea form">
          <label for="question">{{ t("form.faq.question") }}</label>
          <Textarea
            v-model="question"
            style="resize: none"
            rows="6"
            :placeholder="t('form.faq.question')"
          />
          <GeneralInputError :error="errors['question']" />
        </span>
        <span class="general-textarea form">
          <label for="answer">{{ t("form.faq.answer") }}</label>
          <Textarea
            v-model="answer"
            style="resize: none"
            rows="6"
            :placeholder="t('form.faq.answer')"
          />
          <GeneralInputError :error="errors['answer']" />
        </span>
        <span class="flex w-full gap-4 justify-content-end">
          <Button
            class="app-general-button app-btn-cancel"
            :label="t('button.cancel')"
            @click="
              router.push(
                localePath({ name: 'faq-id', params: { id: route.params.id } })
              )
            "
          />
          <Button
            type="submit"
            class="app-general-button px-5"
            :class="meta.valid ? 'app-btn-primary' : 'app-btn-disabled'"
            :disabled="!meta.valid"
            :label="t('button.save')"
            @click="onSubmit()"
          />
        </span>
      </div>
    </div>
    <GeneralDialog
      v-if="openDelete"
      @close-modal="openDelete = false"
      @on-submit="deleteQuestion"
      :title="t('faq.alert.question.title')"
      :description="t('faq.alert.question.message')"
      :button-text="t('faq.alert.question.button')"
      :width="'480px'"
    />
  </div>
</template>
<style scoped lang="scss">
.full-content {
  width: 100%;
  max-width: 700px;
  margin: 45px auto 0 auto;
}
</style>
