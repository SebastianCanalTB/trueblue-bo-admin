<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
/* Store */
const faqStore = useFaqStore();
const { getCategory: categoryStore } = storeToRefs(faqStore);
/* List */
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
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const { handleSubmit, errors, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      question: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      answer: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
    })
  ),
});
const { value: question } = useField<string>("question");
const { value: answer } = useField<string>("answer");

/* Methods */
const getCategory = async () => {
  useLoading(true);
  await faqStore.getCategoryById(route.params.id);
  useLoading(false);
};

const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  const formData = ref({
    question: values.question,
    answer: values.answer,
    categoryId: Number(route.params.id),
  });
  const response = await faqStore.createQuestion(formData.value);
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
  });
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="full-content">
      <div class="flex flex-column gap-2">
        <p class="h3-primary mb-3">{{ t("form.faq.title") }}</p>
        <p class="body-l-highlighted capitalize">
          {{ useSearchItemJson("name", categoryStore) }}
        </p>
      </div>
      <div class="flex flex-column gap-5 mt-5">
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
  </div>
</template>
<style scoped lang="scss">
.full-content {
  width: 100%;
  max-width: 700px;
  margin: 45px auto 0 auto;
}
</style>
