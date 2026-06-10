<script setup lang="ts">
const $emit = defineEmits(["page", "update:modelValue"]);

const props = defineProps({
  modelValue: {
    type: Number,
    default: 0,
  },
  rows: {
    type: Number,
    required: true,
  },
  totalRecords: {
    type: Number,
    required: true,
  },
  rowsPerPageOptions: {
    type: Array as PropType<number[]>,
    default: () => [5, 10, 20],
  },
});

const { t } = useI18n();

const currentPageOffset = ref(props.modelValue); // offset 0, 1, 2...
const rowsPerPage = ref(props.rows);

const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.totalRecords / rowsPerPage.value))
);

const inputPage = ref(currentPageOffset.value + 1); // visible page = offset + 1

/** Actualiza inputPage si el offset cambia desde fuera */
watch(
  () => props.modelValue,
  (newVal) => {
    currentPageOffset.value = newVal;
    inputPage.value = newVal + 1;
  }
);

watch(
  () => props.rows,
  (newVal) => {
    rowsPerPage.value = newVal;
  }
);

watch(currentPageOffset, (newOffset) => {
  inputPage.value = newOffset + 1;
  $emit("update:modelValue", newOffset);
  $emit("page", { page: newOffset, rows: rowsPerPage.value });
});

/** Cambia página por tipo: 'next' o 'prev' */
function changePage(type: "next" | "last") {
  if (type === "next" && currentPageOffset.value < totalPages.value - 1) {
    currentPageOffset.value++;
  }
  if (type === "last" && currentPageOffset.value > 0) {
    currentPageOffset.value--;
  }
}

/** Cuando cambia input manual del número de página */
function changeInputPage(event: any) {
  let value = Number(event?.value) || 1;
  value = Math.min(Math.max(1, value), totalPages.value);
  inputPage.value = value;
  currentPageOffset.value = value - 1;
}

/** Cambio en el número de filas por página */
function changeRows() {
  currentPageOffset.value = 0;
  $emit("page", { page: currentPageOffset.value, rows: rowsPerPage.value });
}
</script>

<template>
  <div class="paginator">
    <!-- Selección de filas por página -->
    <div class="rows-items-page">
      <div class="entries general-dropdown paginator">
        <p>{{ $t("paginator.display") }}</p>
        <Select
          v-model="rowsPerPage"
          :options="rowsPerPageOptions"
          @change="changeRows"
        >
          <template #dropdownicon>
            <i
              class="pi pi-chevron-down icon-dropdown"
              style="font-size: 12px"
            ></i>
          </template>
          <template #option="slotProps">
            <div class="paginator">
              {{ slotProps.option }}
            </div>
          </template>
        </Select>
        <p>{{ $t("paginator.entries") }}</p>
      </div>
    </div>

    <!-- Navegación por input directo -->
    <div class="middleEntries">
      <p>{{ $t("paginator.page") }}</p>
      <InputNumber
        v-model="inputPage"
        :min="1"
        :max="totalPages"
        :use-grouping="false"
        @input="changeInputPage"
      />
      <p>{{ $t("paginator.from") }} {{ totalPages }}</p>
    </div>

    <!-- Botones de navegación -->
    <div class="flex">
      <!-- Botón anterior -->
      <Button
        class="link-btn-pag prev flex tw-gap-[10px] tw-px-2"
        :class="{
          active: currentPageOffset > 0,
          disabledBack: currentPageOffset === 0,
        }"
        @click="changePage('last')"
        :disabled="currentPageOffset === 0"
      >
        <i class="pi pi-angle-left font-bold" />
        {{ $t("paginator.previousPage") }}
      </Button>
      <!-- Botón siguiente -->
      <Button
        class="link-btn-pag flex tw-gap-[10px] tw-px-3"
        :class="{
          active: currentPageOffset < totalPages - 1,
          disabledBack: currentPageOffset >= totalPages - 1,
        }"
        @click="changePage('next')"
        :disabled="currentPageOffset >= totalPages - 1"
      >
        {{ $t("paginator.nextPage") }}
        <i class="pi pi-angle-right font-bold" />
      </Button>
    </div>
  </div>
</template>

<style lang="scss">
.paginator {
  color: $color-1a1a29;
  display: flex;
  justify-content: space-between;
  p {
    font-size: $font-size-12;
    font-family: "heading-pro-treble-bold";
    color: #878892;
  }
  .entries {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 17px;
    max-width: 95px;
  }
  .middleEntries {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 17px;
    input {
      border: 1px solid $color-black-3 !important;
      border-radius: 8px;
      width: 58px;
      height: 32px;
      font-family: "heading-pro-treble-bold";
      color: $color-1a1a29;
      text-align: center;
      &:hover,
      &:focus {
        border: 1px solid $color-black-3 !important;
      }
    }
  }
}
.link-btn-pag {
  color: $color-1a1a29;
  background-color: transparent;
  border: none;
  font-size: $font-size-12 !important;
  font-family: "heading-pro-treble-bold" !important;
  i.pi {
    color: $primary-1 !important;
  }
  &.link-btn-pag:hover {
    background-color: transparent;
    border: none;
    color: $color-1a1a29;
  }
  .prev {
    color: $color-1a1a29;
    text-decoration: none;

    &.prev:hover {
      background-color: transparent;
      border: none;
      color: $color-1a1a29;
    }
  }
}
</style>
