const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://ecommerce-backend-dgqt.onrender.com"
).replace(/\/+$/, "");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getErrorMessage(body: string): string | undefined {
  const trimmedBody = body.trim();
  if (!trimmedBody) return undefined;

  try {
    const parsed: unknown = JSON.parse(trimmedBody);
    if (isRecord(parsed)) {
      for (const key of ["message", "error", "detail"]) {
        const value = parsed[key];
        if (typeof value === "string" && value.trim()) return value;
      }
      if ("errors" in parsed && Array.isArray(parsed.errors)) {
        const messages = parsed.errors.filter(
          (value): value is string => typeof value === "string",
        );
        if (messages.length > 0) return messages.join(" ");
      }
    }
  } catch {
    if (!trimmedBody.startsWith("<")) return trimmedBody;
    const text = trimmedBody.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    return text || undefined;
  }

  return undefined;
}

async function request(
  path: string,
  init: RequestInit,
): Promise<{ response: Response; body: string }> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);
  const body = await response.text();

  if (!response.ok) {
    const message = getErrorMessage(body);
    throw new Error(message ?? `Request failed with status ${response.status}.`);
  }

  return { response, body };
}

function parseJsonResponse(body: string): unknown {
  try {
    return JSON.parse(body) as unknown;
  } catch {
    throw new Error("The authentication service returned an invalid response.");
  }
}

export function getApiRequestError(
  error: unknown,
  fallbackMessage: string,
): string {
  if (error instanceof TypeError) {
    return "Could not connect to the service. It may be starting up; please try again shortly.";
  }
  return error instanceof Error ? error.message : fallbackMessage;
}

export async function post<TRequest>(
  path: string,
  payload: TRequest,
): Promise<void> {
  await request(path, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function postForJson<TRequest>(
  path: string,
  payload: TRequest,
): Promise<unknown> {
  const { body } = await request(path, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(body);
}

export async function put<TRequest>(
  path: string,
  payload: TRequest,
): Promise<void> {
  await request(path, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteRequest(path: string): Promise<void> {
  await request(path, {
    method: "DELETE",
    headers: { Accept: "application/json" },
  });
}

export async function postWithToken<TRequest>(
  path: string,
  token: string,
  payload?: TRequest,
): Promise<void> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
  const init: RequestInit = { method: "POST", headers };
  if (payload !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(payload);
  }

  await request(path, init);
}

export async function putWithToken<TRequest>(
  path: string,
  token: string,
  payload: TRequest,
): Promise<void> {
  await request(path, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteWithToken(
  path: string,
  token: string,
): Promise<void> {
  await request(path, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getForJson(
  path: string,
  token?: string,
): Promise<unknown> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const { body } = await request(path, {
    method: "GET",
    headers,
    cache: "no-store",
  });
  return parseJsonResponse(body);
}
