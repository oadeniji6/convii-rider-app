import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_BASE = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:8000";

type Tokens = { access: string; refresh: string };

const accessKey = "convii_access_token";
const refreshKey = "convii_refresh_token";

export async function saveTokens(t: Tokens) {
  await SecureStore.setItemAsync(accessKey, t.access);
  await SecureStore.setItemAsync(refreshKey, t.refresh);
}

export async function getTokens(): Promise<Tokens | null> {
  const access = await SecureStore.getItemAsync(accessKey);
  const refresh = await SecureStore.getItemAsync(refreshKey);
  if (!access || !refresh) return null;
  return { access, refresh };
}

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const tokens = await getTokens();
  if (tokens?.access) {
    config.headers = config.headers ?? {};
    (config.headers as any).Authorization = `Bearer ${tokens.access}`;
  }
  return config;
});

let refreshing = false;
let queue: Array<() => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      if (refreshing) {
        await new Promise<void>((resolve) => queue.push(resolve));
        return api(original);
      }
      original._retry = true;
      try {
        refreshing = true;
        const tokens = await getTokens();
        if (!tokens?.refresh) throw new Error("No refresh token");
        const r = await axios.post(`${API_BASE}/api/token/refresh/`, { refresh: tokens.refresh });
        await saveTokens({ access: r.data.access, refresh: tokens.refresh });
        queue.forEach((fn) => fn()); queue = [];
        return api(original);
      } catch (e) {
        queue.forEach((fn) => fn()); queue = [];
        throw e;
      } finally {
        refreshing = false;
      }
    }
    throw error;
  }
);

const API = "https://api-dev.conviilock.com"; // TEMP hardcode for test

export async function loginDebug(username: string, password: string) {
  const url = `${API}/api/token/`; // NOTE: trailing slash
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const text = await res.text(); // read raw for debugging
  console.log("LOGIN URL:", url);
  console.log("STATUS:", res.status);
  console.log("RAW BODY (first 500):", text.slice(0, 500));

  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text}`);

  let data: any;
  try { data = JSON.parse(text); } catch {
    throw new Error(`JSON parse failed. Body: ${text.slice(0, 200)}`);
  }

  if (!data?.access || !data?.refresh) {
    throw new Error(`No refresh token. Body: ${JSON.stringify(data).slice(0, 300)}`);
  }

  return data; // { access, refresh }
}

export async function login(username: string, password: string) {
  const r = await api.post("/api/token/", { username, password });
  await saveTokens({ access: r.data.access, refresh: r.data.refresh });
}

export async function fetchMe() {
  const r = await api.get("/api/me/");
  return r.data as { id: number; username: string; email: string; first_name: string; last_name: string };
}

export type OrderStatus =
  | "ORDER_CREATED"
  | "RECEIVED"
  | "IN_TRANSIT"
  | "PROCESSING"
  | "READY_FOR_REVIEW"
  | "READY"
  | "COMPLETED"
  | "CANCELED"
  | "REJECTED";

export type OrderItem = {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit_price: string | number;
  notes?: string;
  damage_notes?: string;
  line_total: string;
};

export type Order = {
  id: number;
  code: string;
  status: OrderStatus;
  currency: string;
  quoted_total: string;
  approved_total: string | null;
  customer_review_required: boolean;
  customer_review_approved: boolean | null;
  customer_reviewed_at: string | null;
  notes: string;
  items?: OrderItem[];
  created_at: string;
  updated_at: string;
};

// attach token
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("convii_token");
  if (token) {
    config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` };
  }
  // temporary log
  console.log("➡️", config.method?.toUpperCase(), config.baseURL + config.url);
  return config;
});

// temporary error logger (remove later)
api.interceptors.response.use(
  (r) => r,
  (err) => {
    console.log("❌ API error:", err?.response?.status, err?.message, err?.response?.data);
    return Promise.reject(err);
  }
);

export async function listOrders(params?: { status?: string; exclude_status?: string }) {
  const r = await api.get("/api/orders/", { params });
  return r.data;
}

export async function getOrder(id: number): Promise<Order> {
  const r = await api.get(`/api/orders/${id}/`);
  return r.data;
}

export async function createOrder(payload: { code?: string; notes?: string }) {
  const r = await api.post("/api/orders/", payload);
  return r.data;
}

export async function updateOrderStatus(id: number, status: Order["status"]): Promise<Order> {
  const r = await api.post(`/api/orders/${id}/status/`, { status });
  return r.data;
}

export async function listItems(orderId: number): Promise<OrderItem[]> {
  const r = await api.get(`/api/orders/${orderId}/items/`);
  return r.data;
}

export async function addItem(orderId: number, payload: Partial<OrderItem> & { name: string }): Promise<OrderItem> {
  const r = await api.post(`/api/orders/${orderId}/items/`, payload);
  return r.data;
}

export async function submitReview(orderId: number): Promise<Order> {
  const r = await api.post(`/api/orders/${orderId}/submit_review/`);
  return r.data;
}

export async function getOrderTimeline(id: number): Promise<{key:string; label:string; at:string|null}[]> {
  const r = await api.get(`/api/orders/${id}/timeline/`);
  return r.data;
}

