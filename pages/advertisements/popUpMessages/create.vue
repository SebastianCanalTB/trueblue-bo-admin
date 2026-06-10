<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import type { InputFile } from "~/interfaces/Administrators.interface";
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
/* Store */
const popUpMessageStore = usePopUpMessageStore();
const { getAllFrequencies: listFrequencies, getAllModules: listModules } =
  storeToRefs(popUpMessageStore);
/* List */
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.emergentMessage"),
    url: localePath({ name: "advertisements", query: { tab: "1" } }),
  },
  {
    text: t("breadcrumb.newMessage"),
    url: route.fullPath,
  },
]);
/* Variables */
const fileRef = ref();
const imagePreview = ref<string>("");

const { handleSubmit, errors, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      frequency: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      module: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      frontPage: z.boolean({ message: t("rule.validation.requireForm") }),
      hasCta: z.boolean({ message: t("rule.validation.requireForm") }),
      description: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") })
        .max(150, {
          message: t("rule.validation.value.max", { data: "150" }),
        }),
      title: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") })
        .max(100, {
          message: t("rule.validation.value.max", { data: "100" }),
        }),
      label: z
        .string()
        .nullable()
        .optional()
        .superRefine((val, ctx) => {
          if (hasCta.value || hasCta.value === undefined) {
            if (!val) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: t("rule.validation.requireForm"),
              });
              return;
            }
          }
        }),
      link: z
        .string()
        .nullable()
        .optional()
        .superRefine((val, ctx) => {
          if (hasCta.value || hasCta.value === undefined) {
            if (!val) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: t("rule.validation.requireForm"),
              });
              return;
            }
            try {
              new URL(val);
            } catch {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: t("rule.validation.invalidUrl"),
              });
            }
          }
        }),
      image: z.union([
        z.object({
          file: z.union([
            z.undefined(),
            z.string(),
            z
              .instanceof(File, { message: t("rule.validation.require") })
              .optional(),
          ]),
          image: z
            .string({ message: `${t("rule.validation.requireForm")}` })
            .nullable()
            .optional(),
        }),
        z
          .string({ message: `${t("rule.validation.requireForm")}` })
          .nullable()
          .optional()
          .refine((val) => frontPage.value === false || Number(val) >= 1, {
            message: `${t("rule.validation.requireForm")}`,
          }),
      ]),
    })
  ),
});
const { value: frontPage } = useField<boolean>("frontPage");
const { value: hasCta } = useField<boolean>("hasCta");
const { value: image } = useField<InputFile>("image");
const { value: description } = useField<string | null>("description");
const { value: title } = useField<string | null>("title");
const { value: module } = useField<string | null>("module");
const { value: link } = useField<string | null>("link");
const { value: label } = useField<string | null>("label");
const { value: frequency } = useField<number | null>("frequency");

/* Methods */

const getInformation = async () => {
  useLoading(true);
  await popUpMessageStore.getModules();
  await popUpMessageStore.getFrequencies();
  useLoading(false);
};

const previewUrl = computed(() => {
  if (image.value && !image.value?.file && !image.value?.file) {
    return image.value;
  }
  if (!!image.value?.image) {
    return image.value.image;
  }
  if (!!image.value?.file) {
    return URL.createObjectURL(image.value.file);
  }
  return image.value;
});

const openFile = () => {
  if (fileRef.value) {
    fileRef.value.openFile();
  }
};
const updateImagePreview = (file: File) => {
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  } else {
    imagePreview.value = "";
  }
};
const onSubmit = handleSubmit(async (values) => {
  useLoading(true);
  const sendData = ref({
    ...values,
    message: values.description,
    hasAnAccount: values.hasCta,
    image:
      typeof values.image === "object" && values.image && frontPage.value
        ? values.image.file
        : null,
    label: values.label ? values.label : "",
    link: values.link ? values.link : "",
  });
  const response = await popUpMessageStore.createPopUpMessageList(
    sendData.value
  );
  if (response.code === 100 && response.status) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(localePath({ name: "advertisements", query: { tab: "1" } }));
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
});
watch(
  () => image.value,
  (newVal) => {
    if (newVal) {
      if (newVal.file && newVal.file instanceof File) {
        updateImagePreview(newVal.file);
      } else if (newVal.image && typeof newVal.image === "string") {
        imagePreview.value = newVal.image;
      } else if (newVal.image === "" || newVal.file === "") {
        imagePreview.value = "";
      }
    } else {
      imagePreview.value = "";
    }
  },
  { deep: true }
);
onMounted(() => {
  nextTick(async () => {
    await getInformation();
  });
});
</script>

