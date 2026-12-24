// const KEY = "juvendor_onboarding_draft";

// export type OnboardingDraft = {
//   moduleId: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   businessName?: string;
//   businessType?: string;
//   address?: string;
//   stateId?: string;
//   stateName?: string;
//   districtId?: string;
//   districtName?: string;
//   cityId?: string;
//   cityName?: string;
//   city?: string;
//   pincode?: string;
//   description?: string;
//   latitude?: number | null;
//   longitude?: number | null;
//   accountHolderName?: string;
//   accountNumber?: string;
//   ifsc?: string;
//   bankName?: string;
// };

// export function loadDraft(): OnboardingDraft | null {
//   const raw = sessionStorage.getItem(KEY);
//   if (!raw) return null;
//   try {
//     return JSON.parse(raw) as OnboardingDraft;
//   } catch {
//     return null;
//   }
// }

// export function saveDraft(patch: Partial<OnboardingDraft>) {
//   const current = loadDraft() ?? { moduleId: "" };
//   sessionStorage.setItem(KEY, JSON.stringify({ ...current, ...patch }));
// }

// export function clearDraft() {
//   sessionStorage.removeItem(KEY);
// }




const KEY = "juvendor_onboarding_draft";

export type OnboardingDraft = {
  moduleId: string;
  fullName?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  businessType?: string;
  vendorType?: string;
  modules?: string[];
  service?: string;
  address?: string;
  stateId?: string;
  stateName?: string;
  districtId?: string;
  districtName?: string;
  cityId?: string;
  cityName?: string;
  city?: string;
  pincode?: string;
  description?: string;
  latitude?: number | null;
  longitude?: number | null;
  accountHolderName?: string;
  accountNumber?: string;
  ifsc?: string;
  bankName?: string;
  documents?: Record<string, string>;
};

export function loadDraft(): OnboardingDraft | null {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OnboardingDraft;
  } catch {
    return null;
  }
}

export function saveDraft(patch: Partial<OnboardingDraft>) {
  const current = loadDraft() ?? { moduleId: "" };
  sessionStorage.setItem(KEY, JSON.stringify({ ...current, ...patch }));
}

export function clearDraft() {
  sessionStorage.removeItem(KEY);
}