<script lang="ts" setup>
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

/* Emits */
const emit = defineEmits(["closeModal", "onSubmit"]);

/* Props */
const props = defineProps({
  gatewayName: {
    type: String,
    required: true,
  },
  maxAmount: {
    type: Number,
    required: true,
  },
});

/* Variables */
const dialog = ref(true);

const orderStore = useOrderStore();
const { refundReasons } = storeToRefs(orderStore);

/* Validation Schema */
const { handleSubmit, errors, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z
      .object({
        reasonToRefundId: z.number({
          message: t("rule.validation.requireForm"),
        }),
        amount: z
          .number({ message: t("rule.validation.requireForm") })
          .min(0.01, { message: t("rule.validation.minAmount") })
          .max(props.maxAmount, {
            message: t("rule.validation.maxAmount", { max: props.maxAmount }),
          }),
        description: z.string().optional(),
      })
      .superRefine((data, ctx) => {
        if (data.reasonToRefundId === 7) {
          if (!data.description || data.description.trim() === "") {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t("rule.validation.requireForm"),
              path: ["description"],
            });
          }
        }
      }),
  ),
});

const { value: reasonToRefundId } = useField<number>("reasonToRefundId");
const { value: amount } = useField<number>("amount");
const { value: description } = useField<string>("description");

/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  emit("onSubmit", {
    ...values,
    gatewayName: props.gatewayName,
  });
});

const handleCloseModal = () => {
  resetForm();
  emit("closeModal");
};

/* Watchers */
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      handleCloseModal();
    }
  },
);
onMounted(async () => {
  await orderStore.getRefundReasons();
  nextTick(() => {
    resetForm({
      values: {
        reasonToRefundId: undefined as any,
        amount: props.maxAmount,
        description: "",
      },
    });
  });
});
</script>

<template>
  <Dialog
    :visible="dialog"
    modal
    style="width: 600px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">{{ t("form.refund.title") }}</p>
    </template>

    <template #default>
      <div
        class="flex justify-content-center align-items-center gap-4 w-full px-3"
      >
        <div class="container-form">
          <span class="general-dropdown form dialog">
            <label for="reason">{{ t("form.refund.reason") }}</label>
            <Select
              v-model="reasonToRefundId"
              :options="refundReasons"
              option-value="id"
              option-label="name"
              :placeholder="t('form.refund.selectReason')"
            >
              <template #dropdownicon>
                <img
                  class="icon-arrow"
                  src="/icons/form/ic_arrow.svg"
                  alt="ic_arrow"
                />
              </template>
            </Select>
            <GeneralInputError :error="errors['reasonToRefundId']" />
          </span>

          <span class="general-input form dialog">
            <label for="amount">{{ t("form.refund.amount") }}</label>
            <InputNumber
              v-model="amount"
              :min="0"
              :max="maxAmount"
              :placeholder="t('form.enterAmount')"
              :currency="'COP'"
              locale="es-CO"
              :use-grouping="true"
            />
            <GeneralInputError :error="errors['amount']" />
          </span>

          <span
            v-if="reasonToRefundId === 7"
            class="general-textarea form dialog"
          >
            <label for="description">{{ t("form.refund.description") }}</label>
            <Textarea
              v-model="description"
              rows="3"
              auto-resize
              :placeholder="t('form.refund.enterDescription')"
            />
            <GeneralInputError :error="errors['description']" />
          </span>

          <div class="refund-summary">
            <p class="summary-title">{{ t("form.refund.summary") }}</p>
            <div class="summary-item">
              <span>{{ t("form.refund.gateway") }}:</span>
              <strong>{{ gatewayName }}</strong>
            </div>
            <div class="summary-item">
              <span>{{ t("form.refund.maxAllowed") }}:</span>
              <strong>${{ maxAmount.toLocaleString("es-CO") }}</strong>
            </div>
            <div v-if="amount" class="summary-item">
              <span>{{ t("form.refund.refundAmount") }}:</span>
              <strong>{{ useFormatPrice(amount) }}</strong>
            </div>
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <span class="flex gap-4">
        <Button
          class="app-general-button app-btn-cancel"
          :label="t('button.cancel')"
          @click="handleCloseModal"
        />
        <Button
          type="submit"
          class="app-general-button app-btn-primary px-5"
          :label="t('button.save')"
          @click="onSubmit"
        />
      </span>
    </template>
  </Dialog>
</template>

<style lang="scss" scoped>
.container-form {
  width: 100%;
  display: flex;
  gap: 20px;
  justify-content: space-between;
  flex-direction: column;
}

.refund-summary {
  margin-top: 20px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #0d6efd;

  .summary-title {
    font-weight: 600;
    margin-bottom: 12px;
    color: #212529;
    margin: 0 0 12px 0;
  }

  .summary-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #dee2e6;

    &:last-child {
      border-bottom: none;
    }

    span {
      color: #6c757d;
      font-size: 0.95rem;
    }

    strong {
      color: #212529;
      font-weight: 600;
    }
  }
}
</style>