export async function register(payload: {
  first_name: string; last_name: string; username: string;
  email: string; phone: string; password: string; accept_terms: boolean;
}) {
  const r = await api.post("/api/auth/register/", payload);
  // store token immediately so user is logged in
  const { access } = r.data;
  if (access) await SecureStore.setItemAsync("convii_token", access);
  return r.data;
}

export async function listLocations() {
  const r = await api.get("/api/locations/");
  return r.data as Array<{id:number; name:string; address:string;}>;
}

export async function setMyLocation(location_id: number) {
  const r = await api.post("/api/profile/", { location_id });
  return r.data;
}

// helper for “latest event” in orders list (new field coming below), fallback to created_at
export function displayWhen(order: any) {
  const iso = order.latest_event_at || order.created_at;
  return iso ? new Date(iso).toLocaleString() : "—";
}

export async function getMyProfile() {
  const r = await api.get("/api/profile/");
  return r.data; // contains { location: { id, name, address, ... }, phone, ... }
}

export async function getMe() {
  const r = await api.get("/api/me/");
  return r.data; // { id, username, email, first_name, last_name }
}

export async function listLockerDoors(opts?: { onlyAvailable?: boolean }) {
  const q = opts?.onlyAvailable ? "?only_available=true" : "";
  const r = await api.get(`/api/locker-doors/${q}`);
  return r.data as Array<{
    id: number;
    number: number;
    is_available: boolean;
    locker: { id: number; name: string };
  }>;
}

export async function createOrderWithDoor(doorId: number, dropoffCode: string) {
  const r = await api.post("/api/orders/", {
    intake_door_id: doorId,
    dropoff_code: dropoffCode,  // <-- send the client-generated code
  });
  return r.data;
}

export async function approveReview(id: number) {
  const r = await api.post(`/api/orders/${id}/approve-review/`, {});
  return r.data;
}
export async function rejectReview(id: number, reason = "") {
  const r = await api.post(`/api/orders/${id}/reject-review/`, { reason });
  return r.data;
}

// Payment methods
export async function listPaymentMethods() {
  const r = await api.get("/api/payment_methods/");
  return r.data;
}
export async function initAddCard() {
  const r = await api.post("/api/payment_methods/init/");
  return r.data as { authorization_url: string; reference: string };
}
export async function finalizeAddCard(reference: string) {
  const r = await api.post("/api/payment_methods/finalize/", { reference });
  return r.data;
}
export async function deleteCard(id: number) {
  await api.delete(`/api/payment_methods/${id}/`);
}
export async function makePrimary(id: number) {
  const r = await api.post(`/api/payment_methods/${id}/make_primary/`);
  return r.data;
}

export async function completeOrder(id: number, reason = "") {
  const r = await api.post(`/api/orders/${id}/complete/`);
  return r.data;
}

// Charge order
export async function payOrder(orderId: number) {
  const r = await api.post("/api/payments/pay_order/", { order_id: orderId });
  return r.data;
}

export type CategoryPrice = {
  category_id: number;
  category_name: string;
  unit_price: number; // from FacilityPrice for user/location
};

export async function getCategoryPrices(): Promise<CategoryPrice[]> {
  const { data } = await api.get("/api/orders/categories/with-prices/");
  return data;
}

export type CreateOrderItemInput = {
  category_id: number; 
  quantity: number 
};

export async function createOrderWithItems(items: CreateOrderItemInput[]) {
  const { data } = await api.post("/api/orders/create-with-items/", { items });
  return data as { id: number; status: Order["status"] };
}

export async function deleteOrder(orderId: number) {
  await api.delete(`/api/orders/${orderId}/`);
}

export async function updateOrderIntakeDoor(
  orderId: number,
  doorId: number,
  dropoffCode: string
) {
  const { data } = await api.post(`/api/orders/${orderId}/update-intake-door/`, {
    door_id: doorId,
    dropoff_code: dropoffCode,
  });
  return data;
}

export async function updateOrderItems(
  orderId: number,
  items: CreateOrderItemInput[]
) {
  const { data } = await api.put(`/api/orders/${orderId}/set-items/`, { items });
  return data as { id: number; status: Order["status"] };
}

// --- Rider & Facility helpers ---
export async function listRiderJobs(params?: { status?: string }) {
  const r = await api.get("/api/rider/jobs/", { params });
  return r.data;
}
export async function getRiderJob(orderId: number) {
  const r = await api.get(`/api/rider/jobs/${orderId}/`);
  return r.data;
}
export async function riderAction(orderId: number, action: string, payload?: any) {
  const r = await api.post(`/api/rider/jobs/${orderId}/${action}/`, payload ?? {});
  return r.data;
}

export async function listFacilityOrders(params?: { status?: string }) {
  const r = await api.get("/api/facility/orders/", { params });
  return r.data;
}
export async function getFacilityOrder(orderId: number) {
  const r = await api.get(`/api/facility/orders/${orderId}/`);
  return r.data;
}
export async function facilityAction(orderId: number, action: string, payload?: any) {
  const r = await api.post(`/api/facility/orders/${orderId}/${action}/`, payload ?? {});
  return r.data;
}