<template>
  <div class="content-page mx-4">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="create-emergent-message-component">
      <div class="full-content">
        <h2 class="h3-primary mt-6">{{ t("banners.titlePopUp") }}</h2>
        <section class="container-form">
          <div class="form-group">
            <span class="general-radioButton form">
              <label for="type">{{
                t("form.bannersAndMessages.hasPortrait")
              }}</label>
              <div class="content">
                <RadioButtonGroup
                  v-model="frontPage"
                  name="allowedRedirection"
                  class="content"
                  :invalid="!!errors['frontPage']"
                >
                  <div class="flex items-center gap-2">
                    <RadioButton
                      inputId="true"
                      :name="t('table.enums.decision.yes')"
                      :value="true"
                    />
                    <label :for="t('table.enums.decision.yes')">{{
                      t("table.enums.decision.yes")
                    }}</label>
                  </div>
                  <div class="flex items-center gap-2">
                    <RadioButton
                      inputId="false"
                      :name="t('table.enums.decision.no')"
                      :value="false"
                    />
                    <label :for="t('table.enums.decision.no')">{{
                      t("table.enums.decision.no")
                    }}</label>
                  </div>
                </RadioButtonGroup>
              </div>
            </span>
            <span v-if="frontPage === true || frontPage === undefined">
              <span id="inputForUploadImage-dropzone">
                <GeneralFilePicker
                  v-model="image"
                  ref="fileRef"
                  style="display: none"
                  :dropzone="true"
                  :crooper="true"
                  :crooper-option="{
                    stencilProps: {
                      width: 500,
                      height: 500,
                      handlers: {
                        eastNorth: true,
                        north: false,
                        westNorth: true,
                        west: false,
                        westSouth: true,
                        south: false,
                        eastSouth: true,
                        east: false,
                      },
                    },
                  }"
                />
                <div v-if="!!useSearchItemJson('file', image)" class="file">
                  <img class="image" :src="previewUrl" alt="Vista previa" />
                  <div
                    style="
                      height: 20px;
                      display: flex;
                      align-items: center;
                      gap: 5px;
                    "
                  >
                    <Button
                      class="app-general-button app-btn-secondary p-0"
                      @click="openFile()"
                    >
                      <img
                        src="/icons/form/ic_change_update_dark.svg"
                        alt="ic_change_update"
                        class="replace-img"
                      />
                      {{ t("uploadDocument.replaceFile") }}
                    </Button>
                  </div>
                </div>
                <div
                  v-else
                  class="select-document mt-0"
                  style="height: 107px"
                  @click="openFile()"
                >
                  <img src="/icons/form/ic_image_fill.svg" alt="ic_image" />
                  <div class="text-center">
                    <p class="body-s-highlighted">
                      {{ t("uploadDocument.drag") }}
                      <span class="body-s-highlighted color-app-secondary">{{
                        t("uploadDocument.examine")
                      }}</span>
                    </p>
                    <p class="rule">{{ t("uploadDocument.onlyJpgPng") }}</p>
                  </div>
                </div>
                <GeneralInputError
                  v-if="meta.touched"
                  :error="errors['image']"
                />
              </span>
            </span>
            <span class="general-input form">
              <label for="shipping">{{
                t("form.bannersAndMessages.title")
              }}</label>
              <InputText
                v-model="title"
                type="text"
                :placeholder="t('status.placeholder')"
              />
              <GeneralInputError :error="errors['title']" />
            </span>
            <span class="general-textarea form">
              <label for="description">{{
                t("form.products.description.label")
              }}</label>
              <Textarea
                v-model="description"
                rows="8"
                style="resize: none"
                maxlength="150"
                :placeholder="t('form.products.description.placeholder')"
              />
              <div class="w-full flex justify-content-between">
                <GeneralInputError
                  class="w-full"
                  :error="errors['description']"
                />

                <span class="body-s-gray w-full flex justify-content-end">
                  {{ description ? description.length : "0" }}/150</span
                >
              </div>
            </span>
          </div>
          <div class="form-group">
            <span class="general-dropdown form">
              <label for="frequency">{{ t("plan.editPets.frequency") }}</label>
              <Select
                v-model="frequency"
                option-value="name"
                option-label="name"
                placeholder="Selecciona"
                :options="[...listFrequencies]"
                size="large"
              >
                <template #dropdownicon>
                  <i
                    class="pi pi-angle-down"
                    style="font-size: 15px; color: #8ba0c9; font-weight: normal"
                  ></i>
                </template>
                <template #option="slotProps">
                  <span class="selected-option">
                    {{ slotProps.option.name }}
                  </span>
                </template>
              </Select>
              <GeneralInputError :error="errors['frequency']" />
            </span>
            <span class="general-dropdown form">
              <label for="frequency">{{
                t("form.bannersAndMessages.module")
              }}</label>
              <Select
                v-model="module"
                option-value="name"
                option-label="name"
                placeholder="Selecciona"
                :options="[...listModules]"
                size="large"
              >
                <template #dropdownicon>
                  <i
                    class="pi pi-angle-down"
                    style="font-size: 15px; color: #8ba0c9; font-weight: normal"
                  ></i>
                </template>
                <template #option="slotProps">
                  <span class="selected-option">
                    {{ slotProps.option.name }}
                  </span>
                </template>
              </Select>
              <GeneralInputError :error="errors['frequency']" />
            </span>
            <span class="general-radioButton form">
              <label for="type">{{
                t("form.bannersAndMessages.hasCTA")
              }}</label>
              <div class="content">
                <RadioButtonGroup
                  v-model="hasCta"
                  name="allowedRedirection"
                  class="content"
                  :invalid="!!errors['hasCta']"
                >
                  <div class="flex items-center gap-2">
                    <RadioButton
                      inputId="true"
                      :name="t('table.enums.decision.yes')"
                      :value="true"
                    />
                    <label :for="t('table.enums.decision.yes')">{{
                      t("table.enums.decision.yes")
                    }}</label>
                  </div>
                  <div class="flex items-center gap-2">
                    <RadioButton
                      inputId="false"
                      :name="t('table.enums.decision.no')"
                      :value="false"
                    />
                    <label :for="t('table.enums.decision.no')">{{
                      t("table.enums.decision.no")
                    }}</label>
                  </div>
                </RadioButtonGroup>
              </div>
            </span>
            <span
              v-if="hasCta === true || hasCta === undefined"
              class="general-input form"
            >
              <InputText v-model="link" type="text" placeholder="https://" />
              <GeneralInputError :error="errors['link']" />
            </span>
            <span
              v-if="hasCta === true || hasCta === undefined"
              class="general-input form"
            >
              <label for="label">{{
                t("form.bannersAndMessages.label")
              }}</label>
              <InputText v-model="label" type="text" placeholder="Saber más" />
              <GeneralInputError :error="errors['label']" />
            </span>
            <div class="action-buttons-create-messages">
              <Button
                class="app-general-button app-btn-cancel"
                type="button"
                :label="$t('button.cancel')"
                @click="
                  router.push(
                    localePath({ name: 'advertisements', query: { tab: '1' } })
                  )
                "
              />
              <Button
                type="submit"
                class="app-general-button app-btn-primary px-5"
                :label="$t('button.save')"
                @click="onSubmit"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
    <section class="general-summary preview">
      <div class="preview-information">
        <p class="body-s-highlighted mt-8">{{ t("banners.prev.title") }}</p>

        <div class="preview-card-container banner">
          <Card
            class="preview-card"
            :class="{ 'change-card': frontPage === false || hasCta === false }"
          >
            <template v-if="frontPage || frontPage === undefined" #header>
              <div
                class="background-message"
                :style="{
                  ...(!!image?.file && {
                    'background-image': `url(${previewUrl})`,
                    'background-color': 'white',
                  }),
                  width: '357px',
                }"
              >
                <div class="w-full flex justify-content-end p-2">
                  <img
                    src="public/icons/form/ic_close_prev.svg"
                    alt="ic_close_prev"
                  />
                </div>
                <div v-if="!image?.file" class="preview-image-placeholder">
                  <img src="/icons/form/ic_image_fill.svg" alt="ic_image" />
                  <div class="preview-placeholder-text">
                    {{ t("banners.prev.front") }}
                  </div>
                </div>
              </div>
            </template>

            <template #content>
              <div
                v-if="frontPage === false"
                class="w-full flex justify-content-end"
              >
                <img
                  src="public/icons/form/ic_close_prev.svg"
                  alt="ic_close_prev"
                />
              </div>
              <p class="body-l-highlighted">
                {{ title || `[${t("banners.prev.titlePrev")}]` }}
              </p>
              <p class="body-s-black">
                {{ description || t("banners.prev.message") }}
              </p>
            </template>

            <template v-if="hasCta || hasCta === undefined" #footer>
              <Button
                type="button"
                class="app-general-button app-btn-primary w-11"
                :label="label || $t('form.bannersAndMessages.cta')"
              />
            </template>
          </Card>
        </div>
      </div>
    </section>
  </div>
