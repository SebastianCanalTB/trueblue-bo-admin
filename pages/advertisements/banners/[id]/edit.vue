<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const localePath = useLocalePath();

const bannerStore = useBannerStore();
const { getBanner: bannerById } = storeToRefs(bannerStore);
/* List */
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.banners"),
    url: localePath({ name: "advertisements" }),
  },
  {
    text: t("breadcrumb.newBanner"),
    url: route.fullPath,
  },
]);
/* Variables */
const fileRef = ref();
const openFile = () => {
  if (fileRef.value) {
    fileRef.value.openFile();
  }
};
const { handleSubmit, errors, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      allowedRedirection: z.boolean().default(false),
      link: z
        .string()
        .nullable()
        .optional()
        .superRefine((val, ctx) => {
          if (allowedRedirection.value) {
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
      banner: z.union([
        z.object({
          file: z.instanceof(File, {
            message: t("rule.validation.requireForm"),
          }),
        }),
        z.string().min(1, {
          message: t("rule.validation.requireForm"),
        }),
      ]),
    })
  ),
  validateOnMount: false,
});
const { value: banner } = useField<InputFile>("banner");
const { value: allowedRedirection } = useField<string>("allowedRedirection");
const { value: link } = useField<string>("link");

const setInformation = () => {
  resetForm({
    values: {
      banner: useSearchItemJson("image", bannerById.value),
      allowedRedirection: useSearchItemJson("redirection", bannerById.value),
      link: useSearchItemJson("link", bannerById.value),
    },
  });
};
const previewUrl = computed(() => {
  if (banner.value?.image) {
    return banner.value.image;
  } else if (banner.value?.file) {
    return URL.createObjectURL(banner.value.file);
  }
  return useSearchItemJson("image", bannerById.value);
});

const onSubmit = handleSubmit(async (values: any) => {
  const formData = {
    module: useSearchItemJson("module", bannerById.value),
    image: values.banner.file ?? useSearchItemJson("image", bannerById.value),
    redirection: values.allowedRedirection,
    link: values.allowedRedirection === true ? values.link : "",
  };
  const response = await bannerStore.updateBanner(formData, route.params.id);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(localePath({ name: "advertisements" }));
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  console.log("formData", formData);
});
const getBanner = async () => {
  useLoading(true);
  await bannerStore.getDetailBanner(route.params.id);
  useLoading(false);
};
const generatePreviewData = () => {
  let bannerUrl = banner.value;

  if (banner.value?.file instanceof File) {
    bannerUrl = URL.createObjectURL(banner.value.file);
  }

  const previewData = {
    banner: bannerUrl,
  };

  console.log(previewData);

  sessionStorage.setItem("bannerPreviewData", JSON.stringify(previewData));

  return previewData;
};

