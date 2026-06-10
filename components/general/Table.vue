<script setup lang="ts">
import type { TableHeaders } from "~/interfaces/Table.interface";
/** emits */
const emit = defineEmits([
  "edit-item",
  "reload",
  "view-details",
  "toggle-status",
  "show-menu",
  "change-page",
  "change-rows",
]);
/** props */
const props = defineProps({
  headers: {
    type: Array as PropType<TableHeaders[]>,
    required: true,
  },
  fields: {
    type: Array as PropType<unknown[]>,
    required: true,
  },
  empty: {
    type: String,
    required: false,
    default: "",
  },
  loading: {
    type: Boolean,
    required: false,
    default: false,
  },
  limit: {
    type: Number,
    required: true,
  },
  pages: {
    type: Number,
    required: true,
  },
  currentPage: {
    type: Number,
    default: 1,
  },
  paginator: {
    type: Boolean,
    default: true,
    required: false,
  },
  viewRegisterPaginator: {
    type: Boolean,
    default: true,
    required: false,
  },
  disableInput: {
    type: Boolean,
    required: false,
  },
  hoverField: {
    type: String,
    default: "",
    required: false,
  },
  offset: {
    type: Number,
    required: false,
    default: 0,
  },
});

/** variables */
const route = useRoute();
const { t } = useI18n();
const first = computed(() => (props.currentPage - 1) * props.limit);

// methods
const searchField = (path, data) => {
  return useSearchItemJson(path, data);
};

const getEnum = (_value: any, _action: string) => {
  let text = "";

  switch (_action) {
    case "role":
      text = t(`table.enums.role.${_value}`);
      break;
    default:
      break;
  }

  return text;
};

const pageFirst = computed({
  get: () => props.offset,
  set: (newValue) => {},
});
const onPage = (event: any) => {
  emit("change-page", event);
};
</script>

