<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { Decision, Frequency, Status } from "~/interfaces/Enums.interface";
import type { InputFile } from "~/interfaces/Administrators.interface";
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const currentStatus = ref("active");
const fileRef = ref();
const photoPreview = ref<string>("");
const charCount = ref(0);
const props = defineProps({
  messageInformation: {
    type: Object,
    required: false,
  },
});
const yesNoOptions = Object.entries(Decision).map(([key, value]) => ({
  key: t(`table.enums.decision.${key}`) || key,
  value,
}));
const frequencyOptions = Object.entries(Frequency).map(([key, value]) => ({
  key: t(`table.enums.frequency.${key}`) || key,
  value,
}));
const status = computed(() =>
  Object.entries(Status).map(([key, value]) => ({
    key: t(`table.enums.status.${key}`) || key,
    value,
  }))
);
const changeStatus = (status: string) => {
  currentStatus.value = status;
};
const { handleSubmit, errors, meta } = useForm({
  validationSchema: toTypedSchema(
    z
      .object({
        link: z.string().optional(),
        frequency: z
          .string({ message: t("rule.validation.requireForm") })
          .min(1, { message: t("rule.validation.requireForm") }),
        module: z
          .string({ message: t("rule.validation.requireForm") })
          .min(1, { message: t("rule.validation.requireForm") }),
        yesNoImage: z
          .string({ message: t("rule.validation.requireForm") })
          .min(1, { message: t("rule.validation.requireForm") }),
        yesNoCta: z
          .string({ message: t("rule.validation.requireForm") })
          .min(1, { message: t("rule.validation.requireForm") }),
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
        label: z.string().optional(),
        photo: z
          .object({
            image: z.string().optional(),
            file: z.instanceof(File).nullable().optional(),
          })
          .optional(),
      })
      .superRefine((data, ctx) => {
        if (data.yesNoImage === "yes") {
          if (!data.photo || !data.photo.image) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t("rule.validation.requireForm"),
              path: ["photo"],
            });
          }
        }
        if (data.yesNoCta === "yes") {
          if (!data.link || data.link.trim() === "") {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t("rule.validation.requireForm"),
              path: ["link"],
            });
          }
          if (!data.label || data.label.trim() === "") {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t("rule.validation.requireForm"),
              path: ["label"],
            });
          }
        }
      })
  ),
});
const { value: yesNoImage } = useField<string>("yesNoImage");
const { value: yesNoCta } = useField<string>("yesNoCta");
const { value: photo } = useField<InputFile>("photo");
const { value: description } = useField<string | null>("description");
const { value: title } = useField<string | null>("title");
const { value: module } = useField<string | null>("module");
const { value: link } = useField<string | null>("link");
const { value: label } = useField<string | null>("label");
const { value: frequency } = useField<number | null>("frequency");
const previewUrl = computed(() => {
  if (photo.value?.image) {
    return photo.value.image;
  } else if (photo.value?.file) {
    return URL.createObjectURL(photo.value.file);
  }
  return "/icons/form/ic_document.svg";
});
const updateCharCount = () => {
  charCount.value = description.value ? description.value.length : 0;
};
const openFile = () => {
  if (fileRef.value) {
    fileRef.value.openFile();
  }
};
const updatePhotoPreview = (file: File) => {
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      photoPreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  } else {
    photoPreview.value = "";
  }
};
const onSubmit = handleSubmit(async (values) => {
  const formData = values;
  console.log("formData", formData);
  router.push(localePath({ name: "banners", query: { tab: "1" } }));
});
watch(
  () => photo.value,
  (newVal) => {
    if (newVal) {
      console.log(newVal);

      if (newVal.file && newVal.file instanceof File) {
        updatePhotoPreview(newVal.file);
      } else if (newVal.image && typeof newVal.image === "string") {
        photoPreview.value = newVal.image;
      } else if (newVal.image === "" || newVal.file === "") {
        photoPreview.value = "";
      }
    } else {
      photoPreview.value = "";
    }
  },
  { deep: true }
);
onMounted(() => {
  nextTick(async () => {
    useLoading(true);

    if (route.params.id) {
      yesNoImage.value = props.messageInformation.yesNoImage;
      yesNoCta.value = props.messageInformation.yesNoCta;
      photoPreview.value = props.messageInformation.photo;
      description.value = props.messageInformation.description;
      title.value = props.messageInformation.title;
      link.value = props.messageInformation.link;
      label.value = props.messageInformation.label;
      frequency.value = props.messageInformation.frequency;
      module.value = props.messageInformation.module;
      if (props.messageInformation.photo) {
        photo.value = {
          image: props.messageInformation.photo,
          file: null,
        };
      } else {
        photo.value = {
          image: "",
          file: null,
        };
      }
    }

    useLoading(false);
    updateCharCount();
  });
});
</script>

