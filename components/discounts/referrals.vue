<script setup lang="ts">
import { z } from "zod";
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
const referralStore = useReferralStore();
const { getInfoReferalCodes: referalData } = storeToRefs(referralStore);
const { t } = useI18n();
const openDialog = ref(false);
const loading = ref(true);
const activityHistoryRef = ref();
const { handleSubmit, errors, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      owner: z
        .number({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      user: z
        .number({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
    }),
  ),
});
const { value: owner } = useField<string>("owner");
const { value: user } = useField<string>("user");
const onSubmit = handleSubmit(async (values) => {
  useLoading(true);
  const formData = ref({
    referral: [
      {
        id: 1,
        value: values.owner,
        userType: "Owner",
      },
      {
        id: 1,
        value: values.user,
        userType: "User",
      },
    ],
  });

  const response = await referralStore.updateReferals(formData.value);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    openDialog.value = false;
    await referralStore.getReferalCodes();
    activityHistoryRef.value?.getSecondaryLog();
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
    loading.value = true;
    useLoading(true);
    await referralStore.getReferalCodes();
    resetForm({
      values: {
        owner: referalData.value[0]?.value,
        user: referalData.value[1]?.value,
      },
    });
    activityHistoryRef.value?.getSecondaryLog();
    useLoading(false);
    loading.value = false;
  });
});
</script>

<template>
  <div class="content-page px-8">
    <GeneralActivityHistory ref="activityHistoryRef" />
    <div class="referral-card-container">
      <span class="body-l-highlighted">
        {{ $t("discount.referral.title") }}
      </span>
      <div v-if="!loading" class="referral-card">
        <div class="flex flex-column">
          <p class="body-m-highlighted">
            {{ $t("discount.referral.referralPlan") }}
          </p>
          <p class="body-s-black">
            {{ referalData[1]?.value }}% {{ $t("discount.referral.discount") }}
          </p>
        </div>
        <div class="flex flex-column">
          <p class="body-m-highlighted">
            {{ $t("discount.referral.recieverPlan") }}
          </p>
          <p class="body-s-black">
            {{ referalData[0]?.value }}% {{ $t("discount.referral.discount") }}
          </p>
        </div>
        <img
          class="edit-img"
          src="/icons/general/ic_edit_fill.svg"
          alt="ic_edit"
          width="16px"
          height="16px"
          @click="openDialog = !openDialog"
        />
      </div>
    </div>
    <GeneralDialog
      v-if="openDialog"
      :title="t('Editar descuento de referidos')"
      @close-modal="((openDialog = false), resetForm())"
      @onSubmit="onSubmit"
      :button-text="t('button.saveChanges')"
      :width="'580px'"
    >
      <form>
        <div class="flex gap-5">
          <span class="general-input form-group referral">
            <label for="header">
              {{ $t("discount.referral.referralPlan") }}
            </label>
            <InputGroup>
              <InputNumber
                v-model="user"
                :placeholder="'1'"
                fluid
                :useGrouping="false"
                :max="100"
                inputId="locale-user"
              />
              <InputGroupAddon>%</InputGroupAddon>
            </InputGroup>
            <GeneralInputError v-if="meta.touched" :error="errors['owner']" />
          </span>
          <span class="general-input form-group referral">
            <label for="header">
              {{ $t("discount.referral.recieverPlan") }}
            </label>
            <InputGroup>
              <InputNumber
                v-model="owner"
                :placeholder="'1'"
                fluid
                :useGrouping="false"
                :max="100"
                inputId="locale-user"
              />
              <InputGroupAddon>%</InputGroupAddon>
            </InputGroup>
            <GeneralInputError v-if="meta.touched" :error="errors['owner']" />
          </span>
        </div>
      </form>
    </GeneralDialog>
  </div>
</template>
<style scoped lang="scss">
.referral-card-container {
  width: 100%;

  .referral-card {
    position: relative;
    width: 450px;
    padding: 20px;
    background: $color-white;
    border-radius: 15px;
    margin-top: 10px;
    display: flex;
    flex-direction: column;
    gap: 15px;

    .edit-img {
      position: absolute;
      top: 16px;
      right: 16px;
      cursor: pointer;
    }
  }
}
</style>
