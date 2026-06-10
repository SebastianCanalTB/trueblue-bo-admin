<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { Status } from "~/interfaces/Enums.interface";
import type { InputFile } from "~/interfaces/Administrators.interface";
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
/* Store */
const popUpMessageStore = usePopUpMessageStore();
const {
  getPopMessage: popUpMessage,
  getAllFrequencies: listFrequencies,
  getAllModules: listModules,
} = storeToRefs(popUpMessageStore);
/* List */

const status = computed(() =>
  Object.entries(Status).map(([key, value]) => ({
    key: t(`table.enums.status.${key}`) || key,
    value,
  }))
);
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.emergentMessage"),
    url: localePath({ name: "advertisements", query: { tab: "1" } }),
  },
  {
    text: t("breadcrumb.editMessage"),
    url: route.fullPath,
  },
]);
/* Variables */
const currentStatus = ref("active");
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
      hasAnAccount: z.boolean({ message: t("rule.validation.requireForm") }),
      message: z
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
          if (hasAnAccount.value) {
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
          if (hasAnAccount.value) {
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
          .superRefine((val, ctx) => {
            if (frontPage.value === false) {
              if (!val) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: `${t("rule.validation.requireForm")}`,
                });
                return;
              }
            }
          }),
      ]),
    })
  ),
});

const { value: frontPage } = useField<boolean>("frontPage");
const { value: hasAnAccount } = useField<boolean>("hasAnAccount");
const { value: image } = useField<InputFile>("image");
const { value: message } = useField<string | null>("message");
const { value: title } = useField<string | null>("title");
const { value: module } = useField<string | null>("module");
const { value: link } = useField<string | null>("link");
const { value: label } = useField<string | null>("label");
const { value: frequency } = useField<number | null>("frequency");

/* Methods */

const setInformation = () => {
  resetForm({
    values: {
      title: useSearchItemJson("title", popUpMessage.value),
      message: useSearchItemJson("message", popUpMessage.value),
      hasAnAccount: useSearchItemJson("hasAnAccount", popUpMessage.value),
      frontPage: useSearchItemJson("frontPage", popUpMessage.value),
      link: useSearchItemJson("link", popUpMessage.value),
      label: useSearchItemJson("label", popUpMessage.value),
      image: useSearchItemJson("image", popUpMessage.value),
      frequency: useSearchItemJson("frequency", popUpMessage.value),
      module: useSearchItemJson("module", popUpMessage.value),
    },
  });
};

const getInformation = async () => {
  useLoading(true);
  await popUpMessageStore.getPopUpMessageById(route.params.id);
  await popUpMessageStore.getModules();
  await popUpMessageStore.getFrequencies();
  currentStatus.value = popUpMessage.value.status;
  useLoading(false);
};

const previewUrl = computed(() => {
  if (image.value && !image.value?.file && !image.value?.file) {
    return useSearchItemJson("image", popUpMessage.value);
  }
  if (image.value?.image) {
    return image.value.image;
  } else if (image.value?.file) {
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

const changeStatus = async ($event: Event) => {
  useLoading(true);
  const form = {
    status: String($event),
  };
  const response = await popUpMessageStore.changeStatus(
    route.params.id,
    form.status
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    await getInformation();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};

const onSubmit = handleSubmit(async (values) => {
  useLoading(true);
  const sendData = ref({
    title: values.title,
    message: values.message,
    hasAnAccount: values.hasAnAccount,
    frontPage: values.frontPage,
    label: values.hasAnAccount === true ? values.label : "",
    link: values.hasAnAccount === true ? values.link : "",
    frequency: values.frequency,
    module: values.module,
  });

  if (values.frontPage) {
    if (values.image) {
      if (!!values.image?.file) {
        sendData.value.image = values.image?.file;
      }
    }
  } else {
    sendData.value.image = null;
  }

  /* if (values.frontPage && values.image?.file) {
    sendData.value.image = values.image.file;
  } */
  const response = await popUpMessageStore.updatePopUpMessage(
    sendData.value,
    route.params.id
  );
  if (response.code === 100 && response.status) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(localePath({ name: "banners", query: { tab: "1" } }));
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
    setInformation();
  });
});
</script>

<template>
  <div class="content-page mx-4">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="create-emergent-message-component">
      <div class="full-content">
        <div class="flex flex-column gap-2 mt-6">
          <h2 class="h3-primary">{{ t("banners.editPopUp") }}</h2>
          <GeneralDetailStatus
            class="mt-2"
            :currentStatus="currentStatus"
            :options="status"
            @change-status="changeStatus"
          />
        </div>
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
                <div
                  v-if="image || !!useSearchItemJson('image', image)"
                  class="file"
                >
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
                v-model="message"
                rows="8"
                style="resize: none"
                maxlength="150"
                :placeholder="t('form.products.description.placeholder')"
              />
              <div class="w-full flex justify-content-between">
                <GeneralInputError class="w-full" :error="errors['message']" />

                <span class="body-s-gray w-full flex justify-content-end">
                  {{ message ? message.length : "0" }}/150</span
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
                  v-model="hasAnAccount"
                  name="allowedRedirection"
                  class="content"
                  :invalid="!!errors['hasAnAccount']"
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
              v-if="hasAnAccount === true || hasAnAccount === undefined"
              class="general-input form"
            >
              <InputText v-model="link" type="text" placeholder="https://" />
              <GeneralInputError :error="errors['link']" />
            </span>
            <span
              v-if="hasAnAccount === true || hasAnAccount === undefined"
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
            :class="{ 'change-card': !frontPage || !hasAnAccount }"
          >
            <template v-if="frontPage" #header>
              <div
                class="background-message"
                :style="{
                  'background-image': `url(${previewUrl})`,
                  'background-color': 'white',
                  width: '357px',
                }"
              >
                <div class="w-full flex justify-content-end p-2">
                  <img
                    src="public/icons/form/ic_close_prev.svg"
                    alt="ic_close_prev"
                  />
                </div>
                <div v-if="!previewUrl" class="preview-image-placeholder">
                  <img src="/icons/form/ic_image_fill.svg" alt="ic_image" />
                  <div class="preview-placeholder-text">
                    {{ t("banners.prev.front") }}
                  </div>
                </div>
              </div>
            </template>

            <template #content>
              <div v-if="!frontPage" class="w-full flex justify-content-end">
                <img
                  src="public/icons/form/ic_close_prev.svg"
                  alt="ic_close_prev"
                />
              </div>
              <p class="body-l-highlighted">
                {{ title || `[${t("banners.prev.titlePrev")}]` }}
              </p>
              <p class="body-s-black">
                {{ message || t("banners.prev.message") }}
              </p>
            </template>

            <template v-if="hasAnAccount" #footer>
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
