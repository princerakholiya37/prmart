const API_BASE_URL = process.env.REACT_APP_API_URL;

const mapOrder = (order) => ({
  ...order,
  amount: Number(order.amount),
  item_count: Number(order.item_count || 0),
  items: Array.isArray(order.items) ? order.items : [],
});

async function parseResponse(response) {
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to load orders.");
  }

  if (data.order) {
    return mapOrder(data.order);
  }

  return (data.orders || []).map(mapOrder);
}

export async function fetchMyOrders(email) {
  if (!API_BASE_URL) {
    throw new Error("REACT_APP_API_URL is not configured.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/orders/mine?email=${encodeURIComponent(email)}`,
  );

  return parseResponse(response);
}

export async function fetchAllOrders() {
  if (!API_BASE_URL) {
    throw new Error("REACT_APP_API_URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/api/orders/all`);

  return parseResponse(response);
}

export async function fetchOrderById(orderId) {
  if (!API_BASE_URL) {
    throw new Error("REACT_APP_API_URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`);

  return parseResponse(response);
}

export async function updateOrderStatus(orderId, status) {
  if (!API_BASE_URL) {
    throw new Error("REACT_APP_API_URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  return parseResponse(response);
}

export async function cancelOrder(orderId, email) {
  if (!API_BASE_URL) {
    throw new Error("REACT_APP_API_URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}/cancel`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  return parseResponse(response);
}
