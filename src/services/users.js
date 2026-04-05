const API_BASE_URL = process.env.REACT_APP_API_URL;

const mapUser = (user) => ({
  ...user,
  address: user.address || "",
  city: user.city || "",
  state: user.state || "",
  postalCode: user.postal_code || "",
});

export async function fetchUserProfile(email) {
  const response = await fetch(
    `${API_BASE_URL}/api/auth/profile?email=${encodeURIComponent(email)}`,
  );
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to load profile.");
  }

  return mapUser(data.user);
}

export async function updateUserProfile(payload) {
  const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to update profile.");
  }

  return mapUser(data.user);
}
