<script setup lang="ts">
import { useFieldArray, useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import type { InputFile } from "~/interfaces/Administrators.interface";
const emit = defineEmits(["nextStep", "previousStep"]);
const { t } = useI18n();

const props = defineProps({
  productName: {
    type: String,
    required: true,
  },
  productInformation: {
    type: Object,
    required: false,
  },
});
const route = useRoute();
const charCount = ref(0);
const charCountDescription = ref(0);
const selectedPhoto = ref<File | null>(null);
const deletedReferenceIds = ref([]);

const photoPreview = ref<string>("");
const name = ref<string>(props.productName);
const photoUrl = ref<string>("");
const refimageBg = ref();
const isLoading = ref(true);

const productsStore = useProductsStore();
const { handleSubmit, errors, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      ingredients: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") })
        .max(1000, {
          message: t("rule.validation.value.max", { data: "1000" }),
        }),
      description: z.string().optional(),
      nutritions: z.array(
        z.object({
          id: z.number().optional().nullable(),
          key: z
            .string({ message: t("rule.validation.requireForm") })
            .min(1, { message: t("rule.validation.requireForm") })
            .max(20, {
              message: t("rule.validation.value.max", { data: "20" }),
            }),
          value: z
            .string({ message: t("rule.validation.requireForm") })
            .min(1, { message: t("rule.validation.requireForm") })
            .max(20, {
              message: t("rule.validation.value.max", { data: "20" }),
            }),
        })
      ),
      imageBg: z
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
});

const { value: imageBg } = useField<InputFile>("imageBg");
const { value: ingredients } = useField<string | null>("ingredients");
const { value: description } = useField<string | null>("description");
const {
  fields: nutritions,
  push: pushForm,
  remove: removeForm,
} = useFieldArray<any[]>("nutritions");
const updateCharCountIngredients = () => {
  charCount.value = ingredients.value ? ingredients.value.length : 0;
};
const updateCharCountDescription = () => {
  charCountDescription.value = description.value ? description.value.length : 0;
};
const addNewReference = () => {
  pushForm({
    key: "",
    value: "",
  });
};
const removeReference = (id: number) => {
  if (nutritions.value[id].value.id) {
    deletedReferenceIds.value.push(nutritions.value[id].value.id);
  }
  removeForm(id);
};

