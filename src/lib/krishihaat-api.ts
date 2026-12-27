const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export type CropApiRecord = {
  id: string;
  name: string;
  category: string;
  image?: string;
  season?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
};

export type BatchApiRecord = {
  id: string;
  cropId: string;
  cropName: string;
  category: string;
  title: string;
  description?: string;
  image?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: string;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: string;
};

type TypeGuard<T> = (value: unknown) => value is T;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasOptionalString = (
  value: Record<string, unknown>,
  key: string,
): boolean => !(key in value) || typeof value[key] === "string";

export const isCropApiRecord = (value: unknown): value is CropApiRecord =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.category === "string" &&
  typeof value.isActive === "boolean" &&
  typeof value.createdAt === "string" &&
  hasOptionalString(value, "image") &&
  hasOptionalString(value, "season") &&
  hasOptionalString(value, "description");

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isValidDateString = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

export const isBatchApiRecord = (value: unknown): value is BatchApiRecord =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.cropId === "string" &&
  typeof value.cropName === "string" &&
  typeof value.category === "string" &&
  typeof value.title === "string" &&
  typeof value.district === "string" &&
  isValidDateString(value.harvestDate) &&
  isFiniteNumber(value.totalKg) &&
  isFiniteNumber(value.availableKg) &&
  isFiniteNumber(value.pricePerKg) &&
  isFiniteNumber(value.minOrderKg) &&
  isFiniteNumber(value.deliveryCharge) &&
  typeof value.status === "string" &&
  typeof value.operatorName === "string" &&
  typeof value.operatorEmail === "string" &&
  typeof value.farmName === "string" &&
  isValidDateString(value.createdAt) &&
  hasOptionalString(value, "image") &&
  hasOptionalString(value, "description");

const getApiUrl = (path: string): URL => {
  if (!API_BASE_URL.trim()) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL cannot be empty.");
  }

  try {
    const baseUrl = `${API_BASE_URL.replace(/\/+$/, "")}/`;
    return new URL(path.replace(/^\/+/, ""), baseUrl);
  } catch {
    throw new Error("NEXT_PUBLIC_API_BASE_URL must be a valid absolute URL.");
  }
};

