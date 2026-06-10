<script lang="ts" setup>
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { PersonType } from "~/interfaces/Enums.interface";
import { mark } from "~/node_modules/@intlify/shared/dist/shared";
/* Store */
const planStore = usePlans();
const orderStore = useOrderStore();

const {
  getListDocumentTypes: documents,
  getListCities: cities,
  getListMunicipalities: municipalities,
} = storeToRefs(planStore);

const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const lat = ref(4.711);
const lng = ref(-74.0721);
const mapZoom = ref(10);
const center = ref<{ lat: number; lng: number }>({
  lat: lat.value,
  lng: lng.value,
});
const marker = ref({
  position: {
    lat: 0,
    lng: 0,
  },
});

const autocompleteOptions = ref({
  componentRestrictions: { country: "co" },
});

const mapInstance = ref(null);
const addressAutocomplete = ref(null);
const validPhone = ref(false);
/* Emits */
const emit = defineEmits(["changeStep"]);
/* Variables */
const buttonPersonType = Object.entries(PersonType).map(([key, value]) => ({
  key: t(`table.enums.persontype.${key}`) || key,
  value,
}));
const { handleSubmit, errors, meta, resetField } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      name: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      lastName: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      email: z
        .string({ message: t("rule.validation.requireEmail") })
        .email({ message: t("rule.validation.email") })
        .min(1, { message: t("rule.validation.requireEmail") }),
      phone: z
        .string({ message: t("rule.validation.requireForm") })
        .min(10, { message: t("rule.validation.minPhone") }),
      personType: z.preprocess(
        (val) => (val === null ? "" : val),
        z
          .string({ message: t("rule.validation.option") })
          .min(1, { message: t("rule.validation.requireForm") }),
      ),
      document: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      documentType: z
        .number({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      city: z
        .number({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      municipality: z
        .number({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      shippingAddress: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      complement: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
    }),
  ),
});
const { value: city } = useField<number>("city");
const { value: municipality } = useField<number>("municipality");
const { value: complement } = useField<string>("complement");
const { value: document } = useField<string>("document");
const { value: documentType } = useField<number>("documentType", undefined, {
  initialValue: 1,
});
const { value: email } = useField<string>("email");
const { value: lastName } = useField<string>("lastName");
const { value: localeCode } = useField<number>("localeCode");
const { value: name } = useField<string>("name");
const { value: personType } = useField<string>("personType");
const { value: phone } = useField<string>("phone");
const { value: shippingAddress } = useField<string>("shippingAddress");

// Función para actualizar las restricciones del autocompletado
const updateAutocompleteRestrictions = (cityValue) => {
  if (!cityValue || !addressAutocomplete.value) return;

  const cityName = cityValue;
  if (!cityName) return;

  // Obtener la referencia al objeto de autocompletado
  const autocomplete = addressAutocomplete.value.$autocomplete;

  // Establecer restricciones de país
  autocomplete.setComponentRestrictions({
    country: "co",
  });

  const options = {
    bounds: null,
    strictBounds: true,
  };

  // Usar geocodificador para obtener los límites exactos de la ciudad
  const geocoder = new google.maps.Geocoder();
  geocoder.geocode({ address: cityName + ", Colombia" }, (results, status) => {
    if (status === "OK" && results[0]) {
      const cityLocation = results[0].geometry.location;
      const cityBounds = results[0].geometry.viewport;

      options.bounds = cityBounds;
      autocomplete.setBounds(cityBounds);

      // Si hay una instancia de mapa, ajustar vista
      if (mapInstance.value) {
        mapInstance.value.$mapObject.fitBounds(cityBounds);
      } else {
        // Si no hay mapa, actualizar centro y zoom manualmente
        center.value.lat = cityLocation.lat();
        center.value.lng = cityLocation.lng();
        mapZoom.value = 12;

        // Actualizar el marcador
        marker.value.position.lat = cityLocation.lat();
        marker.value.position.lng = cityLocation.lng();
      }

      // Limpiar la dirección actual
      shippingAddress.value = "";
      marker.value.position.lat = 0;
      marker.value.position.lng = 0;
    }
  });

  // Aplicar las opciones
  for (const prop in options) {
    if (options[prop] !== null) {
      autocomplete.setOptions({ [prop]: options[prop] });
    }
  }
};

watch(municipality, (newCityValue) => {
  if (newCityValue) {
    const selectedCity = municipalities.value.find((c) => c.id === newCityValue);
    updateAutocompleteRestrictions(selectedCity?.name);
  }
});

onMounted(() => {
  if (municipality.value) {
    nextTick(() => {
      updateAutocompleteRestrictions(municipality.value);
    });
  }
});

/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  if (!validPhone.value) {
    useShowAlert({
      type: "error",
      message: "Por favor ingresa otro número de celular",
    });
    return;
  }
  emit("changeStep", route.query.edit ? 3 : 1, values);
});

