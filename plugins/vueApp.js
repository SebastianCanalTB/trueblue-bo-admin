import { defineNuxtPlugin } from "#app";
import { Cropper } from "vue-advanced-cropper";
import "vue-advanced-cropper/dist/style.css";
import VueGoogleMaps from "@fawmi/vue-google-maps";
import equal from "fast-deep-equal";

export default defineNuxtPlugin((nuxtApp) => {
const config = useRuntimeConfig()
  nuxtApp.vueApp.component("Cropper", Cropper);
  nuxtApp.vueApp.use(VueGoogleMaps, {
    load: {
      key: config.public.keymaps,
      libraries: "places",
    },
  });
  nuxtApp.hook("app:beforeMount", async () => {
    await generateAccessToken()
  });
});
