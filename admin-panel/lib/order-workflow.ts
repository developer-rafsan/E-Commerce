export const orderTransitions: Record<string, readonly string[]> = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "RETURNED"],
  DELIVERED: ["RETURNED"],
  CANCELLED: [],
  RETURNED: [],
};

export const orderStatusLabels: Record<string, string> = {
  AWAITING_EMAIL_VERIFICATION: "ইমেইল যাচাই অপেক্ষমাণ",
  PLACED: "নতুন অর্ডার",
  CONFIRMED: "নিশ্চিত",
  PROCESSING: "প্রস্তুত হচ্ছে",
  SHIPPED: "পাঠানো হয়েছে",
  DELIVERED: "ডেলিভারি সম্পন্ন",
  CANCELLED: "বাতিল",
  RETURNED: "ফেরত",
};
