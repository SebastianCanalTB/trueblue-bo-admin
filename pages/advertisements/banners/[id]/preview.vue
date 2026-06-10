<template>
  <div class="preview-container">
    <h2>Previsualización</h2>
    {{ oldPreviewData }}

    <div class="preview-frame-container">
      <iframe
        ref="previewFrame"
        :src="urlProyectoLa"
        width="100%"
        height="600px"
      ></iframe>
    </div>
    <div>
      <video
        ref="videoElement"
        autoplay
        muted
        playsinline
        loop
        class="background-video"
      >
        <source :src="oldPreviewData.banner" type="video/mp4" />
        {{ $t("home.sectionOne.notSupported") }}
      </video>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
const bannerStore = useBannerStore();
const { getBanner: bannerById } = storeToRefs(bannerStore);
const oldPreviewData = JSON.parse(sessionStorage.getItem("bannerPreviewData"));

const router = useRouter();
const localePath = useLocalePath();
const route = useRoute();
// URL del proyecto "la"
const urlProyectoLa = ref(`https://truweb.inkubo.co/`);
const previewFrame = ref<HTMLIFrameElement | null>(null);
const secondaryUrl = ref();
const getSecondaryUrl = () => {
  if (useSearchItemJson("id", bannerById.value)) {
  } else {
    router.push(
      localePath({
        name: "advertisements-banners-id-edit",
        params: { id: route.params.id },
      })
    );
  }
};
// Lista de videos disponibles para previsualizar
const videosDisponibles = ref([
  { nombre: "Video Original", ruta: "/videos/video_portada_web.mp4" },
  { nombre: "Video Alternativo 1", ruta: "/videos/prueba.mp4" },
  { nombre: "Video Alternativo 2", ruta: "/videos/video_perro_loading.mp4" },
]);

const seleccionarVideo = (rutaVideo: string) => {
  console.log("Seleccionando video:", rutaVideo);

  if (previewFrame.value?.contentWindow) {
    console.log("Enviando mensaje al iframe...");

    setTimeout(() => {
      previewFrame.value?.contentWindow?.postMessage(
        {
          tipo: "cambiarVideo",
          ruta: 'https://d2jsd4v1xgq176.cloudfront.net/p2p-prod/users/clubs/6442df4365842c94f11fbf2703ea18cc3719b538-1745748959052.MOV',
        },
        urlProyectoLa.value
      );
      console.log("Mensaje enviado");
    }, 100);
  } else {
    console.error(
      "El iframe no está disponible o no se ha cargado completamente"
    );
  }
};

onMounted(() => {
  nextTick(() => {
    getSecondaryUrl();
    window.addEventListener("message", (event) => {
      if (event.origin.startsWith("https://truweb.inkubo.co")) {
        console.log('Respuesta recibida del proyecto "la":', event.data);
      }
    });

    // Verificar cuando el iframe está cargado
    if (previewFrame.value) {
      previewFrame.value.onload = () => {
        console.log("Iframe cargado correctamente");
        setTimeout(() => {
          seleccionarVideo(oldPreviewData.banner);
        }, 5000);
      };
    }
  });
});
</script>

<style scoped>
.preview-container {
  padding: 20px;
}

.video-selector {
  margin-bottom: 20px;
}

.video-options {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.video-option {
  cursor: pointer;
  border: 2px solid #ddd;
  border-radius: 4px;
  padding: 5px;
  transition: border-color 0.3s;
}

.video-option:hover {
  border-color: #42b983;
}

.video-name {
  text-align: center;
  margin-top: 5px;
  font-size: 0.9em;
}

.preview-frame-container {
  border: 1px solid #ddd;
  border-radius: 4px;
}

.video-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 200px;
  height: 120px;
  border: 2px dashed #ddd;
  border-radius: 4px;
}
</style>
