const API_BASE = '/api/config';
const LAYOUT_API_BASE = '/api/layout';

async function handleResponse(response) {
    if (!response.ok) {
        const error = await response.text();
        throw new Error(error || `HTTP ${response.status}`);
    }
    return response.json();
}

async function fetchJson(url) {
    const response = await fetch(url);
    return handleResponse(response);
}

export const configService = {
    // Routes
    async getRoutes() {
        return fetchJson(`${API_BASE}/routes`);
    },

    async createRoute(route) {
        const response = await fetch(`${API_BASE}/routes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(route)
        });
        return handleResponse(response);
    },

    async updateRoute(id, route) {
        const response = await fetch(`${API_BASE}/routes/${encodeURIComponent(id)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(route)
        });
        return handleResponse(response);
    },

    async deleteRoute(id) {
        const response = await fetch(`${API_BASE}/routes/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        });
        return handleResponse(response);
    },

    // Clusters
    async getClusters() {
        return fetchJson(`${API_BASE}/clusters`);
    },

    async createCluster(cluster) {
        const response = await fetch(`${API_BASE}/clusters`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cluster)
        });
        return handleResponse(response);
    },

    async updateCluster(id, cluster) {
        const response = await fetch(`${API_BASE}/clusters/${encodeURIComponent(id)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cluster)
        });
        return handleResponse(response);
    },

    async deleteCluster(id) {
        const response = await fetch(`${API_BASE}/clusters/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        });
        return handleResponse(response);
    },

    // Handlers
    async getHandlers() {
        return fetchJson(`${API_BASE}/handlers`);
    },

    async getAvailableHandlers() {
        return fetchJson(`${API_BASE}/available-handlers`);
    },

    async createHandler(handler) {
        const response = await fetch(`${API_BASE}/handlers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(handler)
        });
        return handleResponse(response);
    },

    async updateHandler(routeId, handlerName, handler) {
        const response = await fetch(`${API_BASE}/handlers/${encodeURIComponent(routeId)}/${encodeURIComponent(handlerName)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(handler)
        });
        return handleResponse(response);
    },

    async deleteHandler(routeId, handlerName) {
        const response = await fetch(`${API_BASE}/handlers/${encodeURIComponent(routeId)}/${encodeURIComponent(handlerName)}`, {
            method: 'DELETE'
        });
        return handleResponse(response);
    },

    // Layout
    async getLayout() {
        const response = await fetch(`${LAYOUT_API_BASE}/proxy-layout`);
        if (response.status === 204) return null;
        return handleResponse(response);
    },

    async saveLayout(layout) {
        const response = await fetch(`${LAYOUT_API_BASE}/proxy-layout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(layout)
        });
        return handleResponse(response);
    }
};