export async function fetchPublicList<T>(
  path: string,
  isItem: TypeGuard<T>,
  signal: AbortSignal,
): Promise<T[]> {
  let response: Response;

  try {
    response = await fetch(getApiUrl(path), {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch {
    if (signal.aborted) {
      throw new Error("Request cancelled.");
    }

    throw new Error(
      "Unable to reach the KrishiHaat API. Check that the backend is running and NEXT_PUBLIC_API_BASE_URL is correct.",
    );
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch {
    throw new Error(`The API returned an unreadable response for ${path}.`);
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === "string"
        ? payload.message
        : `The API request failed with status ${response.status}.`;

    throw new Error(message);
  }

  if (
    !isRecord(payload) ||
    payload.success !== true ||
    typeof payload.message !== "string" ||
    !Array.isArray(payload.data)
  ) {
    throw new Error(`The API response for ${path} did not match its contract.`);
  }

  const records: T[] = [];

  for (const item of payload.data) {
    if (!isItem(item)) {
      throw new Error(`The API response for ${path} contained invalid data.`);
    }

    records.push(item);
  }

  return records;
}

export async function fetchPublicItem<T>(
  path: string,
  isItem: TypeGuard<T>,
  signal: AbortSignal,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(getApiUrl(path), {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch {
    if (signal.aborted) {
      throw new Error("Request cancelled.");
    }

    throw new Error(
      "Unable to reach the KrishiHaat API. Check that the backend is running and NEXT_PUBLIC_API_BASE_URL is correct.",
    );
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch {
    throw new Error(`The API returned an unreadable response for ${path}.`);
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === "string"
        ? payload.message
        : `The API request failed with status ${response.status}.`;

    throw new ApiRequestError(response.status, message);
  }

  if (
    !isRecord(payload) ||
    payload.success !== true ||
    typeof payload.message !== "string" ||
    !isItem(payload.data)
  ) {
    throw new Error(`The API response for ${path} did not match its contract.`);
  }

  return payload.data;
}

export type AdminCategoryRecord = {
  key: string;
  displayName: string;
  isActive: boolean;
};

export const isAdminCategoryRecord = (
  value: unknown,
): value is AdminCategoryRecord =>
  isRecord(value) &&
  typeof value.key === "string" &&
  value.key.length > 0 &&
  typeof value.displayName === "string" &&
  typeof value.isActive === "boolean";

const isArrayOf = <T>(isItem: TypeGuard<T>) => (value: unknown): value is T[] =>
  Array.isArray(value) && value.every(isItem);

const ADMIN_TOKEN_STORAGE_KEY = "krishihaat_admin_token";
const ADMIN_AUTH_CHANGE_EVENT = "krishihaat-admin-auth-change";

const notifyAdminAuthChange = (): void => {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event(ADMIN_AUTH_CHANGE_EVENT));
};

export const subscribeAdminAuth = (listener: () => void): (() => void) => {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  window.addEventListener(ADMIN_AUTH_CHANGE_EVENT, listener);
  window.addEventListener("storage", listener);

  return () => {
    window.removeEventListener(ADMIN_AUTH_CHANGE_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
};

export class ApiRequestError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

const readJson = async (response: Response, path: string): Promise<unknown> => {
  try {
    return await response.json();
  } catch {
    throw new Error(`The API returned an unreadable response for ${path}.`);
  }
};

const readApiFailure = (status: number, payload: unknown): ApiRequestError =>
  new ApiRequestError(
    status,
    isRecord(payload) &&
      typeof payload.message === "string" &&
      payload.message.trim()
      ? payload.message
      : `The API request failed with status ${status}.`,
  );

const readJwtClaims = (token: string): Record<string, unknown> | null => {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const claims: unknown = JSON.parse(atob(padded));
    return isRecord(claims) ? claims : null;
  } catch {
    return null;
  }
};

export const isAdminJwt = (token: string): boolean => {
  const claims = readJwtClaims(token);
  if (!claims || claims.role !== "admin") {
    return false;
  }

  if (
    typeof claims.exp === "number" &&
    claims.exp * 1000 <= Date.now()
  ) {
    return false;
  }

  return true;
};

export type AdminSession = {
  token: string;
  email?: string;
  name?: string;
};

export const getStoredAdminToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const token = window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    return token && isAdminJwt(token) ? token : null;
  } catch {
    return null;
  }
};

let cachedAdminToken: string | null = null;
let cachedAdminSession: AdminSession | null = null;

export const getStoredAdminSession = (): AdminSession | null => {
  const token = getStoredAdminToken();
  if (!token) {
    cachedAdminToken = null;
    cachedAdminSession = null;
    return null;
  }

  if (cachedAdminSession && cachedAdminToken === token) {
    return cachedAdminSession;
  }

  const claims = readJwtClaims(token);
  const session: AdminSession = { token };

  if (typeof claims?.email === "string") {
    session.email = claims.email;
  }

  if (typeof claims?.name === "string") {
    session.name = claims.name;
  }

  cachedAdminToken = token;
  cachedAdminSession = session;
  return session;
};

export const storeAdminToken = (token: string): void => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
    notifyAdminAuthChange();
  } catch {
    return;
  }
};

export const clearStoredAdminToken = (): void => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    notifyAdminAuthChange();
  } catch {
    return;
  }
};

export const signInAdmin = async (
  email: string,
  password: string,
): Promise<AdminSession> => {
  let signInResponse: Response;

  try {
    signInResponse = await fetch(getApiUrl("/api/auth/sign-in/email"), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error(
      "Unable to reach the KrishiHaat API. Check that the backend is running.",
    );
  }

  const signInPayload = await readJson(signInResponse, "/api/auth/sign-in/email");

  if (!signInResponse.ok) {
    throw readApiFailure(signInResponse.status, signInPayload);
  }

  let tokenResponse: Response;

  try {
    tokenResponse = await fetch(getApiUrl("/api/auth/token"), {
      headers: { Accept: "application/json" },
      credentials: "include",
    });
  } catch {
    throw new Error("Unable to retrieve the administrator session token.");
  }

  const tokenPayload = await readJson(tokenResponse, "/api/auth/token");

  if (!tokenResponse.ok) {
    throw readApiFailure(tokenResponse.status, tokenPayload);
  }

  const token =
    isRecord(tokenPayload) && typeof tokenPayload.token === "string"
      ? tokenPayload.token
      : null;

  if (!token || !isAdminJwt(token)) {
    throw new Error("This account does not have administrator access.");
  }

  const claims = readJwtClaims(token);
  const session: AdminSession = { token };

  if (typeof claims?.email === "string") {
    session.email = claims.email;
  }

  if (typeof claims?.name === "string") {
    session.name = claims.name;
  }

  return session;
};

export const signOutAdmin = async (): Promise<void> => {
  try {
    await fetch(getApiUrl("/api/auth/sign-out"), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: "{}",
    });
  } catch {
    return;
  }
};

const requestAdminData = async <T>(
  path: string,
  token: string,
  isData: TypeGuard<T>,
  init: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> => {
  let response: Response;

  try {
    response = await fetch(getApiUrl(path), {
      method: init.method ?? "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(init.body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
      },
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
      ...(init.signal ? { signal: init.signal } : {}),
    });
  } catch {
    if (init.signal?.aborted) {
      throw new Error("Request cancelled.");
    }

    throw new Error(
      "Unable to reach the KrishiHaat API. Check your connection and try again.",
    );
  }

  const payload = await readJson(response, path);

  if (!response.ok) {
    throw readApiFailure(response.status, payload);
  }

  if (
    !isRecord(payload) ||
    payload.success !== true ||
    typeof payload.message !== "string" ||
    !isData(payload.data)
  ) {
    throw new Error(`The API response for ${path} did not match its contract.`);
  }

  return payload.data;
};

export const getAdminCategories = (
  token: string,
  signal: AbortSignal,
): Promise<AdminCategoryRecord[]> =>
  requestAdminData(
    "/api/admin/categories",
    token,
    isArrayOf(isAdminCategoryRecord),
    { signal },
  );

export type AdminUserRecord = {
  id: string;
  name?: string;
  email?: string;
  emailVerified?: boolean;
  image?: string;
  role: "user" | "operator" | "admin";
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type AdminUserListResponse = {
  users: AdminUserRecord[];
  total: number;
  page: number;
  limit: number;
  pages: number;
};

export type AdminUserQuery = {
  page?: number;
  limit?: number;
  role?: "user" | "operator" | "admin";
  search?: string;
};

const isAdminUserRole = (value: unknown): value is AdminUserRecord["role"] =>
  value === "user" || value === "operator" || value === "admin";

export const isAdminUserRecord = (value: unknown): value is AdminUserRecord => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !isAdminUserRole(value.role) ||
    typeof value.isVerified !== "boolean" ||
    !hasOptionalString(value, "name") ||
    !hasOptionalString(value, "email") ||
    !hasOptionalString(value, "image") ||
    !hasOptionalString(value, "phone") ||
    !hasOptionalString(value, "district") ||
    !hasOptionalString(value, "address") ||
    !hasOptionalString(value, "farmName") ||
    !("emailVerified" in value ? typeof value.emailVerified === "boolean" : true) ||
    !("createdAt" in value ? isValidDateString(value.createdAt) : true) ||
    !("updatedAt" in value ? isValidDateString(value.updatedAt) : true)
  ) {
    return false;
  }

  return true;
};

