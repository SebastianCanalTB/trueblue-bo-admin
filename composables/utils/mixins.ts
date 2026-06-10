import { DateTime, Settings } from "luxon";
import { storeToRefs } from "pinia";

// interfaces
interface showAlertI {
  title?: string;
  message: string;
  type?: string; // success, info, warn, error
  duration?: number; // Delay in milliseconds to close the message automatically
}

export const useParseJson = (_json: any) => {
  try {
    return JSON.parse(_json);
  } catch (error) {
    return {};
  }
};
export const calculateTotalWithDelivery = (
  deliveryFee,
  deliveryResume,
  type,
) => {
  const baseTotal = deliveryResume?.total || 0;

  if (type === "price") {
    if (deliveryFee?.notApplicable) {
      return baseTotal + deliveryFee?.shippingCost;
    } else {
      if (baseTotal > deliveryFee?.limitForFreeDeliveries) {
        return baseTotal;
      } else {
        return baseTotal + deliveryFee?.shippingCost;
      }
    }
  } else if (type === "delivery") {
    if (deliveryFee?.notApplicable) {
      return useFormatPrice(deliveryFee?.shippingCost);
    } else {
      if (baseTotal > deliveryFee?.limitForFreeDeliveries) {
        return "Gratis";
      } else {
        return useFormatPrice(deliveryFee?.shippingCost);
      }
    }
  } else if (type === "coupon") {
  }
};
export const useLoading = (value: boolean) => {
  const mainStore = useMainStore();
  const { loading } = storeToRefs(mainStore);

  loading.value = value;
};

export const useSearchItemJson = (path: string, obj: any) => {
  const keys = path.split(".");
  let result = obj;

  for (const key of keys) {
    const matches = key.match(/(\w+)(\[(\d+)\])?/);

    if (matches) {
      const property = matches[1];
      const index = matches[3];
      result = Object.keys(result || {}).length > 0 ? result : {};
      if (
        typeof result !== "undefined" &&
        Object.prototype.hasOwnProperty.call(result, property)
      ) {
        result = result[property];

        if (index !== undefined) {
          result = result[index];
        }
      } else {
        return undefined || null || "";
      }
    } else {
      return undefined || null || "";
    }
  }

  return result;
};

export const useShowAlert = (config: showAlertI) => {
  const nuxtApp = useNuxtApp();
  const toast: any = nuxtApp.$toast;
  config.duration = config.duration || 3500;

  toast.removeAllGroups();

  toast.add({
    severity: config.type,
    summary: config.title,
    detail: config.message,
    life: config.duration,
  });
};

export const useFormatDate = (date: string, type: string) => {
  let dateFormat = "-";

  Settings.defaultZone = "America/Bogota";

  let parsedDate = DateTime.fromISO(date, { zone: "utc" }).setLocale("es-ES");

  if (type === "date-send") {
    dateFormat = parsedDate.toFormat("yyyy-MM-dd");
  }

  if (type === "date-table") {
    dateFormat = parsedDate.toFormat("dd/MMM/yyyy");
  }
  if (type === "date-time-table") {
    dateFormat = parsedDate.toFormat("dd/MMM/yyyy HH:mm");
  }
  if (type === "time") {
    dateFormat = parsedDate.toFormat("HH:mm");
  }
  if (type === "date-full-table") {
    dateFormat = parsedDate.toFormat("dd/MMM/yyyy");
  }
  if (type === "filter") {
    // ✅ sumamos 1 día con luxon y devolvemos en formato ISO
    dateFormat = parsedDate.plus({ days: 1 }).toISO();
  }
  return dateFormat;
};
export const useFormatPrice = (_value: any): string => {
  try {
    const numberValue = Number(_value);

    const formattedPrice = numberValue.toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

    const formattedPriceWithDot = formattedPrice.replace(/,/g, ".");

    return formattedPriceWithDot;
  } catch (error) {
    console.error("Error al formatear el precio:", error);
    return "$0";
  }
};

export const truncateText = (text: string, maxWords: number) => {
  if (!text) return "";
  const words = text.split(" ");
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(" ") + "...";
};
export const useTruncateText = (text: string, maxLength: number): string => {
  if (text?.length > maxLength) {
    return text.slice(0, maxLength) + "...";
  }
  return text;
};
export const formatDate = (date: Date) => {
  const newDate = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "full",
  });
  return newDate.format(date);
};

export const splitText = (text: string) => {
  return text.split(",")[0].trim();
};

export const useFormatAge = (years, months) => {
  let result = "";
  const { t } = useI18n();
  if (years && years > 0) {
    result +=
      years + " " + (years === 1 ? t("common.year") : t("common.years"));
  }

  if (months && months > 0) {
    if (result) {
      result += " " + t("common.and") + " ";
    }
    result +=
      months + " " + (months === 1 ? t("common.month") : t("common.months"));
  }

  return result || "0 " + t("common.months");
};
