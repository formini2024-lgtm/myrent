import { WHATSAPP_NUMBER } from "@/lib/cars";
import { fr } from "@/lib/i18n/fr";

type BookingMessage = {
  carTitle: string;
  startDate: string;
  days: number;
  totalPrice?: number | null;
  clientName?: string;
  clientPhone?: string;
};

export function buildWhatsAppUrl({
  carTitle,
  startDate,
  days,
  totalPrice,
  clientName,
  clientPhone,
}: BookingMessage): string {
  const lines = [
    fr.whatsapp.greeting,
    "",
    `🚗 ${fr.whatsapp.car} : ${carTitle}`,
    `📅 ${fr.whatsapp.start} : ${startDate}`,
    `📆 ${fr.whatsapp.duration} : ${days} ${days > 1 ? "jours" : "jour"}`,
  ];

  if (totalPrice != null && totalPrice > 0) {
    lines.push(`💰 ${fr.whatsapp.total} : ${totalPrice} TND`);
  } else {
    lines.push(`💰 ${fr.whatsapp.total} : ${fr.car.priceOnRequest}`);
  }

  if (clientName?.trim()) {
    lines.push(`👤 ${fr.whatsapp.name} : ${clientName.trim()}`);
  }
  if (clientPhone?.trim()) {
    lines.push(`📱 ${fr.whatsapp.phone} : ${clientPhone.trim()}`);
  }

  lines.push("", fr.whatsapp.closing);

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}
