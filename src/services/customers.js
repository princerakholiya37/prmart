const API_BASE_URL = process.env.REACT_APP_API_URL;

const mapCustomer = (customer) => ({
  ...customer,
  orders_count: Number(customer.orders_count || 0),
  total_spent: Number(customer.total_spent || 0),
  total_items: Number(customer.total_items || 0),
  postalCode: customer.postal_code || "",
});

export async function fetchCustomers() {
  const response = await fetch(`${API_BASE_URL}/api/customers`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to load customers.");
  }

  return (data.customers || []).map(mapCustomer);
}
