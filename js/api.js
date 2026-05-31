const API_URL = "http://localhost:8089/api";

async function apiRequest(path, options = {}) {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    if (!response.ok) {
        throw new Error("Request failed");
    }

    return response.json();
}

async function login(email, password) {
    const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });

    const token = data.token || data.accessToken || data.jwt;
    if (token) {
        localStorage.setItem("token", token);
    }
    return data;
}

function buildQuery(params = {}) {
    const query = new URLSearchParams(params).toString();
    return query ? `?${query}` : "";
}

function getProducts(params = {}) {
    return apiRequest(`/products${buildQuery(params)}`);
}