export const isAdminUserListResponse = (
  value: unknown,
): value is AdminUserListResponse =>
  isRecord(value) &&
  Array.isArray(value.users) &&
  value.users.every(isAdminUserRecord) &&
  isNonNegativeNumber(value.total) &&
  isNonNegativeNumber(value.page) &&
  isNonNegativeNumber(value.limit) &&
  isNonNegativeNumber(value.pages);

const buildAdminUsersPath = (query: AdminUserQuery): string => {
  const params = new URLSearchParams();
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.role) params.set("role", query.role);
  if (query.search?.trim()) params.set("search", query.search.trim());
  const search = params.toString();
  return search ? `/api/admin/users?${search}` : "/api/admin/users";
};

export const getAdminUsers = (
  token: string,
  query: AdminUserQuery,
  signal: AbortSignal,
): Promise<AdminUserListResponse> =>
  requestAdminData(buildAdminUsersPath(query), token, isAdminUserListResponse, {
    signal,
  });

export const getAdminUserById = (
  token: string,
  id: string,
  signal?: AbortSignal,
): Promise<AdminUserRecord> =>
  requestAdminData(`/api/admin/users/${encodeURIComponent(id)}`, token, isAdminUserRecord, {
    ...(signal ? { signal } : {}),
  });

export const updateAdminUserRole = (
  token: string,
  id: string,
  role: "user" | "operator",
): Promise<AdminUserRecord> =>
  requestAdminData(`/api/admin/users/${encodeURIComponent(id)}/role`, token, isAdminUserRecord, {
    method: "PATCH",
    body: { role },
  });

export const updateAdminOperatorVerification = (
  token: string,
  id: string,
  isVerified: boolean,
): Promise<AdminUserRecord> =>
  requestAdminData(
    `/api/admin/operators/${encodeURIComponent(id)}/verification`,
    token,
    isAdminUserRecord,
    { method: "PATCH", body: { isVerified } },
  );

export const createAdminCategory = (
  token: string,
  displayName: string,
): Promise<AdminCategoryRecord> =>
  requestAdminData(
    "/api/admin/categories",
    token,
    isAdminCategoryRecord,
    { method: "POST", body: { displayName } },
  );

