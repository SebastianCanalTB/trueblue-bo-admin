<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import type { InputFile } from "~/interfaces/Administrators.interface";
const props = defineProps({
  productInformation: {
    type: Object,
    required: false,
  },
});
const emit = defineEmits(["nextStep", "previousStep"]);
const { t } = useI18n();
const productsStore = useProductsStore();
const route = useRoute();
const photoUrl = ref<string>("");
const refCoverImage = ref();
const refSecondImage = ref();

const charCount = ref(0);
const photoPreview = ref<string>("");
const complementaryFotoPreview = ref<string>("");
const selectedProduct = ref(false);
const { handleSubmit, errors, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      name: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      description: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") })
        .max(100, {
          message: t("rule.validation.value.max", { data: "100" }),
        }),
      amount: z
        .number({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      petCategory: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      coverImage: z
        .object(
          {
            image: z.string({ message: t("rule.validation.requireForm") }),
            file: z
              .instanceof(File, {
                message: t("rule.validation.requireForm"),
              })
              .nullable(),
          },
          { message: t("rule.validation.requireForm") }
        )
        .refine(
          (data: InputFile) => {
            return data?.image || (data?.file && data?.file?.size > 0);
          },
          {
            message: t("rule.validation.requireForm"),
          }
        ),
      secondImage: z
        .object(
          {
            image: z.string({ message: t("rule.validation.requireForm") }),
            file: z
              .instanceof(File, {
                message: t("rule.validation.requireForm"),
              })
              .nullable(),
          },
          { message: t("rule.validation.requireForm") }
        )
        .refine(
          (data: InputFile) => {
            return data?.image || (data?.file && data?.file?.size > 0);
          },
          {
            message: t("rule.validation.requireForm"),
          }
        ),
    })
  ),
  validateOnMount: false,
});

const { value: coverImage } = useField<InputFile>("coverImage");
const { value: secondImage } = useField<InputFile>("secondImage");
const { value: name } = useField<string | null>("name");
const { value: amount } = useField<string | null>("amount");
const { value: petCategory } = useField<string | null>("petCategory");
const { value: description } = useField<string | null>("description");
const petsOptions = [
  { label: "Cachorro", value: "cachorro" },
  { label: "Adulto", value: "adulto" },
];
const updateCharCount = () => {
  charCount.value = description.value ? description.value.length : 0;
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
const updateSecondaryPhotoPreview = (file: File) => {
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      complementaryFotoPreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  } else {
    complementaryFotoPreview.value = "";
  }
};
const displayName = computed(() => name.value || "[Nombre]");
const displayDescription = computed(() => description.value || "[Descripción]");
const onSubmit = handleSubmit(async (values: any) => {
  if (route.params.id) {
    useLoading(true);
    if (values.coverImage.file) {
      await productsStore.deleteImage({ flag: "product" }, route.params.id);
    }
    const sendData = {
      name: values.name,
      description: values.description,
      imageProduct: values.coverImage.file
        ? values.coverImage.file
        : values.coverImage.image,
      complementaryImage: values.secondImage.file
        ? values.secondImage.file
        : values.secondImage.image,
      ["amount(gr)"]: values.amount,
      typePet: values.petCategory,
    };

    const response = await productsStore.updateGeneralInformaion(
      sendData,
      route.params.id
    );
    if (response.status && response.code === 100) {
      useShowAlert({
        type: "success",
        message: response.message,
      });
      emit("nextStep", values);
    } else {
      useShowAlert({
        type: "error",
        message: response.message,
      });
    }
    useLoading(false);
  } else {
    emit("nextStep", values);
  }
});