</template>
<style scoped lang="scss">
.create-emergent-message-component {
  margin-right: 425px;
  .full-content {
    width: 100%;
    max-width: 1000px;
    margin: 0 auto;
    .container-form {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 70px;
      margin-top: 42px;
      .form-group {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }
    }
  }
  .file {
    width: 222px;
    border-radius: 16px;
    background-color: transparent;
    display: flex;
    flex-direction: column;
    justify-content: start;
    gap: 10px;

    img {
      width: 222px;
      height: 114px;
      border-radius: 16px;
    }

    .replace-img {
      width: 16px;
      height: 16px;
    }
  }

  .action-buttons-create-messages {
    display: flex;
    gap: 20px;
    margin-left: auto;
    margin-top: 20px;
  }

  .lable-texts {
    color: #1a1a29;
    font-family: "heading-pro-treble-bold";
    font-size: 12px;
  }

  .preview-message-information {
    width: 30%;
    position: fixed;
    right: 0;
    height: 100%;
    top: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background-color: $color-white;

    &.edit-preview {
      position: absolute;
      top: auto;
      display: flex;
      justify-content: unset;
      transform: translate(0, -16px);
      right: -40px;
      padding: 20px;
      height: 100vh;
    }
  }

  .char-limit-reached {
    color: #ff5252 !important;
  }
}
</style>