// Función auxiliar para limpiar URLs temporales cuando ya no se necesiten
const cleanupBannerUrl = (url) => {
  if (url && url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
};

const openPreview = () => {
  // Generar y guardar datos de preview
  generatePreviewData();

  // Abrir en nueva ventana/tab la ruta de preview
  router.push(
    localePath({
      name: "advertisements-banners-id-preview",
      params: { id: route.params.id },
      query: { preview: "true", t: Date.now() },
    })
  );
};

onMounted(() => {
  nextTick(async () => {
    await getBanner();
    setInformation();
  });
});
</script>
<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <section class="create-banner-page">
      <div class="flex flex-column gap-3">
        <h2 class="h3-primary text-start mb-3">
          {{ useSearchItemJson("module", bannerById) }}
        </h2>
        <div>
          <label class="body-s-highlighted" for="coverImage">
            {{ $t("form.bannersAndMessages.content") }}</label
          >
          <span id="inputForUploadImage-dropzone">
            <GeneralFilePicker
              v-model="banner"
              ref="fileRef"
              style="display: none"
              :dropzone="true"
              :crooper="false"
              :extension="{
                validate: true,
                regex: /\.(jpg|png|jpeg|mp4)$/i,
                message: t('uploadDocument.ruleExtension'),
                input: 'image/png, image/jpeg, image/jpg, video/mp4',
              }"
              :size="{
                validate: true,
                size: 20000000,
                message: t('rule.validation.maxcsv'),
              }"
            />
            <div v-if="banner">
              <div class="file">
                <video
                  v-if="
                    (banner.file && !banner.image) ||
                    useSearchItemJson('image', bannerById).includes('mp4')
                  "
                  :src="previewUrl"
                  controls
                  :loop="true"
                ></video>
                <img
                  v-else
                  class="image"
                  :src="previewUrl"
                  alt="Vista previa"
                />
              </div>
              <p
                class="body-m-highlighted color-app-secondary cursor-pointer flex justify-content-end gap-2"
                @click="openFile()"
              >
                <img
                  src="/icons/form/ic_change_update.svg"
                  alt="ic_change_update"
                />
                {{ t("uploadDocument.replaceFile") }}
              </p>
            </div>
            <div
              v-else
              class="select-document"
              style="height: 175px; width: 512px"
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
                <p class="rule">{{ t("uploadDocument.imageRule") }}</p>
              </div>
            </div>

            <GeneralInputError :error="errors['banner']" />
          </span>
        </div>
        <span class="general-radioButton form mt-3">
          <label for="type">{{
            t("form.bannersAndMessages.redirection")
          }}</label>
          <RadioButtonGroup
            v-model="allowedRedirection"
            name="allowedRedirection"
            class="content"
          >
            <div class="flex items-center gap-2">
              <RadioButton
                inputId="true"
                :name="t('table.enums.decision.yes')"
                :value="true"
                :invalid="!!errors['allowedRedirection']"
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
                :invalid="!!errors['allowedRedirection']"
              />
              <label :for="t('table.enums.decision.no')">{{
                t("table.enums.decision.no")
              }}</label>
            </div>
          </RadioButtonGroup>
        </span>
        <span
          class="general-input form"
          :class="{ disabled: !allowedRedirection }"
        >
          <label for="shipping">{{ t("form.bannersAndMessages.url") }}</label>
          <InputText
            v-model="link"
            type="text"
            placeholder="https://"
            :disabled="!allowedRedirection"
          />
          <GeneralInputError v-if="meta.touched" :error="errors['link']" />
        </span>
        <!-- <span class="btn-prev" @click="openPreview()">
          <p>{{ t("button.preview") }}</p>
          <img src="/icons/general/ic_prev.svg" alt="ic_prev" />
        </span> -->
        <div class="action-buttons-create-banner">
          <Button
            class="app-general-button app-btn-cancel"
            :label="t('button.cancel')"
            @click="router.push(localePath({ name: 'advertisements' }))"
          />
          <Button
            type="submit"
            class="app-general-button app-btn-primary px-5"
            :label="t('button.save')"
            @click="onSubmit()"
          />
        </div>
      </div>
    </section>
  </div>
</template>
<style scoped lang="scss">
.create-banner-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 54px;
  .btn-prev {
    cursor: pointer;
    width: 100%;
    display: flex;
    justify-content: end;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
    p {
      font-family: "heading-pro-treble-regular";
      font-size: 14px;
      line-height: 19px;
      font-style: normal;
      font-weight: normal;
      color: $secondary;
      margin: 0;
    }
  }
  .file {
    border-radius: 6px;
    background-color: $color-white;
    box-shadow: 0px 3px 6px #0000001a;
    height: 190px;
    margin: 10px 0;
    img,
    video {
      width: 512px;
      height: 190px;
      border-radius: 6px;
      object-fit: fill;
    }
  }
  .action-buttons-create-banner {
    display: flex;
    justify-content: end;
    gap: 25px;
    margin-top: 2rem;
  }
}
</style>