defineExpose({
  onSubmit,
});
onMounted(() => {
  nextTick(async () => {
    useLoading(true);

    if (route.params.id) {
      photoUrl.value = props.productInformation.img;
      photoPreview.value = props.productInformation.img;
      name.value = props.productInformation.name;
      description.value = props.productInformation.description;
      amount.value = useSearchItemJson("amount(gr)", props.productInformation);
      petCategory.value = props.productInformation.petCategory;
      coverImage.value = {
        image: props.productInformation.img,
        file: null,
      };
      secondImage.value = {
        image: props.productInformation.complementaryImage,
        file: null,
      };
    }

    useLoading(false);
    updateCharCount();
  });
});
watch(
  () => coverImage.value,
  (newVal) => {
    if (newVal) {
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
watch(
  () => secondImage.value,
  (newVal) => {
    if (newVal) {
      if (newVal.file && newVal.file instanceof File) {
        updateSecondaryPhotoPreview(newVal.file);
      } else if (newVal.image && typeof newVal.image === "string") {
        complementaryFotoPreview.value = newVal.image;
      } else if (newVal.image === "" || newVal.file === "") {
        complementaryFotoPreview.value = "";
      }
    } else {
      complementaryFotoPreview.value = "";
    }
  },
  { deep: true }
);
</script>

<template>
  <div :class="{ 'container-product': route.params.id }">
    <div
      :class="
        route.params.id
          ? 'edit-general-information'
          : 'general-information-product'
      "
    >
      <div id="mashgdfs" :class="{ edit: route.params.id }">
        <p class="body-s-gray mb-4">
          {{ t("file.instruction") }}
        </p>
        <div class="flex col-12 p-0 justify-content-evenly">
          <div class="flex flex-column p-0">
            <label class="body-s-highlighted" for="coverImage">
              {{ $t("form.products.preview.presentationMessage") }}</label
            >
            <span class="general-picker my-3">
              <GeneralFilePicker
                :ref="(el) => (refCoverImage = el)"
                id="FrontImage-firstStep"
                v-model="coverImage"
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
              >
                <div
                  :class="{
                    'add-image-preview': coverImage?.image,
                    'container-image': !coverImage?.image,
                  }"
                  :style="{
                    width: '127px',
                    height: '127px',
                    'background-image': `url(${coverImage?.image})`,
                  }"
                >
                  <div v-if="!coverImage?.image" class="svg-container">
                    <img
                      src="/icons/general/ic_add_image_fill.svg"
                      alt="upload"
                      @click="
                        !coverImage?.image ? refCoverImage?.openFile() : ''
                      "
                    />
                  </div>
                  <div
                    v-if="coverImage?.image"
                    class="w-full flex flex-row-reverse"
                  >
                    <Button
                      class="app-general-button app-btn-secondary p-0 mt-2"
                      @click="coverImage = null"
                    >
                      <template #icon>
                        <img src="/icons/ic_delete_fill.svg" alt="delete" />
                      </template>
                    </Button>
                  </div>
                </div>
              </GeneralFilePicker>
            </span>
            <GeneralInputError
              v-if="meta.touched"
              :error="errors['coverImage']"
            />
          </div>
          <div class="flex flex-column p-0">
            <label class="body-s-highlighted" for="coverImage">
              {{ $t("form.products.preview.complementaryImage") }}</label
            >
            <span class="general-picker my-3">
              <GeneralFilePicker
                :ref="(el) => (refSecondImage = el)"
                id="FrontImage-secondImage"
                v-model="secondImage"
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
              >
                <div
                  :class="{
                    'add-image-preview': secondImage?.image,
                    'container-image': !secondImage?.image,
                  }"
                  :style="{
                    width: '253px',
                    height: '127px',
                    'background-image': `url(${secondImage?.image})`,
                  }"
                >
                  <div v-if="!secondImage?.image" class="svg-container">
                    <img
                      src="/icons/general/ic_add_image_fill.svg"
                      alt="upload"
                      @click="
                        !secondImage?.image ? refSecondImage?.openFile() : ''
                      "
                    />
                  </div>
                  <div
                    v-if="secondImage?.image"
                    class="w-full flex flex-row-reverse"
                  >
                    <Button
                      class="app-general-button app-btn-secondary p-0 mt-2"
                      @click="secondImage = null"
                    >
                      <template #icon>
                        <img src="/icons/ic_delete_fill.svg" alt="delete" />
                      </template>
                    </Button>
                  </div>
                </div>
              </GeneralFilePicker>
            </span>
            <GeneralInputError
              v-if="meta.touched"
              :error="errors['secondImage']"
            />
          </div>
        </div>

        <span class="general-input form mt-2">
          <label for="name">{{ t("form.products.name.label") }}</label>
          <InputText
            v-model="name"
            type="text"
            :placeholder="t('form.products.name.label')"
            :maxLength="20"
          />
          <GeneralInputError :error="errors['name']" />
        </span>
        <span class="general-textarea form white" style="margin-top: 20px">
          <label for="description">{{
            t("form.products.description.label")
          }}</label>
          <Textarea
            v-model="description"
            rows="8"
            style="resize: none"
            maxlength="100"
            :placeholder="t('form.products.description.placeholder')"
            @input="updateCharCount"
          />
          <div class="w-full flex justify-content-between">
            <GeneralInputError class="w-full" :error="errors['description']" />

            <span class="body-s-gray w-full flex justify-content-end">
              {{ description ? description.length : "0" }}/100</span
            >
          </div>
        </span>
        <span class="general-input form icon">
          <label for="amount">{{ t("form.products.reference.qty") }}</label>
          <IconField iconPosition="right">
            <InputNumber
              v-model="amount"
              placeholder="0"
              :max="999"
              inputId="integeronly"
              fluid
            />
            <InputIcon>{{ t("form.products.reference.grams") }}</InputIcon>
          </IconField>

          <GeneralInputError :error="errors[`amount`]" />
        </span>
        <span class="general-dropdown form mt-3">
          <label for="city">{{ t("form.products.reference.category") }}</label>
          <Select
            v-model="petCategory"
            optionValue="value"
            :options="[...petsOptions]"
            optionLabel="label"
            :placeholder="t('form.address.select')"
          >
            <template #dropdownicon>
              <img
                class="icon-arrow"
                src="/icons/form/ic_arrow.svg"
                alt="ic_arrow"
              />
            </template>
          </Select>
          <GeneralInputError :error="errors['petCategory']" />
        </span>
        <div class="flex gap-5 w-full justify-content-end mt-4">
          <Button
            class="app-general-button app-btn-cancel"
            :label="t('button.cancel')"
            @click="emit('previousStep')"
          />
          <Button
            type="submit"
            class="app-general-button app-btn-primary px-5"
            :label="route.params.id ? 'Actualizar' : t('button.next')"
            @click="onSubmit"
          />
        </div>
      </div>
    </div>
    <div
      :class="route.params.id ? 'detail-preview' : 'general-summary preview'"
    >
      <div class="preview-information">
        <p class="body-s-highlighted">
          {{ $t("form.products.preview.title") }}
        </p>
        <div class="preview-card-container">
          <Card class="preview-card">
            <template #header>
              <div class="preview-image-wrapper">
                <img
                  v-if="photoPreview"
                  :src="photoPreview"
                  alt="product_photo"
                  class="preview-image"
                />
                <div v-else class="preview-image-placeholder">
                  <img
                    src="/icons/form/ic_image_fill_gray.svg"
                    alt="ic_image"
                  />
                  <div class="preview-placeholder-text">
                    {{ $t("form.products.preview.presentationMessage") }}
                  </div>
                </div>
              </div>
            </template>

            <template #content>
              <div class="text-center" style="margin-bottom: 115px">
                <p class="title">{{ displayName }}</p>
                <p class="body-s-black">{{ displayDescription }}</p>
              </div>
              <div class="complementary-image">
                <img
                  v-if="complementaryFotoPreview"
                  :src="complementaryFotoPreview"
                  alt="product_photo"
                  class="preview-image"
                />
                <div v-else class="preview-image-complementary-placeholder">
                  <img
                    src="/icons/form/ic_image_fill_gray.svg"
                    alt="ic_image"
                    width="24px"
                    height="24px"
                  />
                  <p class="preview-placeholder-text">
                    {{ $t("form.products.preview.complementaryImage") }}
                  </p>
                </div>
              </div>
            </template>

            <template #footer>
              <label class="add-product">{{
                $t("form.products.preview.seeDetail")
              }}</label>
            </template>
          </Card>
        </div>
      </div>
    </div>
  </div>
</template>
