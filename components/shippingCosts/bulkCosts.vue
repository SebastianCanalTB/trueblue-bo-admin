<script lang="ts" setup>
const { t } = useI18n();
import { z } from "zod";
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import type { InputFile } from "~/interfaces/Administrators.interface";
/* Emits */
const emit = defineEmits(["closeModal", "upload"]);
/* Store */
const shippingCostStore = useShippingCostStore();
/* Variables */
const dialog = ref(true);
const fileRef = ref();

const { handleSubmit, errors, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      shippingCosts: z.union([
        z.object({
          file: z.union([
            z.string({ message: t("rule.validation.require") }),
            z.instanceof(File, { message: t("rule.validation.require") }),
          ]),
          image: z
            .string({ message: `${t("rule.validation.requireForm")}` })
            .nullable()
            .optional(),
        }),
        z
          .string({ message: `${t("rule.validation.requireForm")}` })
          .optional()
          .refine((val) => Number(val) >= 1, {
            message: `${t("rule.validation.requireForm")}`,
          }),
      ]),
    })
  ),
});
const { value: shippingCosts } = useField<InputFile>("shippingCosts");
/* Methods */
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  }
);

const downloadTemplate = async () => {
  useLoading(true);
  const response = await shippingCostStore.generateTemplate();
  if (response?.status) {
    useShowAlert({
      type: "success",
      message: t("shippingCosts.xlsx.generate"),
    });
  }
  useLoading(false);
};

const onSubmit = handleSubmit(async (values) => {
  useLoading(true);
  const form = ref({
    file: values.shippingCosts?.file,
  });
  const response = await shippingCostStore.uploadFile(form.value);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    emit("closeModal");
    emit("upload");
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
});

const openFile = () => {
  if (fileRef.value) {
    fileRef.value.openFile();
  }
};
</script>
<template>
  <Dialog
    :visible="dialog"
    modal
    style="width: 560px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">{{ t("shippingCosts.bulkCosts") }}</p>
    </template>
    <template #default>
      <div class="flex gap-4 mb-5 mt-3">
        <div>
          <span class="step">1</span>
        </div>
        <div>
          <p class="body-m-highlighted">{{ t("shippingCosts.template") }}</p>
          <p class="body-s-black">{{ t("shippingCosts.detailTemplate") }}</p>
          <Button
            class="app-general-button download mt-2"
            @click="downloadTemplate"
          >
            <i class="pi pi-download" style="color: #3db5e6"></i>
            {{ t("shippingCosts.downloadTemplate") }}
          </Button>
        </div>
      </div>
      <div class="flex gap-4">
        <div>
          <span class="step">2</span>
        </div>
        <div>
          <p class="body-m-highlighted">{{ t("shippingCosts.upload") }}</p>
          <p class="body-s-black">{{ t("shippingCosts.detailUpload") }}</p>
        </div>
      </div>
      <span id="inputForUploadImage-dropzone">
        <GeneralFilePicker
          v-model="shippingCosts"
          ref="fileRef"
          style="display: none"
          :dropzone="true"
          :extension="{
            validate: true,
            regex: /(.xlsx|.xls|.csv)$/i,
            message: t('uploadDocument.ruleExtension'),
            input:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, text/csv',
          }"
          :size="{
            validate: true,
            size: 2000000,
            message: t('rule.validation.maxcsv'),
          }"
        />
        <div class="mt-3">
          <div
            v-if="!shippingCosts || !shippingCosts.file"
            class="select-document"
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
              <p class="rule">{{ t("uploadDocument.rule") }}</p>
            </div>
          </div>
          <div v-else class="file">
            <img
              class="image"
              src="/icons/form/ic_document.svg"
              alt="ic_file"
            />
            <div class="flex flex-column align-items-start gap-1">
              <p class="body-m-highlighted">{{ shippingCosts.file.name }}</p>
              <p
                class="body-m-highlighted color-app-secondary cursor-pointer flex justify-content-center gap-2"
                @click="openFile()"
              >
                <img
                  src="/icons/form/ic_change_update.svg"
                  alt="ic_change_update"
                />
                {{ t("uploadDocument.replaceFile") }}
              </p>
            </div>
          </div>
        </div>
        <GeneralInputError
          v-if="meta.touched"
          :error="errors['shippingCosts']"
        />
      </span>
    </template>
    <template #footer>
      <span class="flex gap-4">
        <Button
          class="app-general-button app-btn-cancel"
          :label="t('button.cancel')"
          @click="emit('closeModal')"
        />
        <Button
          type="submit"
          class="app-general-button app-btn-primary px-5"
          :label="t('button.confirm')"
          @click="onSubmit"
        />
      </span>
    </template>
  </Dialog>
</template>

<style lang="scss" scoped>
.step {
  width: 33px;
  height: 33px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba($text-disabled, 0.3);
  color: $text-disabled;
  font-size: $font-size-16;
  font-family: "heading-pro-treble-bold";
}
.file {
  width: 100%;
  height: 85px;
  border-radius: 6px;
  background-color: $color-white;
  box-shadow: 0px 3px 6px #0000001a;
  display: flex;
  justify-content: start;
  align-items: center;
  padding: 0 30px;
  gap: 35px;
}
</style>