export const updateAdminCategory = (
  token: string,
  key: string,
  changes: { displayName?: string; isActive?: boolean },
): Promise<AdminCategoryRecord> =>
  requestAdminData(
    `/api/admin/categories/${encodeURIComponent(key)}`,
    token,
    isAdminCategoryRecord,
    { method: "PATCH", body: changes },
  );

export const ADMIN_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "failed",
  "cancelled",
] as const;

export type AdminOrderStatus = (typeof ADMIN_ORDER_STATUSES)[number];

export const ADMIN_ORDER_PAYMENT_STATUSES = [
  "unpaid",
  "paid",
  "refund_pending",
] as const;

export type AdminOrderPaymentStatus =
  (typeof ADMIN_ORDER_PAYMENT_STATUSES)[number];

export const ADMIN_GATEWAY_PAYMENT_STATUSES = [
  "VALID",
  "FAILED",
  "CANCELLED",
] as const;

export type AdminGatewayPaymentStatus =
  (typeof ADMIN_GATEWAY_PAYMENT_STATUSES)[number];

export const ADMIN_BATCH_STATUSES = [
  "open",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

export type AdminBatchStatus = (typeof ADMIN_BATCH_STATUSES)[number];

export type AdminOverviewOrder = {
  id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  buyerName: string;
  buyerEmail: string;
  quantityKg: number;
  totalAmount: number;
  status: AdminOrderStatus;
  paymentStatus: AdminOrderPaymentStatus;
  tranId: string;
  createdAt: string;
};

export type AdminOverviewPayment = {
  id: string;
  orderId: string;
  tranId: string;
  amount: number;
  currency: string;
  status: AdminGatewayPaymentStatus;
  resolutionOutcome?: "confirmed" | "refund_pending";
  buyerEmail: string;
  createdAt: string;
};

export type AdminOverviewBatch = {
  id: string;
  cropId: string;
  title: string;
  cropName: string;
  district: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  status: AdminBatchStatus;
  operatorName: string;
  operatorEmail: string;
  createdAt: string;
};

export type AdminOverviewDailyPoint = {
  date: string;
  orders: number;
  revenue: number;
};

export type AdminOverviewResponse = {
  users: {
    total: number;
    verifiedOperators: number;
  };
  catalog: {
    activeCrops: number;
    activeCategories: number;
  };
  batches: {
    open: number;
    totalAvailableKg: number;
  };
  orders: {
    total: number;
    byStatus: Record<AdminOrderStatus, number>;
  };
  revenue: {
    totalPaid: number;
    pendingPayments: number;
  };
  recent: {
    orders: AdminOverviewOrder[];
    payments: AdminOverviewPayment[];
    batches: AdminOverviewBatch[];
  };
  chart: {
    daily: AdminOverviewDailyPoint[];
  };
};

const isNonNegativeNumber = (value: unknown): value is number =>
  isFiniteNumber(value) && value >= 0;

const isOneOf = <T extends string>(
  values: readonly T[],
): ((value: unknown) => value is T) =>
  (value: unknown): value is T =>
    typeof value === "string" &&
    (values as readonly string[]).includes(value);

const isAdminOrderStatus = isOneOf(ADMIN_ORDER_STATUSES);
const isAdminOrderPaymentStatus = isOneOf(ADMIN_ORDER_PAYMENT_STATUSES);
const isAdminGatewayPaymentStatus = isOneOf(ADMIN_GATEWAY_PAYMENT_STATUSES);
const isAdminBatchStatus = isOneOf(ADMIN_BATCH_STATUSES);
const isAdminPaymentResolutionOutcome = isOneOf([
  "confirmed",
  "refund_pending",
] as const);

const isAdminOverviewOrder = (value: unknown): value is AdminOverviewOrder =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.batchId === "string" &&
  typeof value.batchTitle === "string" &&
  typeof value.cropName === "string" &&
  typeof value.buyerName === "string" &&
  typeof value.buyerEmail === "string" &&
  isNonNegativeNumber(value.quantityKg) &&
  isNonNegativeNumber(value.totalAmount) &&
  isAdminOrderStatus(value.status) &&
  isAdminOrderPaymentStatus(value.paymentStatus) &&
  typeof value.tranId === "string" &&
  isValidDateString(value.createdAt);

const isAdminOverviewPayment = (
  value: unknown,
): value is AdminOverviewPayment => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.orderId !== "string" ||
    typeof value.tranId !== "string" ||
    !isNonNegativeNumber(value.amount) ||
    typeof value.currency !== "string" ||
    !isAdminGatewayPaymentStatus(value.status) ||
    typeof value.buyerEmail !== "string" ||
    !isValidDateString(value.createdAt)
  ) {
    return false;
  }

  const resolutionOutcome = value.resolutionOutcome;
  return (
    resolutionOutcome === undefined ||
    isAdminPaymentResolutionOutcome(resolutionOutcome)
  );
};

