<script lang="ts" setup>
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

/* Emits */
const emit = defineEmits(["closeModal", "onSubmit"]);
const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
});

/* Variables */
const dialog = ref(true);
const orderStore = useOrderStore();
const planStore = usePlans();
const { getListMunicipalities: municipalities, getListCities: cities } =
  storeToRefs(planStore);
const mapZoom = ref(10);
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

const isInitialized = ref(false);
const isUpdatingCity = ref(false);

const { handleSubmit, meta, errors, resetField, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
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
      predetermined: z.boolean().optional().default(true),
    }),
  ),
});

const { value: city } = useField<number>("city");
const { value: municipality } = useField<number>("municipality");
const { value: predetermined } = useField<boolean>("predetermined");
const { value: shippingAddress, setValue: setShipping } =
  useField<string>("shippingAddress");
const { value: complement } = useField<string>("complement");
const autocompleteOptions = ref({
  componentRestrictions: { country: "co" },
});
const mapInstance = ref(null);
const addressAutocomplete = ref(null);
const input = ref();

const updateAutocompleteRestrictions = async (
  municipalityValue: number,
  shouldResetMarker: boolean = true,
) => {
  if (!municipalityValue) return;

  const selectedCity = municipalities.value.find(
    (c) => c.id === municipalityValue,
  );
  if (!selectedCity) {
    console.error("Municipio no encontrado en la lista", selectedCity);
    return;
  }

  const cityName = selectedCity.name;

  if (typeof google !== "undefined" && google.maps) {
    const geocoder = new google.maps.Geocoder();

    try {
      const results = await new Promise<google.maps.GeocoderResult[]>(
        (resolve, reject) => {
          geocoder.geocode(
            {
              address: `${cityName}, Colombia`,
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
        const cityLocation = results[0].geometry.location;
        const cityBounds = results[0].geometry.viewport;

        if (
          shouldResetMarker ||
          (marker.value.position.lat === 0 && marker.value.position.lng === 0)
        ) {
          center.value = {
            lat: cityLocation.lat(),
            lng: cityLocation.lng(),
          };
          lat.value = cityLocation.lat();
          lng.value = cityLocation.lng();
        }

        if (mapInstance.value && mapInstance.value.$mapObject) {
          const map = mapInstance.value.$mapObject;

          if (
            !shouldResetMarker &&
            marker.value.position.lat !== 0 &&
            marker.value.position.lng !== 0
          ) {
            map.panTo(
              new google.maps.LatLng(
                marker.value.position.lat,
                marker.value.position.lng,
              ),
            );
            map.setZoom(17);
          } else {
            map.fitBounds(cityBounds);
          }
        } else {
          mapZoom.value = 13;
        }

        if (
          addressAutocomplete.value &&
          addressAutocomplete.value.$autocomplete
        ) {
          const autocomplete = addressAutocomplete.value.$autocomplete;
          autocomplete.setBounds(cityBounds);
          autocomplete.setOptions({
            bounds: cityBounds,
            strictBounds: true,
            componentRestrictions: { country: "co" },
          });
        }
      }
    } catch (error) {
      console.error("Error en geocoding:", error);
    }
  }
};

const resetMarker = () => {
  marker.value.position.lat = 0;
  marker.value.position.lng = 0;
};

const setPlace = ($event: any) => {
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

const getMunicipalities = async (_data: any) => {
  await planStore.getMunicipalities(_data);
};

watch(city, async (newCityValue, oldCityValue) => {
  if (!isInitialized.value) return;
  if (newCityValue === oldCityValue) return;

  if (newCityValue) {
    resetField("municipality");
    await getMunicipalities(newCityValue);
  }
});

watch(municipality, async (newMunicipalityValue, oldMunicipalityValue) => {
  if (!isInitialized.value) return;
  if (newMunicipalityValue === oldMunicipalityValue) return;

  if (newMunicipalityValue) {
    isUpdatingCity.value = true;

    resetMarker();

    await updateAutocompleteRestrictions(newMunicipalityValue, true);

    setShipping("");

    isUpdatingCity.value = false;
  }
});

onMounted(async () => {
  nextTick(async () => {
    await planStore.getCitiesList();

    if (props.data.latitude && props.data.longitude) {
      const initialLat = +props.data.latitude;
      const initialLng = +props.data.longitude;

      marker.value.position = {
        lat: initialLat,
        lng: initialLng,
      };

      center.value = {
        lat: initialLat,
        lng: initialLng,
      };

      lat.value = initialLat;
      lng.value = initialLng;

      if (props.data.address) {
        mapZoom.value = 17;
      }
    }

    await nextTick();

    resetForm({
      values: {
        city: props.data.cities?.cityGroup.id,
        municipality: props.data.cities?.id,
        shippingAddress: props.data.address || "",
        complement: props.data.complement || "",
        predetermined: props.data.predetermined ?? true,
      },
    });

    await nextTick();

    if (props.data.cities?.cityGroup.id) {
      await getMunicipalities(props.data.cities?.cityGroup.id);
    }

    await nextTick();

    if (props.data.cities?.id) {
      await updateAutocompleteRestrictions(
        props.data.cities?.id,
        false, // No resetear el marcador en la carga inicial
      );
    }

    isInitialized.value = true;
  });
});

const handleInput = (data) => {
  setShipping(data?.target?.value);
};

/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  console.log({
    values,
    cordinates: {
      lat: marker.value.position.lat || center.value.lat,
      lng: marker.value.position.lng || center.value.lng,
    },
  });

  emit("onSubmit", {
    values,
    coordinates: {
      lat: marker.value.position.lat || center.value.lat,
      lng: marker.value.position.lng || center.value.lng,
    },
  });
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
      <p class="title">{{ t("form.address.editOld") }}</p>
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
              :placeholder="t('form.address.select')"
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

          <span class="general-dropdown form dialog">
            <label for="municipality">{{
              t("form.address.municipality")
            }}</label>
            <Select
              v-model="municipality"
              optionValue="id"
              :options="[...municipalities]"
              filter
              optionLabel="name"
              :disabled="!city"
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
            <GeneralInputError :error="errors['municipality']" />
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
            <GeneralInputError
              v-if="meta.touched"
              :error="errors['shippingAddress']"
            />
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
          <div class="flex align-items-center gap-2">
            <Checkbox v-model="predetermined" binary />
            <p>Marcar como predeterminada</p>
          </div>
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
