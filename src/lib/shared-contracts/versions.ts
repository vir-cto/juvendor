
/**
 * JUONE Shared Contracts
 * File: src/lib/shared-contracts/versions.ts
 *
 * Version constants for shared data and event contracts.
 *
 * Follow semantic versioning:
 * MAJOR: incompatible contract change
 * MINOR: backward-compatible contract addition
 * PATCH: backward-compatible fix
 */

export const CONTRACT_VERSIONS = {
  APPLICATION: "1.0.0",
  VENDOR: "1.0.0",
  DOCUMENT: "1.0.0",
  PAYMENT: "1.0.0",
  CATALOG: "1.0.0",
  ORDER: "1.0.0",
  BOOKING: "1.0.0",
  COMMISSION: "1.0.0",
  SETTLEMENT: "1.0.0",
  SUPPORT: "1.0.0",
  AUDIT: "1.0.0",
  EVENT_ENVELOPE: "1.0.0",
} as const;

export type ContractKey = keyof typeof CONTRACT_VERSIONS;

export type ContractVersion =
  (typeof CONTRACT_VERSIONS)[ContractKey];

export const CURRENT_CONTRACT_VERSION = "1.0.0";

export const CONTRACT_METADATA = {
  product: "JUONE",
  component: "Vendor Portal",
  contractVersion: CURRENT_CONTRACT_VERSION,
  compatibilityPolicy: "SEMVER",
} as const;

export interface VersionedDocument {
  schemaVersion: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VersionCompatibility {
  compatible: boolean;
  reason?: string;
}

interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
}

/**
 * Parses a semantic version in MAJOR.MINOR.PATCH format.
 */
export function parseSemanticVersion(
  version: string,
): ParsedVersion | null {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(
    version,
  );

  if (!match) {
    return null;
  }

  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);

  if (
    !Number.isSafeInteger(major) ||
    !Number.isSafeInteger(minor) ||
    !Number.isSafeInteger(patch)
  ) {
    return null;
  }

  return { major, minor, patch };
}

/**
 * Compares two semantic versions.
 *
 * Returns:
 * -1 if versionA is older than versionB
 *  0 if they are equal
 *  1 if versionA is newer than versionB
 */
export function compareSemanticVersions(
  versionA: string,
  versionB: string,
): -1 | 0 | 1 {
  const a = parseSemanticVersion(versionA);
  const b = parseSemanticVersion(versionB);

  if (!a || !b) {
    throw new Error("Both values must be valid semantic versions.");
  }

  if (a.major !== b.major) {
    return a.major < b.major ? -1 : 1;
  }

  if (a.minor !== b.minor) {
    return a.minor < b.minor ? -1 : 1;
  }

  if (a.patch !== b.patch) {
    return a.patch < b.patch ? -1 : 1;
  }

  return 0;
}

/**
 * Checks whether a supplied version has the same major version
 * as the supported version.
 *
 * This is a basic compatibility policy. It does not guarantee that
 * every schema field or business rule is compatible.
 */
export function isSameMajorVersion(
  suppliedVersion: string,
  supportedVersion: string = CURRENT_CONTRACT_VERSION,
): boolean {
  const supplied = parseSemanticVersion(suppliedVersion);
  const supported = parseSemanticVersion(supportedVersion);

  if (!supplied || !supported) {
    return false;
  }

  return supplied.major === supported.major;
}

/**
 * Checks whether a versioned document can be processed by the current
 * contract version using the same-major-version policy.
 */
export function checkContractCompatibility(
  documentVersion: string,
  supportedVersion: string = CURRENT_CONTRACT_VERSION,
): VersionCompatibility {
  const document = parseSemanticVersion(documentVersion);
  const supported = parseSemanticVersion(supportedVersion);

  if (!document || !supported) {
    return {
      compatible: false,
      reason: "Invalid semantic version.",
    };
  }

  if (document.major !== supported.major) {
    return {
      compatible: false,
      reason:
        `Incompatible major version: document ${documentVersion}, ` +
        `supported ${supportedVersion}.`,
    };
  }

  return {
    compatible: true,
  };
}

/**
 * Returns the configured version for a contract domain.
 */
export function getContractVersion(
  key: ContractKey,
): ContractVersion {
  return CONTRACT_VERSIONS[key];
}

/**
 * Adds the current schema version to a document payload.
 *
 * This helper only constructs a payload. The backend must decide
 * which fields may be written and must control authoritative records.
 */
export function withSchemaVersion<
  T extends Record<string, unknown>,
>(
  payload: T,
  version: string = CURRENT_CONTRACT_VERSION,
): T & { schemaVersion: string } {
  if (!parseSemanticVersion(version)) {
    throw new Error("A valid semantic version is required.");
  }

  return {
    ...payload,
    schemaVersion: version,
  };
}
