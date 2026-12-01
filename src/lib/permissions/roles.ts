export const ROLE_RANK: Record<string, number> = {
  owner: 100,
  admin: 80,
  employee: 60,
  publisher: 40,
  affiliate: 20,
  // 'user' hata diya gaya hai
};

export const ROLE_CREATABLE: Record<string, string[]> = {
  owner: ["admin"],
  admin: ["employee", "publisher", "affiliate"],
  employee: ["publisher", "affiliate"],
  publisher: ["affiliate"],
  affiliate: [], // Affiliate kisi ko nahi bana sakta
};