const displayName = computed(
  () => name.value || props.productName || "[Nombre del producto]"
);
const displayDescription = computed(
  () => ingredients.value || "[Ingredientes]"
);
const onSubmit = handleSubmit(async (values: any) => {
  if (route.params.id) {
    useLoading(true);
    if (values.imageBg.file) {
      await productsStore.deleteImage(
        { flag: "nutritional" },
        props.productInformation?.id
      );
    }
    if (deletedReferenceIds.value.length > 0) {
      for (const deletedId of deletedReferenceIds.value) {
        await productsStore.deleteContent({ flag: "nutritional" }, deletedId);
      }

      deletedReferenceIds.value = [];
    }
    const sendData = {
      imageNutritional: values.imageBg.file
        ? values.imageBg.file
        : values.imageBg.image,
      ingredients: values.ingredients,
      additionalDescription: values.description,
      attributes: JSON.stringify(
        values.nutritions.map(({ id, ...rest }) => rest)
      ),
    };

    const response = await productsStore.updateNutrition(
      sendData,
      props.productInformation?.id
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
defineExpose({
  onSubmit,
});
onMounted(() => {
  updateCharCountIngredients();
  updateCharCountDescription();
  nextTick(() => {
    isLoading.value = true;
    addNewReference();
    if (route.params.id) {
      resetForm({
        values: {
          nutritions: props.productInformation.nutritionalInformation,
        },
      });
      photoPreview.value = props.productInformation.img;
      photoUrl.value = props.productInformation.img;
      imageBg.value = {
        image: props.productInformation.img,
        file: null,
      };
      ingredients.value = props.productInformation.ingredients;
      description.value = props.productInformation.additionalDescription || "";
    }
    isLoading.value = false;
  });
});
watch(
  () => imageBg.value,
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
      <div>
        <label class="body-s-highlighted" for="imageBg">
          {{ $t("form.products.preview.presentationMessage") }}</label
        >
        <span class="general-picker my-3">
          <div @click="!imageBg?.image ? refimageBg?.openFile() : ''">
            <div
              :class="{
                'add-image-preview': imageBg?.image,
                'container-image': !imageBg?.image,
              }"
              :style="{
                width: '211px',
                height: '99px',
                'background-image': `url(${imageBg?.image})`,
              }"
            >
              <img
                v-if="!imageBg?.image"
                src="/icons/general/ic_add_image_fill.svg"
                alt="upload"
              />
            </div>
          </div>
          <div class="container-text">
            <p class="body-s-gray">
              {{ t("file.instruction") }}
            </p>
            <GeneralFilePicker
              id="BackgroundImage-thirdStep"
              :ref="(el) => (refimageBg = el)"
              v-model="imageBg"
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
            <Button
              v-if="!imageBg?.image"
              class="app-general-button app-btn-secondary p-0"
              :label="t('button.upload')"
              @click="refimageBg?.openFile()"
            >
              <template #icon>
                <img src="/icons/form/ic_upload-export.svg" alt="upload" />
              </template>
            </Button>
            <Button
              v-else
              class="app-general-button app-btn-secondary p-0"
              :label="t('button.delete')"
              @click="imageBg = null"
            >
              <template #icon>
                <img src="/icons/form/ic_delete_fill.svg" alt="delete" />
              </template>
            </Button>
          </div>
        </span>
      </div>
      <GeneralInputError v-if="meta.touched" :error="errors['imageBg']" />
      <span class="general-textarea form white my-2">
        <label for="description">Ingredientes</label>
        <Textarea
          v-model="ingredients"
          rows="8"
          style="resize: none"
          maxlength="1000"
          :placeholder="t('form.products.description.placeholder')"
          @input="updateCharCountIngredients"
        />
        <div class="w-full flex justify-content-between">
          <GeneralInputError class="w-full" :error="errors['ingredients']" />
          <span class="body-s-gray w-full flex justify-content-end">
            {{ ingredients ? ingredients.length : "0" }}/1000</span
          >
        </div>
      </span>
      <div>
        <label class="body-s-highlighted">{{
          t("form.products.nutritionalInformation.label")
        }}</label>
        <div v-for="(nutrition, index) in nutritions" :key="index">
          <div class="flex gap-3 mb-3 mt-2">
            <span class="general-input form">
              <InputText
                v-model="nutrition.value.key"
                :placeholder="
                  $t('form.products.nutritionalInformation.parameter')
                "
                :useGrouping="false"
              />
            </span>
            <span class="general-input form">
              <InputText
                v-model="nutrition.value.value"
                :placeholder="$t('form.products.nutritionalInformation.value')"
                :useGrouping="false"
            /></span>
            <img
              v-if="nutritions.length > 1"
              @click="removeReference(index)"
              class="cursor-pointer"
              src="/icons/form/ic_delete_information.svg"
              alt="ic_delete"
            />
          </div>
          <GeneralInputError
            v-if="meta.touched"
            :error="
              errors[`nutritions[${index}].value`]
                ? errors[`nutritions[${index}].value`]
                : errors[`nutritions[${index}].key`]
            "
          />
        </div>
        <div class="flex justify-content-end w-full">
          <Button
            class="app-general-button app-btn-secondary"
            :label="t('products.new.newParameter')"
            @click="addNewReference"
          >
            <template #icon>
              <i class="pi pi-plus"></i>
            </template>
          </Button>
        </div>
      </div>
      <span class="general-textarea form white">
        <div class="flex gap-2">
          <label class="body-s-highlighted">{{
            t("form.products.preview.aditionalDescription")
          }}</label>
          <span class="body-s-gray">{{
            t("form.couponsAndDiscount.optional")
          }}</span>
        </div>
        <Textarea
          v-model="description"
          rows="8"
          style="resize: none"
          maxlength="1000"
          :placeholder="t('form.products.description.placeholder')"
          @input="updateCharCountDescription"
        />
        <div class="w-full flex justify-content-between">
          <GeneralInputError class="w-full" :error="errors['description']" />
          <span class="body-s-gray w-full flex justify-content-end">
            {{ description ? description.length : "0" }}/1000</span
          >
        </div>
      </span>
      <div class="flex gap-5 w-full justify-content-end mt-4">
        <Button
          class="app-general-button app-btn-cancel"
          :label="t('button.previous')"
          @click="emit('previousStep')"
        />
        <Button
          type="submit"
          class="app-general-button app-btn-primary px-5"
          :label="route.params.id ? 'Actualizar' : t('button.save')"
          @click="onSubmit"
        />
      </div>
    </div>
    <div
      :class="
        route.params.id
          ? 'detail-preview nutritional'
          : 'general-summary preview'
      "
    >
      <div class="preview-card-nutritional">
        <p class="body-s-highlighted">
          {{ $t("form.products.preview.title") }}
        </p>
        <p class="body-l-highlighted">{{ displayName }}</p>

        <div class="preview-image-wrapper">
          <img
            v-if="photoPreview"
            :src="photoPreview"
            alt="product_photo"
            class="preview-image"
          />
          <div v-else class="preview-image-placeholder">
            <img src="/icons/form/ic_image_fill.svg" alt="ic_image" />
            <div class="preview-placeholder-text">
              {{ $t("form.products.preview.presentationMessage") }}
            </div>
          </div>
        </div>

        <div class="preview-card-content">
          <div class="preview-section">
            <label class="body-s-highlighted">{{
              $t("form.products.preview.ingredients")
            }}</label>
            <p class="preview-text">{{ displayDescription }}</p>
          </div>

          <div class="preview-section" v-if="nutritions.length > 0">
            <label class="body-s-highlighted">{{
              $t("form.products.preview.nutritionalInformation")
            }}</label>
            <div
              class="preview-text-nutritions"
              v-for="(nutrition, index) in nutritions"
              :key="index"
            >
              <p class="preview-text">
                {{ nutrition.value.key || "Parámetro" }}
              </p>
              <p class="preview-text">{{ nutrition.value.value || "valor" }}</p>
            </div>
          </div>
          <div v-if="description" class="preview-section">
            <label class="body-s-highlighted">
              {{ $t("form.products.preview.aditionalDescriptionOpt") }}
            </label>
            <p class="preview-text">
              {{ description || "[Descripción adicional]" }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.preview-card-nutritional {
  width: 100%;
  padding: 0 35px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  .preview-image-wrapper {
    width: 100%;
    height: 127px;
    display: flex;
    justify-content: center;
    align-items: center;

    .preview-image {
      width: 100%;
      height: 100%;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      border-radius: 6px;
      object-fit: cover;
    }
    .preview-image-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 17px;
      border-radius: 6px;
      width: 100%;
      height: 100%;
      color: $text-disabled;
      background-color: #e8ecf4;

      .preview-placeholder-text {
        font-size: 12px;
        text-align: center;
        line-height: 17px;
        font-family: "heading-pro-treble-bold";
      }
    }
  }
  .preview-card-content {
    display: grid;
    gap: 18px;
    .preview-section {
      display: grid;
      gap: 6px;
      .preview-text {
        font-style: normal;
        font-weight: normal;
        font-size: 12px;
        line-height: 17px;
        font-family: "heading-pro-treble-book";
        color: $color-575e6b;
        margin: 0;
      }
      .preview-text-nutritions {
        display: flex;
        justify-content: space-between;
        position: relative;
        &::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: 4px;
          border-bottom: 1px dotted #ccc;
          z-index: 1;
        }
        p {
          position: relative;
          z-index: 2;
          background-color: #fff;
          padding: 0;
        }
      }
    }
  }
}
</style>
