<script setup lang="ts">
import debounce from "lodash/debounce";

/** props */
const props = defineProps({
  image: {
    type: String,
    required: true,
  },
  stencilProps: {
    type: Object,
    required: false,
    default: () => ({
      handlers: {},
      movable: false,
      resizable: false,
    }),
  },
  limitations: {
    type: Object,
    required: false,
    default: () => ({}),
  },
  stencilcomponent: {
    type: String,
    required: false,
    default: "",
  },
});
const porcentage = ref(0);
const zoomCroopper = ref(0);
const cropper = ref();
const img = computed({
  get: () => props.image,
  set: (newValue) => {
    // emit('update:modelValue', newValue)
  },
});

const propsCalcule = computed(() => {
  const limitations = props.limitations;
  return {
    "stencil-props": props.stencilProps,
    "resize-image": {
      adjustStencil: false,
    },
    ...(limitations.maxHeight ? { maxHeight: limitations.maxHeight } : {}),
    ...(limitations.maxWidth ? { maxWidth: limitations.maxWidth } : {}),
    ...(limitations.minHeight ? { minHeight: limitations.minHeight } : {}),
    ...(limitations.minWidth ? { minWidth: limitations.minWidth } : {}),
    ...(props.stencilcomponent
      ? { stencilComponent: props.stencilcomponent }
      : {}),
  };
});

/** methods */
const addOrMin = (type: string) => {
  if (type === "min" && porcentage.value > 0) {
    porcentage.value--;
  }

  if (type === "add" && porcentage.value < 100) {
    porcentage.value++;
  }
  changeZoom();
};

const changeZoom = debounce(() => {
  const normalizedValue = porcentage.value / 100;
  onZoom(normalizedValue);
}, 500);

const defaultSize = ({ imageSize, visibleArea }) => {
  return {
    width: (visibleArea || imageSize).width,
    height: (visibleArea || imageSize).height,
  };
};
const getCroppedImageFile = () => {
  return new Promise<{ file: File; base64: string }>((resolve, reject) => {
    const { canvas } = cropper.value.getResult();
    if (!canvas) {
      return reject(new Error("No se pudo obtener el canvas de la imagen"));
    }

    // Detectar el tipo de imagen original
    const mimeType = cropper.value.src.split(".").pop().toLowerCase();
    const validMimeTypes = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
    };
    const imageType = validMimeTypes[mimeType] || "image/png";

    canvas.toBlob((blob) => {
      if (!blob) {
        return reject(new Error("No se pudo generar el blob de la imagen"));
      }

      const file = new File(
        [blob],
        `cropped-image.${imageType.split("/")[1]}`,
        {
          lastModified: Date.now(),
          type: imageType,
        }
      );

      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        resolve({ file, base64 });
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    }, imageType);
  });
};

const zoom = (factor: number) => {
  cropper.value.zoom(factor);
};

const onChange = (e) => {
  if (cropper.value) {
    const { coordinates, imageSize } = cropper.value;
    if (
      imageSize.width / imageSize.height >
      coordinates.width / coordinates.height
    ) {
      // Determine the position of slider bullet
      // It's 0 if the stencil has the maximum size and it's 1 if the has the minimum size
      zoomCroopper.value =
        (cropper.value.imageSize.height - cropper.value.coordinates.height) /
        (cropper.value.imageSize.height -
          cropper.value.sizeRestrictions.minHeight);
    } else {
      zoomCroopper.value =
        (cropper.value.imageSize.width - cropper.value.coordinates.width) /
        (cropper.value.imageSize.width -
          cropper.value.sizeRestrictions.minWidth);
    }
  }

  porcentage.value = (100 * zoomCroopper.value) / 1;
};

const onZoom = (value) => {
  if (cropper.value) {
    if (cropper.value.imageSize.height < cropper.value.imageSize.width) {
      const minHeight = cropper.value.sizeRestrictions.minHeight;
      const imageHeight = cropper.value.imageSize.height;
      // Determine the current absolute zoom and the new absolute zoom
      // to calculate the sought relative zoom value
      zoom(
        (imageHeight - zoomCroopper.value * (imageHeight - minHeight)) /
          (imageHeight - value * (imageHeight - minHeight))
      );
    } else {
      const minWidth = cropper.value.sizeRestrictions.minWidth;
      const imageWidth = cropper.value.imageSize.width;
      zoom(
        (imageWidth - zoomCroopper.value * (imageWidth - minWidth)) /
          (imageWidth - value * (imageWidth - minWidth))
      );
    }
  }
};

const updateSize = ({ coordinates }) => {
  console.log(coordinates);
};

defineExpose({
  getCroppedImageFile,
  zoom,
  cropper,
});
</script>
<template>
  <div class="cropper">
    <Cropper
      :ref="(el) => (cropper = el)"
      :src="img"
      :default-size="defaultSize"
      image-restriction="stencil"
      v-bind="propsCalcule"
      @change="onChange"
    />
  </div>
  <div>
    <div class="zoom-cropper mt-5">
      <div class="minus" @click="addOrMin('min')">
        <img src="/icons/ic_zoomOut.svg" alt="minus" />
      </div>
      <div class="porcentage">
        <Slider v-model="porcentage" @change="changeZoom" />
      </div>

      <div class="add" @click="addOrMin('add')">
        <img src="/icons/ic_zoomIn.svg" alt="minus" />
      </div>
    </div>
  </div>
</template>
