<script lang="ts" setup>
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

/* Emits */
const emit = defineEmits(["closeModal", "onSubmit"]);
const props = defineProps({
  city: {
    type: Number,
    required: false,
  },
  municipality: {
    type: Number,
    required: false,
  },
  disabledCity: {
    type: Boolean,
    required: false,
    default: false,
  },
});
/* Variables */
const dialog = ref(true);
const planStore = usePlans();

const { getListCities: cities, getListMunicipalities: municipalities } =
  storeToRefs(planStore);
const mapZoom = ref(10); // Zoom inicial más cercano
const marker = ref({
  position: {
    lat: 0,
    lng: 0,
  },
});
const lat = ref(4.711);
const lng = ref(-74.0721);
const center = ref<{ lat: number; lng: number }>({
  lat: lat.value,
  lng: lng.value,
});

const { handleSubmit, errors, resetField, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      city: z
        .number({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      municipalityId: z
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
const { value: municipalityId } = useField<number>("municipalityId");
const { value: shippingAddress, setValue: setShipping } =
  useField<string>("shippingAddress");
const { value: complement } = useField<string>("complement");
const autocompleteOptions = ref({
  componentRestrictions: { country: "co" },
});
const mapInstance = ref(null);
const addressAutocomplete = ref(null);

const updateAutocompleteRestrictions = async (municipalityValue: number) => {
  if (!municipalityValue) return;

  const selectedMunicipality = municipalities.value.find(
    (m) => m.id === municipalityValue,
  );
  if (!selectedMunicipality) {
    console.error("Municipio no encontrado en la lista");
    return;
  }

  const municipalityName = selectedMunicipality.name;

  marker.value.position.lat = 0;
  marker.value.position.lng = 0;

  if (typeof google !== "undefined" && google.maps) {
    const geocoder = new google.maps.Geocoder();

    const results = await new Promise<google.maps.GeocoderResult[]>(
      (resolve, reject) => {
        geocoder.geocode(
          {
            address: `${municipalityName}, Colombia`,
            componentRestrictions: { country: "CO" },
          },
          (results, status) => {
            if (status === "OK" && results) {
              resolve(results);
            } else {
              reject(new Error(`Geocoding failed: ${status}`));
            }
          },
        );
      },
    );

    if (results && results[0]) {
      const location = results[0].geometry.location;
      const bounds = results[0].geometry.viewport;

      center.value = {
        lat: location.lat(),
        lng: location.lng(),
      };

      lat.value = location.lat();
      lng.value = location.lng();

      if (mapInstance.value && mapInstance.value.$mapObject) {
        const map = mapInstance.value.$mapObject;

        map.panTo(location);

        map.fitBounds(bounds);
      } else {
        mapZoom.value = 13;
      }

      if (
        addressAutocomplete.value &&
        addressAutocomplete.value.$autocomplete
      ) {
        const autocomplete = addressAutocomplete.value.$autocomplete;

        autocomplete.setBounds(bounds);
        autocomplete.setOptions({
          bounds: bounds,
          strictBounds: true,
          componentRestrictions: { country: "co" },
        });
      }
    }
  }
};
const resetMarker = () => {
  marker.value.position.lat = 0;
  marker.value.position.lng = 0;
};
const setPlace = ($event: any) => {
  resetMarker();
  if (!$event || !$event.geometry) return;

  shippingAddress.value = $event.formatted_address;

  const newLat = $event.geometry.location.lat();
  const newLng = $event.geometry.location.lng();

  lat.value = newLat;
  lng.value = newLng;
  center.value = { lat: newLat, lng: newLng };
  marker.value.position = { lat: newLat, lng: newLng };

  mapZoom.value = 17;

  if (mapInstance.value && mapInstance.value.$mapObject) {
    mapInstance.value.$mapObject.panTo($event.geometry.location);
  }
};

const input = ref();
watch(city, async (newCityValue, oldCityValue) => {
  if (newCityValue && newCityValue !== oldCityValue) {
    resetMarker();
    await planStore.getMunicipalities(newCityValue);

    resetField("shippingAddress");
    resetField("complement");
    resetField("municipalityId");
    if (addressAutocomplete.value && addressAutocomplete.value.$refs) {
      if (input.value) {
        input.value.value = "";
      }
    }
  }
});

watch(municipalityId, async (newMunicipalityValue) => {
  if (newMunicipalityValue) {
    resetMarker();
    await updateAutocompleteRestrictions(newMunicipalityValue);
  }
});
const loadInitialData = async () => {
  useLoading(true);
  await planStore.getCitiesList();
  if (props.city && props.municipality) {
    resetForm({
      values: {
        city: props.city,
        municipalityId: props.municipality,
      },
    });
    await planStore.getMunicipalities(props.city);
  }

  if (municipalityId.value) {
    updateAutocompleteRestrictions(municipalityId.value);
  }
  input.value =
    addressAutocomplete?.value?.$refs.input ||
    addressAutocomplete?.value?.$el?.querySelector("input");
  useLoading(false);
};
onMounted(() => {
  nextTick(async () => {
    await loadInitialData();
  });
});
const handleInput = (data) => {
  setShipping(data?.target?.value);
};

/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  emit("onSubmit", values);
});
watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  },
);
</script>

<template>
  <Dialog
    :visible="dialog"
    modal
    style="width: 750px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">{{ t("form.address.edit") }}</p>
    </template>
    <template #default>
      <div
        class="flex justify-content-center align-items-center gap-4 w-full px-3"
      >
        <div class="container-form">
          <span class="general-dropdown form dialog">
            <label for="city">{{ t("form.address.city") }}</label>
            <Select
              v-model="city"
              optionValue="id"
              :options="[...cities]"
              filter
              optionLabel="name"
              :disabled="disabledCity"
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
            <GeneralInputError :error="errors['city']" />
          </span>
          <span class="general-dropdown form dialog">
            <label for="city">{{ t("form.address.municipality") }}</label>
            <Select
              v-model="municipalityId"
              optionValue="id"
              :options="[...municipalities]"
              filter
              optionLabel="name"
              :disabled="disabledCity || !city"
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
            <GeneralInputError :error="errors['municipalityId']" />
          </span>
          <span class="general-input form dialog">
            <label for="shipping">{{ t("form.address.shipping") }}</label>
            <GMapAutocomplete
              ref="addressAutocomplete"
              :placeholder="t('form.address.shipping')"
              :options="autocompleteOptions"
              @place_changed="setPlace"
              :value="shippingAddress"
              @input="handleInput"
            />
            <GeneralInputError :error="errors['shippingAddress']" />
          </span>
          <span class="general-textarea form dialog">
            <label for="complement">{{ t("form.address.complement") }}</label>
            <Textarea
              v-model="complement"
              style="resize: none"
              rows="4"
              :placeholder="t('form.address.placeholderComplement')"
            />
            <GeneralInputError :error="errors['complement']" />
          </span>
        </div>

        <div class="map">
          <p>{{ t("form.address.rule") }}</p>
          <GMapMap
            ref="mapInstance"
            :center="center"
            :zoom="mapZoom"
            map-type-id="terrain"
            style="width: 100%; height: 152px"
          >
            <GMapMarker
              v-if="marker.position.lat !== 0 && marker.position.lng !== 0"
              :position="marker.position"
              :clickable="true"
            />
          </GMapMap>
        </div>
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
.pac-container {
  z-index: 10000000 !important;
}
</style>
