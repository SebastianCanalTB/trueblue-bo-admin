<script lang="ts" setup>
import { Status } from "~/interfaces/Enums.interface";
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
/* Store */
const shippingCostStore = useShippingCostStore();
const { getShippingCost: shippingCost } = storeToRefs(shippingCostStore);
/* Emits */
const emit = defineEmits(["closeModal", "updateShipping"]);
/* Props */
const props = defineProps({
  detail: {
    type: Object,
    required: true,
  },
});
/* Variables */
const { handleSubmit, errors, resetForm, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      shippingCosts: z
        .number({ message: `${t("rule.validation.requireShort")}` })
        .min(1, { message: `${t("rule.validation.requireShort")}` }),
      applicableShippingCosts: z
        .boolean({ message: `${t("rule.validation.requireShort")}` })
        .optional(),
      freeShipping: z
        .number({ message: `${t("rule.validation.requireShort")}` })
        .nullable()
        .optional()
        .refine((val: any) => applicableShippingCosts.value || val >= 1, {
          message: `${t("rule.validation.requireShort")}`,
        }),
    })
  ),
});
const { value: shippingCosts } = useField<number>("shippingCosts");
const { value: freeShipping } = useField<number>("freeShipping");
const { value: applicableShippingCosts } = useField<boolean>(
  "applicableShippingCosts"
);
const currentStatus = ref("");
const dialog = ref(true);
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));

/* Methods */
const getShippingCost = async () => {
  useLoading(true);
  const response = await shippingCostStore.getDetailShippingCost(
    useSearchItemJson("id", props.detail)
  );
  if (response.status && response.code === 100) {
    currentStatus.value = response.data.status;
  } else {
    currentStatus.value = "inactive";
  }
  useLoading(false);
};

const setInformation = () => {
  resetForm({
    values: {
      shippingCosts: useSearchItemJson("shippingCost", shippingCost.value),
      freeShipping: useSearchItemJson(
        "limitForFreeDeliveries",
        shippingCost.value
      ),
      applicableShippingCosts: useSearchItemJson(
        "notApplicable",
        shippingCost.value
      ),
    },
  });
};

watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  }
);
const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  /* limitForFreeDeliveries: freeShipping.value, */
  const sendData: any = ref({
    shippingCost: values.shippingCosts,
    notApplicable: values.applicableShippingCosts,
  });
  if (!values.applicableShippingCosts) {
    sendData.value.limitForFreeDeliveries = values.freeShipping;
  } else {
    sendData.value.limitForFreeDeliveries = null;
  }
  const response = await shippingCostStore.updateShippingCost(
    sendData.value,
    useSearchItemJson("id", props.detail)
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    emit("updateShipping");
    emit("closeModal");
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }

  useLoading(false);
});

const changeStatus = async (status: string) => {
  useLoading(true);
  const response = await shippingCostStore.changeStatus(
    useSearchItemJson("id", props.detail)
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    await getShippingCost();
    emit("updateShipping");
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};

onMounted(() => {
  nextTick(async () => {
    await getShippingCost();
    setInformation();
  });
});
</script>

<template>
  <Dialog
    :visible="dialog"
    modal
    style="width: 558px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">
        {{ useSearchItemJson("city", detail) }}
      </p>
      <GeneralDetailStatus
        v-if="currentStatus"
        :currentStatus="currentStatus"
        :options="status"
        @change-status="changeStatus"
      />
    </template>
    <template #default>
      <div v-if="currentStatus ? currentStatus === 'active' : ''">
        <span class="flex justify-content-between align-items-center mt-3">
          <p class="body-m-highlighted">
            {{ t("form.shippingCosts.shipping") }}
          </p>
          <span
            class="general-input form-group dialog moreAddon"
            style="width: 240px"
          >
            <InputGroup iconPosition="right">
              <InputGroupAddon> $ </InputGroupAddon>
              <InputNumber
                v-model="shippingCosts"
                class="p-0"
                inputId="locale-us"
                locale="en-US"
                :minFractionDigits="0"
                fluid
              />
              <InputGroupAddon>COP</InputGroupAddon>
            </InputGroup>
            <GeneralInputError :error="errors['shippingCosts']" />
          </span>
        </span>
        <span class="flex flex-column justify-content-end w-full">
          <div
            class="flex justify-content-between align-items-center my-3 w-full"
          >
            <p class="body-m-highlighted">
              {{ t("form.shippingCosts.freeDelivery") }}
            </p>
            <span
              class="general-input form-group dialog moreAddon"
              :class="{ disabled: applicableShippingCosts }"
              style="width: 240px"
            >
              <InputGroup iconPosition="right">
                <InputGroupAddon> $ </InputGroupAddon>
                <InputNumber
                  v-model="freeShipping"
                  class="p-0"
                  inputId="locale-us"
                  locale="en-US"
                  :minFractionDigits="0"
                  fluid
                  :disabled="applicableShippingCosts"
                />
                <InputGroupAddon>COP</InputGroupAddon>
              </InputGroup>
              <GeneralInputError
                v-if="meta.touched"
                :error="errors['freeShipping']"
              />
            </span>
          </div>
          <div class="w-full flex justify-content-end">
            <span class="flex gap-2 align-content-center" style="width: 240px">
              <Checkbox v-model="applicableShippingCosts" binary />
              <p class="body-m">{{ t("form.shippingCosts.notApplicable") }}</p>
            </span>
          </div>
        </span>
      </div>
      <div
        v-else
        class="flex flex-column gap-3 justify-content-center align-items-center"
      >
        <img
          src="/icons/form/ic_infoCircle_line.svg"
          alt="ic_infoCircle_line"
        />
        <p class="body-s-gray text-center" style="width: 295px">
          {{ t("form.shippingCosts.alert") }}
        </p>
      </div>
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
          @click="detail.status === 'active' ? onSubmit() : emit('closeModal')"
        />
      </span>
    </template>
  </Dialog>
</template>

<style lang="scss" scoped></style>