<template>
  <div class="app-container-table">
    <div class="table-project" :class="hoverField">
      <DataTable :value="fields" responsive-layout="scroll" :loading="loading">
        <Column
          v-for="(item, index) of headers"
          :key="index"
          :header="item.header"
          :header-style="item.headerStyle"
          :header-class="item.headerClass"
        >
          <template #body="slotProps">
            <div
              v-if="item.type === 'custom-menu'"
              @click.stop="emit('show-menu', $event, slotProps.data)"
            >
              <i class="pi pi-ellipsis-h"></i>
            </div>

            <Button
              v-else-if="item.type === 'link'"
              class="py-0 app-general-button app-btn-transparent principal-title border"
              :class="item.fieldClass"
              @click="emit('view-details', slotProps.data)"
            >
              {{ searchField(item.field, slotProps.data) }}
            </Button>
            <Button
              v-else-if="item.type === 'link-truncated'"
              class="py-0 app-general-button app-btn-transparent principal-title border"
              :class="item.fieldClass"
              @click="emit('view-details', slotProps.data)"
            >
              {{ useTruncateText(searchField(item.field, slotProps.data), 7) }}
            </Button>
            <div v-else-if="item.type === 'list'">
              <div v-for="data in searchField(item.field, slotProps.data)">
                <p class="mb-2">
                  {{ data.products.name }}
                </p>
              </div>
            </div>
            <div v-else-if="item.type === 'products-list'">
              <p
                v-for="data in searchField(item.field, slotProps.data)"
                class="mb-2"
              >
                {{ data.numberOfPackages }} x {{ data.name }}
              </p>
            </div>
            <div v-else-if="item.type === 'see-message'" class="py-3">
              <Button
                class="py-3 app-general-button app-btn-transparent principal-title border"
                @click="emit('edit-item', slotProps.data)"
              >
                {{ t("text.seeMessage") }}
              </Button>
            </div>
            <p v-else-if="item.type === 'longText'">
              {{ truncateText(searchField(item.field, slotProps.data), 14) }}
            </p>
            <p v-else-if="item.type === 'long-words'" :class="item.fieldClass">
              {{ useTruncateText(searchField(item.field, slotProps.data), 9) }}
            </p>

            <div v-else-if="item.type === 'toggle'">
              <span class="general-switch solo-tables">
                <ToggleSwitch
                  :model-value="searchField(item.field, slotProps.data)"
                  @update:modelValue="
                    () => emit('toggle-status', slotProps.data)
                  "
                />
              </span>
            </div>
            <div v-else-if="item.type === 'value'">
              <p>
                {{
                  searchField(item.typeValue, slotProps.data) === "Porcentual"
                    ? `${searchField(item.field, slotProps.data)}%`
                    : useFormatPrice(searchField(item.field, slotProps.data))
                }}
              </p>
            </div>
            <div v-else-if="item.type === 'status-change'">
              <p
                v-if="
                  searchField(item.field, slotProps.data)?.toLowerCase() !==
                  'paid'
                "
                class="status"
                :class="searchField(item.field, slotProps.data)?.toLowerCase()"
              >
                {{
                  searchField(item.field, slotProps.data)
                    ? t(
                        `table.enums.status.${searchField(item.field, slotProps.data)?.toLowerCase()}`,
                      )
                    : "-"
                }}
              </p>
              <GeneralTableStatusPayment
                v-else
                :id="route.params.id"
                :status="searchField(item.field, slotProps.data).toLowerCase()"
                @reload="$emit('reload')"
              />
            </div>
            <p v-else-if="item.type === 'description'" class="description">
              {{ searchField(item.field, slotProps.data) }}
            </p>
            <p
              v-else-if="item.type === 'fullname'"
              class="color-p-black border name"
            >
              {{ searchField(item.field, slotProps.data) }}
              {{ searchField(item.lastname, slotProps.data) }}
            </p>
            <p
              v-else-if="item.type === 'name'"
              class="color-p-black border name"
            >
              {{ searchField(item.field, slotProps.data) }}
            </p>
            <p v-else-if="item.type === 'date'">
              {{
                searchField(item.field, slotProps.data)
                  ? useFormatDate(
                      searchField(item.field, slotProps.data),
                      "date-table",
                    )
                  : "-"
              }}
            </p>

            <p v-else-if="item.type === 'date-time'">
              {{
                searchField(item.field, slotProps.data)
                  ? useFormatDate(
                      searchField(item.field, slotProps.data),
                      "date-time",
                    )
                  : "-"
              }}
            </p>
            <p
              v-else-if="item.type === 'status'"
              class="status"
              :class="searchField(item.field, slotProps.data)?.toLowerCase()"
            >
              {{
                searchField(item.field, slotProps.data)
                  ? t(
                      `table.enums.status.${searchField(item.field, slotProps.data)?.toLowerCase()}`,
                    )
                  : "-"
              }}
            </p>
            <p v-else-if="item.type === 'stampStatus'">
              {{
                searchField(item.field, slotProps.data)
                  ? t(
                      `table.enums.stampStatus.${searchField(item.field, slotProps.data)}`,
                    )
                  : "-"
              }}
            </p>
            <p v-else-if="item.type === 'separator'">/</p>
            <p v-else-if="item.type === 'couponsCreated'">
              {{
                !searchField(item.field, slotProps.data)
                  ? t("table.filters.unlimited")
                  : searchField(item.field, slotProps.data)
              }}
            </p>
            <p v-else-if="item.type === 'typeCoupon'">
              {{
                searchField(item.field, slotProps.data) === "Porcentual"
                  ? t("table.coupons.principal.percentage")
                  : searchField(item.field, slotProps.data) === "Valor"
                    ? t("table.coupons.principal.value")
                    : t("table.coupons.principal.price")
              }}
            </p>
            <p v-else-if="item.type === 'role'">
              {{
                t(
                  `table.enums.roles.${searchField(item.field, slotProps.data)}`,
                )
              }}
            </p>
            <p
              v-else-if="item.type === 'only-text-status'"
              class="text-status"
              :class="searchField(item.field, slotProps.data)"
            >
              {{
                t(
                  `table.enums.status.${searchField(item.field, slotProps.data)}`,
                )
              }}
            </p>
            <p
              v-else-if="item.type === 'mixedFood'"
              :class="searchField(item.field, slotProps.data)"
            >
              {{
                t(
                  `table.enums.mixed.${searchField(item.field, slotProps.data)}`,
                )
              }}
            </p>
            <Button
              v-else-if="item.type === 'questions'"
              @click="emit('edit-item', slotProps.data)"
              type="button"
              class="app-general-button app-btn-questions p-2"
            >
              <span>
                {{ searchField(item.field, slotProps.data) }}
              </span>
              <i class="pi pi-plus" style="color: #003b71; font-size: 14px"></i>
              Agregar
            </Button>
            <!-- <p v-else-if="item.type === 'age'">
              {{
                useFormatAge(
                  searchField(item.yearField || item.field, slotProps.data),
                  searchField(item.monthField, slotProps.data)
                )
              }}
            </p> -->
            <div v-else-if="item.type === 'photo'" class="img-products">
              <img
                :src="searchField(item.field, slotProps.data)"
                alt="Producto"
                width="53px"
                height="64px"
              />
            </div>
            <p v-else-if="item.type === 'grams'">
              {{ slotProps.data["amount(gr)"] ?? 0 }}
            </p>
            <div v-else-if="item.type === 'banner-img'" class="banner-img">
              <video
                v-if="searchField(item.field, slotProps.data).includes('mp4')"
                :src="searchField(item.field, slotProps.data)"
                autoplay
                :loop="true"
              ></video>
              <img
                v-else-if="searchField(item.field, slotProps.data)"
                :src="searchField(item.field, slotProps.data)"
                alt="Producto"
              />
              <p v-if="!searchField(item.field, slotProps.data)">N/A</p>
            </div>
            <div
              v-else-if="item.type === 'multiple-items-amount'"
              class="multiple-items"
            >
              <p
                v-for="(ref, index) in searchField(item.field, slotProps.data)"
                :key="index"
                class="mb-1 mt-2"
              >
                {{ ref.amount }}g
              </p>
            </div>
            <div
              v-else-if="item.type === 'multiple-items-price'"
              class="multiple-items"
            >
              <p
                v-for="(ref, index) in searchField(item.field, slotProps.data)"
                :key="index"
                class="mb-1 mt-2"
              >
                {{ useFormatPrice(ref.price) }}
              </p>
            </div>
            <p v-else-if="item.type === 'quantity'" class="quantity">
              {{ searchField(item.field, slotProps.data) }}
            </p>
            <p v-else-if="item.type === 'quantity-products'" class="quantity">
              {{ slotProps.data[item.field] }}
            </p>
            <p v-else-if="item.type === 'age'">
              {{
                useFormatAge(
                  searchField(item.yearField || item.field, slotProps.data),
                  searchField(item.monthField, slotProps.data),
                )
              }}
            </p>
            <p v-else-if="item.type === 'weight'" class="text-center">
              {{ searchField(item.field, slotProps.data) + " Kg" }}
            </p>
            <div v-else-if="item.type === 'price'">
              <p
                v-if="searchField(item.field, slotProps.data)"
                class="text-center"
              >
                {{ useFormatPrice(searchField(item.field, slotProps.data)) }}
              </p>
              <p
                v-else-if="!searchField(item.field, slotProps.data)"
                class="text-center"
              >
                N/A
              </p>
            </div>
            <p v-else-if="item.type === 'price'" class="text-center"></p>
            <div v-else-if="item.type === 'new-link'">
              <p v-if="searchField(item.field, slotProps.data) === ''">N/A</p>
              <nuxt-link
                v-else
                :href="searchField(item.field, slotProps.data)"
                target="_blank"
                rel="noopener noreferrer"
                class="py-0 app-general-button app-btn-transparent principal-title border"
              >
                Link
                <i class="pi pi-arrow-up-right" style="font-size: 12px"></i>
              </nuxt-link>
            </div>

            <GeneralTableStatus
              v-else-if="item.type === 'state'"
              :id="slotProps.data.id"
              :status="searchField(item.field, slotProps.data)"
              :service="item.service"
              :request="item.request"
              @reload="$emit('reload')"
            />

            <p v-else-if="item.type === 'enum'">
              {{ getEnum(searchField(item.field, slotProps.data), item.enum) }}
            </p>

            <p v-else class="m-0" :class="item.fieldClass">
              {{ searchField(item.field, slotProps.data) }}
            </p>

            <p v-if="item.subField" class="m-0" :class="item.subFieldClass">
              {{ searchField(item.subField, slotProps.data) }}
            </p>
          </template>
        </Column>
        <template #loading>
          <p id="loading-text">{{ $t("table.loading") }}</p>
        </template>
        <template #empty>
          <GeneralEmptyTable :message="empty" />
        </template>
      </DataTable>
    </div>
    <GeneralCustomPaginator
      v-if="paginator"
      v-model="pageFirst"
      :rows="limit"
      :total-records="pages"
      @page="onPage($event)"
    />
  </div>
</template>