<template>
  <div class="create-emergent-message-component">
    <div class="full-content">
      <div class="flex flex-column gap-2 mt-6">
        <h2 class="h3-primary">Nuevo mensaje emergente</h2>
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
              <div
                v-for="option in yesNoOptions"
                :key="option.key"
                class="flex items-center gap-2"
              >
                <RadioButton
                  v-model="yesNoImage"
                  :inputId="option.key"
                  name="dynamic"
                  :value="option.value"
                  @change="resetValue"
                  :invalid="errors['yesNoImage']"
                />
                <label :for="option.key">{{ option.key }}</label>
              </div>
            </div>
            <GeneralInputError :error="errors['yesNoImage']" />
          </span>
          <span v-if="yesNoImage !== 'no'">
            <span id="inputForUploadImage-dropzone">
              <GeneralFilePicker
                v-model="photo"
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
                v-if="!photo || !photo.image"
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
              <div v-else class="file">
                <img class="image" :src="previewUrl" alt="Vista previa" />
                <div
                  style="
                    height: 20px;
                    dipslay: flex;
                    align-items: center;
                    gap: 5px;
                  "
                >
                  <Button
                    class="app-general-button app-btn-secondary p-0"
                    @click="openFile()"
                  >
                    <img
                      src="/icons/form/ic_change_update.svg"
                      alt="ic_change_update"
                      class="replace-img"
                    />
                    {{ t("uploadDocument.replaceFile") }}
                  </Button>
                </div>
              </div>
              <GeneralInputError
                v-if="errors.photo"
                :error="
                  errors['photo'] !== 'Este campo es necesario para continuar'
                    ? $t('rule.validation.requireForm')
                    : errors['photo']
                "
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
              t("form.products.description.lable")
            }}</label>
            <Textarea
              v-model="description"
              rows="8"
              style="resize: none"
              maxlength="150"
              :placeholder="t('form.products.description.placeholder')"
              @input="updateCharCount"
            />
            <div class="flex justify-content-between align-items-center">
              <div>
                <GeneralInputError :error="errors['description']" />
              </div>
              <p
                :class="{ 'char-limit-reached': charCount >= 150 }"
                style="font-size: 12px; color: #8ba0c9"
              >
                {{ charCount }}/150
              </p>
            </div>
          </span>
        </div>
        <div class="form-group">
          <span class="general-dropdown form">
            <label for="frequency">{{ t("plan.editPets.frequency") }}</label>
            <Select
              v-model="frequency"
              option-value="value"
              option-label="key"
              placeholder="Selecciona"
              :options="[...frequencyOptions]"
              size="large"
            />
            <GeneralInputError :error="errors['frequency']" />
          </span>
          <span class="general-dropdown form">
            <label for="frequency">{{
              t("form.bannersAndMessages.module")
            }}</label>
            <Select
              v-model="module"
              option-value="value"
              option-label="key"
              placeholder="Selecciona"
              :options="[...frequencyOptions]"
              size="large"
            />
            <GeneralInputError :error="errors['frequency']" />
          </span>
          <span class="general-radioButton form">
            <label for="type">{{ t("form.bannersAndMessages.hasCTA") }}</label>
            <div class="content">
              <div
                v-for="option in yesNoOptions"
                :key="option.key"
                class="flex items-center gap-2"
              >
                <RadioButton
                  v-model="yesNoCta"
                  :inputId="option.key"
                  name="dynamic"
                  :value="option.value"
                  @change="resetValue"
                  :invalid="errors['yesNoSelection']"
                />
                <label :for="option.key">{{ option.key }}</label>
              </div>
            </div>
            <GeneralInputError :error="errors['yesNoCta']" />
          </span>
          <span v-if="yesNoCta !== 'no'" class="general-input form">
            <InputText v-model="link" type="text" placeholder="https://" />
            <GeneralInputError :error="errors['link']" />
          </span>
          <span v-if="yesNoCta !== 'no'" class="general-input form">
            <label for="label">{{ t("form.bannersAndMessages.label") }}</label>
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
                  localePath({ name: 'banners', query: { tab: '1' } })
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
      <p class="body-s-highlighted mt-8">Previsualización</p>
      <div class="preview-card-container banner">
        <Card class="preview-card">
          <template v-if="yesNoImage !== 'no'" #header>
            <div class="preview-image-wrapper">
              <img
                v-if="photoPreview"
                :src="photoPreview"
                alt="product_photo"
                class="preview-image"
              />
              <div v-else class="preview-image-placeholder">
                <img src="/icons/form/ic_image_fill.svg" alt="ic_image" />
                <div class="preview-placeholder-text">Portada</div>
              </div>
            </div>
          </template>

          <template #content>
            <p class="body-l-highlighted">{{ title || "[Titulo]" }}</p>
            <p class="body-s-black">
              {{ description || "Mensaje" }}
            </p>
          </template>

          <template v-if="yesNoCta !== 'no'" #footer>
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