const isAdminOverviewBatch = (value: unknown): value is AdminOverviewBatch =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.cropId === "string" &&
  typeof value.title === "string" &&
  typeof value.cropName === "string" &&
  typeof value.district === "string" &&
  isNonNegativeNumber(value.totalKg) &&
  isNonNegativeNumber(value.availableKg) &&
  isNonNegativeNumber(value.pricePerKg) &&
  isAdminBatchStatus(value.status) &&
  typeof value.operatorName === "string" &&
  typeof value.operatorEmail === "string" &&
  isValidDateString(value.createdAt);

const isAdminOverviewDailyPoint = (
  value: unknown,
): value is AdminOverviewDailyPoint =>
  isRecord(value) &&
  typeof value.date === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
  isNonNegativeNumber(value.orders) &&
  isNonNegativeNumber(value.revenue);

export const isAdminOverviewResponse = (
  value: unknown,
): value is AdminOverviewResponse => {
  if (
    !isRecord(value) ||
    !isRecord(value.users) ||
    !isNonNegativeNumber(value.users.total) ||
    !isNonNegativeNumber(value.users.verifiedOperators) ||
    !isRecord(value.catalog) ||
    !isNonNegativeNumber(value.catalog.activeCrops) ||
    !isNonNegativeNumber(value.catalog.activeCategories) ||
    !isRecord(value.batches) ||
    !isNonNegativeNumber(value.batches.open) ||
    !isNonNegativeNumber(value.batches.totalAvailableKg) ||
    !isRecord(value.orders) ||
    !isNonNegativeNumber(value.orders.total) ||
    !isRecord(value.orders.byStatus) ||
    !isRecord(value.revenue) ||
    !isNonNegativeNumber(value.revenue.totalPaid) ||
    !isNonNegativeNumber(value.revenue.pendingPayments) ||
    !isRecord(value.recent) ||
    !isRecord(value.chart)
  ) {
    return false;
  }

  const byStatus = value.orders.byStatus;

  return (
    ADMIN_ORDER_STATUSES.every((status) =>
      isNonNegativeNumber(byStatus[status]),
    ) &&
    isArrayOf(isAdminOverviewOrder)(value.recent.orders) &&
    isArrayOf(isAdminOverviewPayment)(value.recent.payments) &&
    isArrayOf(isAdminOverviewBatch)(value.recent.batches) &&
    isArrayOf(isAdminOverviewDailyPoint)(value.chart.daily)
  );
};

export const getAdminOverview = (
  token: string,
  signal: AbortSignal,
): Promise<AdminOverviewResponse> =>
  requestAdminData("/api/admin/overview", token, isAdminOverviewResponse, {
    signal,
  });

export const getAdminBatches = (
  token: string,
  signal: AbortSignal,
): Promise<BatchApiRecord[]> =>
  requestAdminData("/api/batches/admin", token, isArrayOf(isBatchApiRecord), {
    signal,
  });

export type AdminOrderRecord = {
  id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image?: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: AdminOrderStatus;
  paymentStatus: AdminOrderPaymentStatus;
  tranId: string;
  createdAt: string;
};

export const isAdminOrderRecord = (value: unknown): value is AdminOrderRecord =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.batchId === "string" &&
  typeof value.batchTitle === "string" &&
  typeof value.cropName === "string" &&
  hasOptionalString(value, "image") &&
  isValidDateString(value.harvestDate) &&
  typeof value.operatorEmail === "string" &&
  typeof value.farmName === "string" &&
  typeof value.buyerName === "string" &&
  typeof value.buyerEmail === "string" &&
  typeof value.deliveryDistrict === "string" &&
  isFiniteNumber(value.quantityKg) &&
  isFiniteNumber(value.pricePerKg) &&
  isFiniteNumber(value.deliveryCharge) &&
  isFiniteNumber(value.totalAmount) &&
  isAdminOrderStatus(value.status) &&
  isAdminOrderPaymentStatus(value.paymentStatus) &&
  typeof value.tranId === "string" &&
  isValidDateString(value.createdAt);

export const getAdminOrders = (
  token: string,
  signal: AbortSignal,
): Promise<AdminOrderRecord[]> =>
  requestAdminData("/api/orders/admin", token, isArrayOf(isAdminOrderRecord), {
    signal,
  });

