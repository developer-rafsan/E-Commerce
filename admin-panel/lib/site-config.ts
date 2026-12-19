export const shopConfig = {
  phoneNumber: process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() || "+8801762291834",
  phoneDisplay: process.env.NEXT_PUBLIC_SUPPORT_PHONE_DISPLAY?.trim() || "+880 1762-291834",
  messengerUrl: process.env.NEXT_PUBLIC_MESSENGER_URL?.trim() || "https://m.me/61594009130252",
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL?.trim() || "https://www.facebook.com/profile.php?id=61594009130252",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || "8801762291834",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "",
} as const;
