<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const confirmDialog = ref(false);
/* Store */
const usersStore = useUsersStore();
const { getAllRoles: roles } = storeToRefs(usersStore);
/* List */
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.users"),
    url: localePath({ name: "users" }),
  },
  {
    text: t("breadcrumb.newUser"),
    url: route.fullPath,
  },
]);
/* Variables */
const permissions = ref();
const { handleSubmit, errors, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      fullname: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` })
        .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, {
          message: t("rule.validation.alphabetic"),
        }),
      role: z
        .number({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      phone: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      email: z
        .string({ message: `${t("rule.validation.require")}` })
        .email({ message: `${t("rule.validation.email")}` })
        .min(1, { message: `${t("rule.validation.require")}` }),
    })
  ),
});

const { value: fullname } = useField<string>("fullname");
const { value: role } = useField<number>("role");
const { value: phone } = useField<string>("phone");
const { value: email } = useField<string>("email");

/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  if (confirmDialog.value === false) {
    confirmDialog.value = !confirmDialog.value;
  } else {
    useLoading(true);
    const formData = ref({
      email: values.email,
      fullName: values.fullname,
      phone: values.phone,
      role: values.role,
      platform: "backoffice",
      type: "lc",
      pushToken: "123123123",
      version: "1.0",
    });
    const response = await usersStore.createUsers(formData.value);
    if (response.status && response.code === 100) {
      useShowAlert({
        type: "success",
        message: response.message,
      });
      confirmDialog.value = !confirmDialog.value;

      router.push(localePath({ name: "users" }));
    } else {
      useShowAlert({
        type: "error",
        message: response.message,
      });
    }
    useLoading(false);
  }
});
const getList = async () => {
  await usersStore.getRoles();
};

const selectedRole = async () => {
  permissions.value = roles.value.filter((value) => value.id === role.value);
};

onMounted(() => {
  nextTick(async () => {
    await getList();
  });
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="full-content">
      <section class="flex flex-column gap-5">
        <p class="h3-primary mb-3">{{ t("users.create.newUser") }}</p>
        <div class="flex gap-8">
          <section class="flex flex-column gap-5 w-6">
            <span class="general-input form">
              <label for="fullname">{{ t("form.users.fullname") }}</label>
              <InputText
                v-model="fullname"
                type="text"
                :placeholder="t('form.users.fullname')"
              />
              <GeneralInputError :error="errors['fullname']" />
            </span>
            <span class="general-dropdown form">
              <label for="role">{{ t("form.users.role") }}</label>
              <Select
                v-model="role"
                :options="roles"
                option-value="id"
                option-label="name"
                :placeholder="t('form.users.role')"
                @change="selectedRole"
              >
                <template #dropdownicon>
                  <img
                    class="icon-arrow"
                    src="/icons/form/ic_arrow.svg"
                    alt="ic_arrow"
                  />
                </template>
                <template #option="slotProps">
                  <div class="selected-option">
                    {{ slotProps.option.name }}
                  </div>
                </template>
              </Select>
              <GeneralInputError :error="errors['role']" />
            </span>
            <span class="general-input form-group disabled-select">
              <label for="phone">{{ t("form.users.phone") }}</label>
              <div class="flex gap-3">
                <InputGroup>
                  <InputGroupAddon>
                    <Select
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
                    :placeholder="t('form.users.phone')"
                    slotChar=""
                    mask="9999999999"
                  />
                </InputGroup>
              </div>
              <GeneralInputError :error="errors['phone']" />
            </span>
            <span class="general-input form">
              <label for="email">{{ t("form.users.email") }}</label>
              <InputText
                v-model="email"
                type="text"
                :placeholder="t('form.users.email')"
              />
              <GeneralInputError :error="errors['email']" />
              <div class="flex gap-3 align-items-start mt-1">
                <img src="/icons/general/ic_info-gray.svg" alt="" />
                <p class="body-s-gray">{{ t("users.create.clarification") }}</p>
              </div>
            </span>
            <span class="flex w-full justify-content-end mt-1 gap-4">
              <Button
                class="app-general-button app-btn-cancel"
                :label="t('button.cancel')"
                @click="router.push(localePath({ name: 'users' }))"
              />
              <Button
                type="submit"
                class="app-general-button px-5"
                :class="meta.valid ? 'app-btn-primary' : 'app-btn-disabled'"
                :disabled="!meta.valid"
                :label="t('button.save')"
                @click="onSubmit"
              />
            </span>
          </section>
          <section v-if="permissions" class="w-6">
            <p class="body-m-highlighted mb-4">
              {{ t("users.create.permissionsAndAccess") }}
            </p>
            <div v-for="item in permissions[0].permits" :key="item">
              <div class="flex align-items-center gap-2 mb-3">
                <span>
                  <div class="item-list">
                    <div class="sub-item"></div>
                  </div>
                </span>
                <p class="body-m">{{ item.name }}</p>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
    <Dialog
      :visible="confirmDialog"
      modal
      style="width: 450px"
      class="general-dialog"
      :draggable="false"
    >
      <template #header>
        <p class="title">
          {{ t("users.create.modal.title") }}
        </p>
      </template>
      <template #default>
        <div v-if="confirmDialog">
          <p>
            {{ t("users.create.modal.description") }}
          </p>
          <span>
            <p class="body-m-highlighted">
              {{ fullname }}
            </p>
            <p class="body-m-highlighted">
              {{ email }}
            </p>
          </span>
          <p>
            {{ t("users.create.modal.question") }}
          </p>
        </div>
      </template>
      <template #footer>
        <span class="flex gap-4">
          <Button
            class="app-general-button app-btn-cancel"
            :label="t('button.cancel')"
            @click="confirmDialog = !confirmDialog"
          />
          <Button
            type="submit"
            class="app-general-button app-btn-primary px-5"
            :label="t('button.confirm')"
            @click="onSubmit"
          />
        </span>
      </template>
    </Dialog>
  </div>
</template>

<style scoped lang="scss">
.full-content {
  margin: 2rem auto 0 100px;
  @media (width <= 1200px) {
    margin-left: 0;
  }
  .item-list {
    width: 17px;
    height: 17px;
    background-color: rgba($secondary, 0.2);
    border-radius: 50%;
    display: flex;
    .sub-item {
      width: 7px;
      height: 7px;
      background-color: $secondary;
      border-radius: 50%;
      margin: auto;
    }
  }
}
</style>