export type AdminPaymentRecord = {
  id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency: string;
  status: AdminGatewayPaymentStatus;
  cardType?: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt: string;
};

export const isAdminPaymentRecord = (value: unknown): value is AdminPaymentRecord => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.orderId !== "string" ||
    typeof value.batchId !== "string" ||
    typeof value.tranId !== "string" ||
    !isFiniteNumber(value.amount) ||
    typeof value.currency !== "string" ||
    !isAdminGatewayPaymentStatus(value.status) ||
    typeof value.buyerEmail !== "string" ||
    typeof value.operatorEmail !== "string" ||
    typeof value.cropName !== "string" ||
    !isValidDateString(value.createdAt) ||
    !hasOptionalString(value, "valId") ||
    !hasOptionalString(value, "cardType")
  ) {
    return false;
  }
  return true;
};

export const getAdminPayments = (
  token: string,
  signal: AbortSignal,
): Promise<AdminPaymentRecord[]> =>
  requestAdminData("/api/admin/payments", token, isArrayOf(isAdminPaymentRecord), {
    signal,
  });

export type AdminCropPayload = {
  name: string;
  category: string;
  image?: string;
  season?: string;
  description?: string;
  isActive?: boolean;
};

export type AdminCropUpdatePayload = Partial<AdminCropPayload>;

export type AdminCropDeleteResult = {
  id: string;
  deleted: boolean;
};

const isAdminCropDeleteResult = (
  value: unknown,
): value is AdminCropDeleteResult =>
  isRecord(value) &&
  typeof value.id === "string" &&
  value.deleted === true;

export const getAdminCrops = (
  token: string,
  signal: AbortSignal,
): Promise<CropApiRecord[]> =>
  requestAdminData("/api/crops/admin", token, isArrayOf(isCropApiRecord), {
    signal,
  });

export const createAdminCrop = (
  token: string,
  payload: AdminCropPayload,
): Promise<CropApiRecord> =>
  requestAdminData("/api/crops", token, isCropApiRecord, {
    method: "POST",
    body: payload,
  });

export const updateAdminCrop = (
  token: string,
  id: string,
  payload: AdminCropUpdatePayload,
): Promise<CropApiRecord> =>
  requestAdminData(`/api/crops/${encodeURIComponent(id)}`, token, isCropApiRecord, {
    method: "PATCH",
    body: payload,
  });

export const deactivateAdminCrop = (
  token: string,
  id: string,
): Promise<CropApiRecord> =>
  requestAdminData(
    `/api/crops/${encodeURIComponent(id)}/deactivate`,
    token,
    isCropApiRecord,
    { method: "PATCH" },
  );

export const deleteAdminCrop = (
  token: string,
  id: string,
): Promise<AdminCropDeleteResult> =>
  requestAdminData(
    `/api/crops/${encodeURIComponent(id)}`,
    token,
    isAdminCropDeleteResult,
    { method: "DELETE" },
  );

export const getBackendImageUrl = (image?: string): string | null => {
  if (!image?.trim()) {
    return null;
  }

  try {
    const baseUrl = `${API_BASE_URL.replace(/\/+$/, "")}/`;
    const url = new URL(image, baseUrl);

    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
};

export type PublicSession = {
  token: string;
  role?: "user" | "operator" | "admin";
  isVerified?: boolean;
  email?: string;
  name?: string;
};

const readSessionRole = (value: unknown): PublicSession["role"] | undefined =>
  value === "user" || value === "operator" || value === "admin" ? value : undefined;

const readPublicSession = (token: string): PublicSession | null => {
  const claims = readJwtClaims(token);
  if (!claims) return null;
  const session: PublicSession = { token };
  const role = readSessionRole(claims.role);
  if (role) session.role = role;
  if (typeof claims.isVerified === "boolean") {
    session.isVerified = claims.isVerified;
  }
  if (typeof claims.email === "string") session.email = claims.email;
  if (typeof claims.name === "string") session.name = claims.name;
  return session;
};

export const getStoredPublicToken = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    const token = window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    return token && readPublicSession(token) ? token : null;
  } catch {
    return null;
  }
};

export const getStoredPublicSession = (): PublicSession | null => {
  const token = getStoredPublicToken();
  return token ? readPublicSession(token) : null;
};

export const storePublicToken = (token: string): void => {
  storeAdminToken(token);
};

export const clearStoredPublicToken = (): void => {
  clearStoredAdminToken();
};

