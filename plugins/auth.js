 import { storeToRefs } from 'pinia'

export default defineNuxtPlugin(() => {
   addRouteMiddleware(
     'global-middleware',
     (to) => {
       /** nuxt app */
       const nuxtApp = useNuxtApp()
       /** stores */
       const onboardingStore = useOnboardingStore()
       const { getLoginUser: userData } = storeToRefs(onboardingStore)

       if (to.path === '/' && userData.value) {
         return navigateTo(nuxtApp?.$localePath({ name: 'plans' }))
       }

       if (Object.entries(to.meta).length === 0 && !userData.value?.id) {
         return navigateTo(nuxtApp?.$localePath({ name: 'index' }))
       }
     },
     { global: true },
   )
 })
