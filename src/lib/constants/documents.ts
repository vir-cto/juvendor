export type DocumentRequirement = {
  id: string;
  label: string;
  required: boolean;
};

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;

export const ALLOWED_DOCUMENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

const COMMON: DocumentRequirement[] = [
  {
    id: "GOVT_ID",
    label: "Government ID (Aadhaar, passport, voter ID, or driving licence)",
    required: true,
  },
  { id: "PAN", label: "PAN card", required: true },
  {
    id: "BANK_PROOF",
    label: "Bank proof (cancelled cheque or passbook)",
    required: true,
  },
];

const MODULE_DOCUMENTS: Record<string, DocumentRequirement[]> = {
  FOOD: [
    { id: "FSSAI", label: "FSSAI licence or registration", required: true },
    { id: "GST", label: "GST certificate, if you have one", required: false },
    ...COMMON,
  ],
  MART: [
    { id: "GST", label: "GST certificate", required: true },
    { id: "FSSAI", label: "FSSAI licence or registration", required: true },
    ...COMMON,
  ],
  PHARMACY: [
    { id: "DRUG_LICENSE", label: "Drug licence", required: true },
    { id: "GST", label: "GST certificate, if you have one", required: false },
    ...COMMON,
  ],
  SHOPPING: [
    { id: "GST", label: "GST certificate", required: true },
    ...COMMON,
  ],
  STAY: [
    {
      id: "PROPERTY_PROOF",
      label: "Property proof (sale deed, tax receipt, or lease)",
      required: true,
    },
    ...COMMON,
  ],
  HOME_SERVICES: [
    {
      id: "SKILL_CERTIFICATE",
      label: "Skill certificate, if this category needs one",
      required: false,
    },
    ...COMMON,
  ],
};

export function getDocumentRequirements(
  moduleId: string,
): DocumentRequirement[] | null {
  const list = MODULE_DOCUMENTS[moduleId];
  return list ? [...list] : null;
}