export const signInPublic = async (
  email: string,
  password: string,
): Promise<PublicSession> => {
  let signInResponse: Response;
  try {
    signInResponse = await fetch(getApiUrl("/api/auth/sign-in/email"), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error("Unable to reach the KrishiHaat API. Check that the backend is running.");
  }
  const signInPayload = await readJson(signInResponse, "/api/auth/sign-in/email");
  if (!signInResponse.ok) throw readApiFailure(signInResponse.status, signInPayload);

  let tokenResponse: Response;
  try {
    tokenResponse = await fetch(getApiUrl("/api/auth/token"), {
      headers: { Accept: "application/json" },
      credentials: "include",
    });
  } catch {
    throw new Error("Unable to retrieve your session token.");
  }
  const tokenPayload = await readJson(tokenResponse, "/api/auth/token");
  if (!tokenResponse.ok) throw readApiFailure(tokenResponse.status, tokenPayload);

  const token = isRecord(tokenPayload) && typeof tokenPayload.token === "string" ? tokenPayload.token : null;
  const session = token ? readPublicSession(token) : null;
  if (!session) throw new Error("Unable to read your account session.");
  return session;
};

export type PublicRegistrationPayload = {
  name: string;
  email: string;
  password: string;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
};

export const registerPublic = async (
  payload: PublicRegistrationPayload,
): Promise<void> => {
  let response: Response;
  try {
    response = await fetch(getApiUrl("/api/auth/sign-up/email"), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Unable to reach the KrishiHaat API. Check that the backend is running.");
  }
  const body = await readJson(response, "/api/auth/sign-up/email");
  if (!response.ok) throw readApiFailure(response.status, body);
};

export const signOutPublic = async (): Promise<void> => {
  await signOutAdmin();
};

export type BuyerOrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";

export type BuyerOrderPaymentStatus = "unpaid" | "paid" | "refund_pending";

export type BuyerOrderRecord = {
  id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image?: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: BuyerOrderStatus;
  paymentStatus: BuyerOrderPaymentStatus;
  tranId: string;
  createdAt: string;
};

const isBuyerOrderStatus = (value: unknown): value is BuyerOrderStatus =>
  value === "pending" ||
  value === "confirmed" ||
  value === "dispatched" ||
  value === "delivered" ||
  value === "failed" ||
  value === "cancelled";

const isBuyerOrderPaymentStatus = (
  value: unknown,
): value is BuyerOrderPaymentStatus =>
  value === "unpaid" || value === "paid" || value === "refund_pending";

export const isBuyerOrderRecord = (
  value: unknown,
): value is BuyerOrderRecord =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.batchId === "string" &&
  typeof value.batchTitle === "string" &&
  typeof value.cropName === "string" &&
  hasOptionalString(value, "image") &&
  isValidDateString(value.harvestDate) &&
  typeof value.operatorEmail === "string" &&
  typeof value.farmName === "string" &&
  typeof value.buyerName === "string" &&
  typeof value.buyerEmail === "string" &&
  typeof value.buyerPhone === "string" &&
  typeof value.deliveryAddress === "string" &&
  typeof value.deliveryDistrict === "string" &&
  isFiniteNumber(value.quantityKg) &&
  isFiniteNumber(value.pricePerKg) &&
  isFiniteNumber(value.deliveryCharge) &&
  isFiniteNumber(value.totalAmount) &&
  isBuyerOrderStatus(value.status) &&
  isBuyerOrderPaymentStatus(value.paymentStatus) &&
  typeof value.tranId === "string" &&
  isValidDateString(value.createdAt);

export type CreateBuyerOrderInput = {
  batchId: string;
  quantityKg: number;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
};

export type InitializeBuyerPaymentResult = {
  gatewayUrl: string;
  tranId: string;
  orderId: string;
};

const isInitializeBuyerPaymentResult = (
  value: unknown,
): value is InitializeBuyerPaymentResult => {
  if (
    !isRecord(value) ||
    typeof value.gatewayUrl !== "string" ||
    typeof value.tranId !== "string" ||
    typeof value.orderId !== "string"
  ) {
    return false;
  }

  try {
    return new URL(value.gatewayUrl).protocol === "https:";
  } catch {
    return false;
  }
};

const requestAuthenticatedData = async <T>(
  path: string,
  token: string,
  isData: TypeGuard<T>,
  init: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> => {
  let response: Response;

  try {
    response = await fetch(getApiUrl(path), {
      method: init.method ?? "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(init.body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
      },
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
      ...(init.signal ? { signal: init.signal } : {}),
    });
  } catch {
    if (init.signal?.aborted) {
      throw new Error("Request cancelled.");
    }

    throw new Error(
      "Unable to reach the KrishiHaat API. Check your connection and try again.",
    );
  }

  const payload = await readJson(response, path);

  if (!response.ok) {
    throw readApiFailure(response.status, payload);
  }

  if (
    !isRecord(payload) ||
    payload.success !== true ||
    typeof payload.message !== "string" ||
    !isData(payload.data)
  ) {
    throw new Error(`The API response for ${path} did not match its contract.`);
  }

  return payload.data;
};

export const getBuyerOrders = (
  token: string,
  signal: AbortSignal,
): Promise<BuyerOrderRecord[]> =>
  requestAuthenticatedData("/api/orders/my", token, isArrayOf(isBuyerOrderRecord), {
    signal,
  });

export const getBuyerOrder = (
  token: string,
  id: string,
  signal: AbortSignal,
): Promise<BuyerOrderRecord> =>
  requestAuthenticatedData(
    `/api/orders/${encodeURIComponent(id)}`,
    token,
    isBuyerOrderRecord,
    { signal },
  );

export const createBuyerOrder = (
  token: string,
  input: CreateBuyerOrderInput,
): Promise<BuyerOrderRecord> =>
  requestAuthenticatedData("/api/orders", token, isBuyerOrderRecord, {
    method: "POST",
    body: input,
  });

export const cancelBuyerOrder = (
  token: string,
  id: string,
): Promise<BuyerOrderRecord> =>
  requestAuthenticatedData(
    `/api/orders/${encodeURIComponent(id)}/cancel`,
    token,
    isBuyerOrderRecord,
    { method: "PATCH" },
  );

export const initializeBuyerPayment = (
  token: string,
  orderId: string,
): Promise<InitializeBuyerPaymentResult> =>
  requestAuthenticatedData("/api/payments/init", token, isInitializeBuyerPaymentResult, {
    method: "POST",
    body: { orderId },
  });

export type OperatorBatchStatus =
  | "open"
  | "dispatched"
  | "delivered"
  | "cancelled";

export type OperatorBatchRecord = BatchApiRecord & {
  status: OperatorBatchStatus;
};

const isOperatorBatchStatus = (
  value: unknown,
): value is OperatorBatchStatus =>
  value === "open" ||
  value === "dispatched" ||
  value === "delivered" ||
  value === "cancelled";

export const isOperatorBatchRecord = (
  value: unknown,
): value is OperatorBatchRecord =>
  isBatchApiRecord(value) && isOperatorBatchStatus(value.status);

export type CreateOperatorBatchInput = {
  cropId: string;
  title: string;
  description?: string;
  image?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
};

export type UpdateOperatorBatchInput = Partial<
  Omit<CreateOperatorBatchInput, "cropId">
>;

export type OperatorBatchDeleteResult = {
  id: string;
  deleted: true;
};

const isOperatorBatchDeleteResult = (
  value: unknown,
): value is OperatorBatchDeleteResult =>
  isRecord(value) && typeof value.id === "string" && value.deleted === true;

export const getOperatorBatches = (
  token: string,
  signal: AbortSignal,
): Promise<OperatorBatchRecord[]> =>
  requestAuthenticatedData(
    "/api/batches/my",
    token,
    isArrayOf(isOperatorBatchRecord),
    { signal },
  );

export const getOperatorBatchOrders = (
  token: string,
  batchId: string,
  signal: AbortSignal,
): Promise<BuyerOrderRecord[]> =>
  requestAuthenticatedData(
    `/api/orders/batch/${encodeURIComponent(batchId)}`,
    token,
    isArrayOf(isBuyerOrderRecord),
    { signal },
  );

export const createOperatorBatch = (
  token: string,
  input: CreateOperatorBatchInput,
): Promise<OperatorBatchRecord> =>
  requestAuthenticatedData("/api/batches", token, isOperatorBatchRecord, {
    method: "POST",
    body: input,
  });

export const updateOperatorBatch = (
  token: string,
  id: string,
  input: UpdateOperatorBatchInput,
): Promise<OperatorBatchRecord> =>
  requestAuthenticatedData(
    `/api/batches/${encodeURIComponent(id)}`,
    token,
    isOperatorBatchRecord,
    { method: "PATCH", body: input },
  );

export const updateOperatorBatchStatus = (
  token: string,
  id: string,
  status: OperatorBatchStatus,
): Promise<OperatorBatchRecord> =>
  requestAuthenticatedData(
    `/api/batches/${encodeURIComponent(id)}/status`,
    token,
    isOperatorBatchRecord,
    { method: "PATCH", body: { status } },
  );

export const deleteOperatorBatch = (
  token: string,
  id: string,
): Promise<OperatorBatchDeleteResult> =>
  requestAuthenticatedData(
    `/api/batches/${encodeURIComponent(id)}`,
    token,
    isOperatorBatchDeleteResult,
    { method: "DELETE" },
  );
