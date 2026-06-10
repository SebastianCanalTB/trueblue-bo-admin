<script setup lang="ts">
import { useForm, useFieldArray, useField } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
const { t } = useI18n();
const route = useRoute();
const productsStore = useProductsStore();
/* Props */
const props = defineProps({
  productInformation: {
    type: Array,
    required: false,
  },
});
/* Variables */
const emit = defineEmits(["nextStep", "previousStep"]);
const deletedReferenceIds = ref([]);
const touched = ref(false);
const { handleSubmit, errors, setFieldError, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      references: z.array(
        z.object({
          id: z.number().optional().nullable(),
          amount: z
            .number({ message: t("rule.validation.requireForm") })
            .min(1, { message: t("rule.validation.requireForm") }),
          price: z
            .number({ message: t("rule.validation.requireForm") })
            .min(1, { message: t("rule.validation.requireForm") }),
        })
      ),
    })
  ),
  initialValues: {
    references: [
      {
        id: null,
        amount: "",
        price: "",
      },
    ],
  },
  validateOnMount: false,
});
const { remove: originalRemove, push, fields } = useFieldArray("references");
const handleRemove = (idx) => {
  if (fields.value[idx].value.id) {
    deletedReferenceIds.value.push(fields.value[idx].value.id);
  }
  originalRemove(idx);
};
watch(
  () => meta.value.valid,
  (newVal: boolean) => {
    if (newVal) {
      touched.value = true;
    }
    touched.value = false;
  }
);

const sendForm = () => {
  if (meta.value.valid) {
    onSubmit();
    return;
  }
  touched.value = true;
};

const onSubmit = handleSubmit(async (values: any) => {
  if (route.params.id) {
    useLoading(true);
    if (deletedReferenceIds.value.length > 0) {
      for (const deletedId of deletedReferenceIds.value) {
        await productsStore.deleteContent({ flag: "references" }, deletedId);
      }

      deletedReferenceIds.value = [];
    }
    const response = await productsStore.updateReference(
      { references: values.references.map(({ id, ...rest }) => rest) },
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

onMounted(() => {
  nextTick(async () => {
    useLoading(true);
    if (route.params.id) {
      resetForm({
        values: {
          references: props.productInformation,
        },
      });
    }
    useLoading(false);
  });
});

defineExpose({
  onSubmit,
});
</script>

<template>
  <div class="card-container" :class="{ edit: route.params.id }">
    <div v-for="(field, idx) in fields" :key="idx" class="full-card">
      <div class="reference-card" :class="{ error: touched }">
        <div
          v-if="fields.length > 1"
          class="delete-button"
          @click="handleRemove(idx)"
        >
          <i class="pi pi-times-circle"></i>
        </div>
        <div class="flex flex-column justify-content-center gap-3 h-full">
          <span class="general-input form dialog">
            <label for="amount">{{ t("form.products.reference.qty") }}</label>
            <IconField iconPosition="right">
              <InputNumber
                v-model="field.value.amount"
                placeholder="0"
                :max="999"
                inputId="integeronly"
                fluid
              />
              <InputIcon>{{ t("form.products.reference.grams") }}</InputIcon>
            </IconField>
            <GeneralInputError
              v-if="touched"
              :error="errors[`references[${idx}].amount`]"
            />
          </span>
          <span class="general-input form dialog">
            <label for="price">{{ $t("form.products.price.label") }}</label>
            <InputNumber
              v-model="field.value.price"
              prefix="$ "
              currency="COP"
              placeholder="$"
              :max="999999"
              inputId="integeronly"
              fluid
            />
            <GeneralInputError
              v-if="touched"
              :error="errors[`references[${idx}].price`]"
            />
          </span>
        </div>
      </div>
      <div v-if="field.isLast" class="options">
        <div class="flex flex-column gap-4 mt-4">
          <span
            v-if="fields.length < 10"
            class="reference-text"
            @click="push({ amount: '', price: '' })"
          >
            <i class="pi pi-plus"></i>
            {{ $t("products.new.newReference") }}
          </span>
          <div class="flex gap-5">
            <Button
              class="app-general-button app-btn-cancel"
              :label="t('button.previous')"
              @click="emit('previousStep')"
            />
            <Button
              type="submit"
              class="app-general-button app-btn-primary px-5"
              :label="route.params.id ? 'Actualizar' : t('button.next')"
              @click="sendForm"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.card-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 3rem;
  &:has(.error) {
    height: 400px;
  }
  &.edit {
    display: flex;
    flex-wrap: wrap;
    max-width: 1400px;
    margin: 35px auto;
    justify-content: center;
    .full-card {
      margin: 0;
    }
  }
  .full-card {
    width: 100%;
    max-width: 433px;
    margin: 0 auto;
  }
  .reference-card {
    position: relative;
    padding: 1.5rem;
    background-color: white;
    border-radius: 0.5rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    &.error {
      height: 230px;
    }
    .delete-button {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      cursor: pointer;

      i {
        color: #ef4444;
        font-size: 1.25rem;
        transition: color 0.2s ease;

        &:hover {
          color: #dc2626;
        }
      }
    }

    .form-group {
      margin-bottom: 20px;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
  .options {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: end;
    align-items: end;
    .reference-text {
      cursor: pointer;
      color: $primary-1;
      font-size: 14px;
      font-family: "heading-pro-treble-regular";
      text-align: end;
      i {
        font-size: 0.9rem;
      }
    }
  }
}
</style>
