<script lang="ts" setup>
import { PersonType } from "~/interfaces/Enums.interface";
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
/* Emits */
const emit = defineEmits(["closeModal", "sendData"]);
/**
 * Stores
 */
const planStore = usePlans();
const { getListDocumentTypes: documents } = storeToRefs(planStore);
/**Props */
const props = defineProps({
  client: {
    type: Object,
    required: true,
  },
});
const { t } = useI18n();
const buttonPersonType = Object.entries(PersonType).map(([key, value]) => ({
  key: t(`table.enums.persontype.${key}`) || key,
  value,
}));
/* Variables */
const dialog = ref(true);
const { handleSubmit, errors, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      name: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      surname: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      email: z
        .string({ message: t("rule.validation.requireEmail") })
        .email({ message: t("rule.validation.email") })
        .min(1, { message: t("rule.validation.requireEmail") }),
      documentType: z
        .number({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      phone: z
        .string({ message: t("rule.validation.requireForm") })
        .min(10, { message: t("rule.validation.minPhone") }),
      document: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      personType: z.preprocess(
        (val) => (val === null ? "" : val),
        z
          .string({ message: t("rule.validation.option") })
          .min(1, { message: t("rule.validation.requireForm") })
      ),
    })
  ),
});
const { value: name } = useField<string>("name");
const { value: surname } = useField<string>("surname");
const { value: email } = useField<string>("email");
const { value: phone } = useField<string>("phone");
const { value: document } = useField<string>("document");
const { value: localeCode } = useField<number>("localeCode");
const { value: personType } = useField<string>("personType");
const { value: documentType } = useField<number>("documentType");
const onSubmit = handleSubmit(async (values: any) => {
  emit("sendData", values);
});
/* Methods */
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  }
);
onMounted(() => {
  nextTick(async () => {
    useLoading(true);
    await planStore.getDocumentsRegister();
    resetForm({
      values: {
        name: props.client.firstName,
        surname: props.client.lastName,
        email: props.client.email,
        phone: props.client.phone,
        localeCode: props.client.localeCode,
        document: props.client.document,
        documentType: props.client.documentType.id,
        personType: props.client.typePerson,
      },
    });
    useLoading(false);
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
      <p class="title">{{ t("form.client.editTitle") }}</p>
    </template>
    <template #default>
      <div class="form-container">
        <span class="general-input form dialog">
          <label for="name">{{ t("form.client.name") }}</label>
          <InputText
            v-model="name"
            type="text"
            :placeholder="t('form.client.name')"
          />
          <GeneralInputError :error="errors['name']" />
        </span>
        <span class="general-input form dialog">
          <label for="name">{{ t("form.client.lastName") }}</label>
          <InputText
            v-model="surname"
            type="text"
            :placeholder="t('form.client.lastName')"
          />
          <GeneralInputError :error="errors['surname']" />
        </span>
        <span class="general-input form dialog">
          <label for="email">{{ t("form.client.email") }}</label>
          <InputText
            v-model="email"
            type="email"
            :placeholder="t('form.client.email')"
          />
          <GeneralInputError :error="errors['email']" />
        </span>
        <span class="general-input form-group dialog">
          <label for="age">{{ t("form.client.phone") }}</label>
          <div class="flex gap-3">
            <InputGroup>
              <InputGroupAddon>
                <Select
                  v-model="localeCode"
                  option-value="value"
                  option-label="key"
                  :placeholder="'+57'"
                  :disabled="true"
                >
                  <template #option="slotProps">
                    <div class="general">
                      {{ slotProps.option.key }}
                    </div>
                  </template>
                </Select>
              </InputGroupAddon>
              <InputMask
                v-model="phone"
                :placeholder="t('form.client.phone')"
                slotChar=""
                mask="3999999999"
                :auto-clear="false"
                type="tel"
              />
            </InputGroup>
          </div>
          <GeneralInputError :error="errors['phone']" />
        </span>
        <span class="general-input form-group dialog">
          <label for="age">{{ t("form.client.document") }}</label>
          <div class="flex gap-3">
            <InputGroup>
              <InputGroupAddon>
                <Select
                  v-model="documentType"
                  option-value="id"
                  option-label="alias"
                  :options="documents"
                  :placeholder="'CC'"
                >
                  <template #dropdownicon>
                    <i
                      class="pi pi-angle-down"
                      style="
                        font-size: 15px;
                        color: #3db5e6;
                        font-weight: normal;
                      "
                    ></i>
                  </template>
                  <template #option="slotProps">
                    <div class="general">
                      {{ slotProps.option.alias }}
                    </div>
                  </template>
                </Select>
              </InputGroupAddon>
              <InputText
                v-keyfilter.num
                v-model="document"
                fluid
                :maxlength="10"
                :placeholder="t('form.client.document')"
              />
            </InputGroup>
          </div>
          <GeneralInputError :error="errors['document']" />
        </span>
        <span class="general-selectButton form">
          <label for="sex">{{ t("form.client.personType") }}</label>
          <SelectButton
            v-model="personType"
            option-value="value"
            option-label="key"
            :options="[...buttonPersonType]"
            size="large"
          />
          <GeneralInputError :error="errors['personType']" />
        </span>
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
          :label="t('button.save')"
          @click="onSubmit()"
        />
      </span>
    </template>
  </Dialog>
</template>

<style lang="scss" scoped>
.form-container {
  align-items: start;
  display: grid;
  gap: 30px;
  grid-template-columns: repeat(2, 1fr);
  width: 100%;
  padding: 15px 20px;
}
</style>
