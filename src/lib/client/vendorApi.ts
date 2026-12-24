export async function vendorApi(
  user: { getIdToken: () => Promise<string> },
  path: string,
  body: Record<string, unknown>,
  method: "POST" | "PATCH" = "POST",
): Promise<Record<string, unknown>> {
  const idToken = await user.getIdToken();

  const response = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(body),
  });

  const result = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (!response.ok) {
    throw new Error(String(result.message ?? result.error ?? "The request failed."));
  }

  return result;
}