const setPlace = ($event: any) => {
  shippingAddress.value = $event.formatted_address;
  lat.value = $event.geometry.location.lat();
  lng.value = $event.geometry.location.lng();
  center.value.lat = lat.value;
  center.value.lng = lng.value;
  marker.value.position.lat = lat.value;
  marker.value.position.lng = lng.value;
  mapZoom.value = 15;
};

const validateStep = computed(() => {
  let principalButton = "";
  let secondaryButton = "";
  if (route.query.edit) {
    principalButton = t("form.client.returnCheckout");
    secondaryButton = t("button.next");
  } else {
    principalButton = t("button.next");
    secondaryButton = t("button.cancel");
  }
  return {
    principalButton,
    secondaryButton,
  };
});

const getMunicipalities = async (_data: any) => {
  console.log(_data);
  resetField("municipality");
  await planStore.getMunicipalities(_data);
};
watch(phone, (newPhone) => {
  if (newPhone && newPhone.length === 10) {
    validPhone.value = false;

    const sendData = ref({
      indicative: "+57",
      phone: newPhone,
    });
    planStore.validatePhoneNumber(sendData.value).then((response) => {
      if (response.status && response.code === 100) {
        useShowAlert({
          type: "success",
          message: "El usuario no existe",
        });
        validPhone.value = true;
      } else {
        useShowAlert({
          type: "error",
          message: "El usuario ya se encuentra registrado",
        });

        validPhone.value = false;
      }
    });
  } else {
    validPhone.value = false;
  }
});
</script>
<template>
  <form form @submit.prevent="onSubmit()">
    <div class="form-container">
      <section>
        <span class="general-input form">
          <label for="name">{{ t("form.client.name") }}</label>
          <InputText
            v-keyfilter="/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/"
            v-model="name"
            type="text"
            :placeholder="t('form.client.name')"
          />
          <GeneralInputError :error="errors['name']" />
        </span>
        <span class="general-input form">
          <label for="lastName">{{ t("form.client.lastName") }}</label>
          <InputText
            v-keyfilter="/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/"
            v-model="lastName"
            type="text"
            :placeholder="t('form.client.lastName')"
          />
          <GeneralInputError :error="errors['lastName']" />
        </span>
        <span class="general-input form">
          <label for="email">{{ t("form.client.email") }}</label>
          <InputText
            v-model="email"
            type="email"
            :placeholder="t('form.client.email')"
          />
          <GeneralInputError :error="errors['email']" />
        </span>
        <span class="general-input form-group">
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
                      {{ slotProps.option.key }}
                    </div>
                  </template>
                </Select>
              </InputGroupAddon>
              <InputMask
                v-model="phone"
                :placeholder="t('form.client.phone')"
                slotChar=""
                mask="9999999999"
              />
            </InputGroup>
          </div>
          <GeneralInputError :error="errors['phone']" />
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
        <span class="general-input form-group">
          <label for="age">{{ t("form.client.document") }}</label>
          <div class="flex gap-3">
            <InputGroup>
              <InputGroupAddon>
                <Select
                  v-model="documentType"
                  option-value="id"
                  option-label="alias"
                  :placeholder="'CC'"
                  :options="documents"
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
                </Select>
              </InputGroupAddon>
              <InputText
                v-keyfilter.int
                v-model="document"
                :useGrouping="false"
                fluid
                type="phone"
                :placeholder="t('form.client.document')"
                :maxlength="10"
              />
            </InputGroup>
          </div>
          <GeneralInputError :error="errors['document']" />
        </span>
      </section>
      <section>
        <span class="general-dropdown form">
          <label for="city">{{ t("form.address.city") }}</label>
          <Select
            v-model="city"
            optionValue="id"
            optionLabel="name"
            :placeholder="t('form.address.select')"
            :options="[...cities]"
            @value-change="getMunicipalities"

          >
            <template #dropdownicon>
              <img
                class="icon-arrow"
                src="/icons/form/ic_arrow.svg"
                alt="ic_arrow"
              />
            </template>
          </Select>
          <GeneralInputError :error="errors['city']" />
        </span>
        <span class="general-dropdown form">
          <label for="municipality">{{ t("form.address.municipality") }}</label>
          <Select
            v-model="municipality"
            optionValue="id"
            optionLabel="name"
            :disabled="!city"
            :placeholder="t('form.address.select')"
            :options="[...municipalities]"
          >
            <template #dropdownicon>
              <img
                class="icon-arrow"
                src="/icons/form/ic_arrow.svg"
                alt="ic_arrow"
              />
            </template>
          </Select>
          <GeneralInputError :error="errors['municipality']" />
        </span>
        <span class="general-input form">
          <label for="shipping">{{ t("form.address.shipping") }}</label>
          <GMapAutocomplete
            ref="addressAutocomplete"
            :placeholder="t('form.address.shipping')"
            :options="autocompleteOptions"
            @place_changed="setPlace"
            :value="shippingAddress"
          />
          <GeneralInputError :error="errors['shippingAddress']" />
        </span>
        <span class="general-textarea form">
          <label for="complement">{{ t("form.address.complement") }}</label>
          <Textarea
            v-model="complement"
            style="resize: none"
            rows="4"
            :placeholder="t('form.address.placeholderComplement')"
          />
          <GeneralInputError :error="errors['complement']" />
        </span>
        <div class="map">
          <p class="body-s-gray mb-2">{{ t("form.address.rule") }}</p>
          <GMapMap
            ref="mapInstance"
            :center="center"
            :zoom="mapZoom"
            map-type-id="terrain"
            style="width: 100%; height: 152px"
          >
            <GMapMarker
              :position="marker.position"
              :clickable="true"
            ></GMapMarker>
          </GMapMap>
        </div>
      </section>
    </div>
    <span class="flex w-full gap-4 justify-content-end">
      <Button
        class="app-general-button app-btn-cancel"
        :label="validateStep.secondaryButton"
        @click="
          route.query.edit
            ? emit('changeStep', 1)
            : router.push(localePath({ name: 'clients' }))
        "
      />
      <Button
        type="submit"
        class="app-general-button px-5"
        :class="meta.valid ? 'app-btn-primary' : 'app-btn-disabled'"
        :disabled="!meta.valid"
        :label="validateStep.principalButton"
      />
      <!-- @click="route.query.edit ? emit('changeStep', 3) : onSubmit()" -->
    </span>
  </form>
</template>

<style lang="scss" scoped>
.form-container {
  align-items: start;
  display: grid;
  gap: 80px;
  grid-template-columns: repeat(2, 1fr);
  width: 100%;
  padding: 15px 20px;
  section {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .map {
    img {
      width: 100%;
      height: 127px;
    }
  }
}
</style>
