<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { Status } from "~/interfaces/Enums.interface";
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const openModal = ref(false);
const historyRef = ref();
/* Store */
const usersStore = useUsersStore();
const systemStore = useSystemStore();
const { getUserDetail: user, getAllRoles: roles } = storeToRefs(usersStore);
const { getModalData: modalData } = storeToRefs(systemStore);
/* List */
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));

const listRoutes = computed(() => [
  {
    text: t("breadcrumb.users"),
    url: localePath({ name: "users" }),
  },
  {
    text: t("breadcrumb.editUser"),
    url: route.fullPath,
  },
]);
/* Variables */
const permissions = ref();
const { handleSubmit, errors, meta, values, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      fullname: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") })
        .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, {
          message: t("rule.validation.alphabetic"),
        }),
      role: z
        .number({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      phone: z
        .string({ message: t("rule.validation.requireForm") })
        .min(1, { message: t("rule.validation.requireForm") }),
      email: z
        .string({ message: t("rule.validation.require") })
        .email({ message: t("rule.validation.email") })
        .min(1, { message: t("rule.validation.require") }),
    })
  ),
});

const { value: fullname } = useField<string>("fullname");
const { value: role } = useField<number>("role");
const { value: phone } = useField<string>("phone");
const { value: email } = useField<string>("email");

/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  const formData = ref({
    fullName: values.fullname,
    phone: values.phone,
    role: values.role,
  });

  const response = await usersStore.updateUsers(
    formData.value,
    route.params.id
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(localePath({ name: "users" }));
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
});

const setInformation = () => {
  resetForm({
    values: {
      fullname: useSearchItemJson("fullName", user.value),
      phone: useSearchItemJson("phone", user.value),
      role: useSearchItemJson("role.id", user.value),
      email: useSearchItemJson("email", user.value),
    },
  });
};

const getList = async () => {
  useLoading(true);
  await usersStore.getRoles();
  await usersStore.getCustomerDetail(route.params.id);
  historyRef.value.getSecondaryLog();
  useLoading(false);
};

const changeStatus = async () => {
  useLoading(true);
  const response = await usersStore.changeUserStatus(route.params.id);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    if (
      modalData.value === false &&
      useSearchItemJson("status", user.value) === "active"
    ) {
      openModal.value = true;
    }
    getList();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
const closeModal = (data?: boolean) => {
  if (modalData.value === false) {
    systemStore.setModalData(data);
  }
  openModal.value = false;
};
const selectedRole = async () => {
  permissions.value = roles.value.filter((value) => value.id === role.value);
};

onMounted(() => {
  nextTick(async () => {
    await getList();
    setInformation();
    selectedRole();
  });
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="full-content">
      <section class="flex flex-column gap-5">
        <div>
          <div class="flex justify-content-between align-items-center">
            <p class="h3-primary mb-3">{{ t("users.edit.editUser") }}</p>
            <GeneralActivityHistory ref="historyRef" />
          </div>
          <div>
            <p class="body-s-black">
              {{ t("users.edit.creationDate") }}:
              {{
                useFormatDate(
                  useSearchItemJson("createdAt", user),
                  "date-table"
                )
              }}
            </p>
            <p class="body-s-black">
              {{ t("users.edit.lastAccess") }}:
              {{
                useFormatDate(
                  useSearchItemJson("lastEntry", user),
                  "date-table"
                )
              }}
            </p>
            <GeneralDetailStatus
              v-if="user.status"
              class="mt-3"
              :currentStatus="user.status"
              :options="status"
              @changeStatus="changeStatus"
            />
          </div>
        </div>
        <div class="flex gap-8">
          <section class="flex flex-column gap-5 w-6 mt-3">
            <span class="general-input form">
              <label for="fullname">{{ t("form.users.fullname") }}</label>
              <InputText
                v-model="fullname"
                type="text"
                :placeholder="t('form.users.fullname')"
              />
              <GeneralInputError :error="errors['fullname']" />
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
                    mask="3999999999"
                    :auto-clear="false"
                    type="tel"
                  />
                </InputGroup>
              </div>
              <GeneralInputError :error="errors['phone']" />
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
                <template #option="slotProps">
                  <div class="selected-option">
                    {{ slotProps.option.name }}
                  </div>
                </template>
                <template #dropdownicon>
                  <img
                    class="icon-arrow"
                    src="/icons/form/ic_arrow.svg"
                    alt="ic_arrow"
                  />
                </template>
              </Select>
              <GeneralInputError :error="errors['role']" />
            </span>
            <span class="general-input form disabled">
              <label for="email">{{ t("form.users.email") }}</label>
              <InputText
                v-model="email"
                type="text"
                :placeholder="t('form.users.email')"
                :disabled="true"
              />
              <GeneralInputError :error="errors['email']" />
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
                :label="t('button.update')"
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
    <GeneralDialog
      v-if="openModal"
      @on-submit="closeModal"
      :title="t('users.modal.title')"
      :description="t('users.modal.description')"
      :secondSection="true"
      :secondtext="t('users.modal.secondDescription')"
      :cancelButton="false"
      :buttonText="t('button.understood')"
      width="430px"
    />
  </div>
</template>

<style scoped lang="scss">
.full-content {
  margin: 2rem 25px 0 100px;
  @media (width <= 1200px) {
    margin-left: 0;
    margin-right: 0;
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
