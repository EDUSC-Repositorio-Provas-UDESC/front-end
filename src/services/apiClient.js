export const USER_STORAGE_KEY = 'udesc_estuda_user';

function normalizeBaseUrl(raw) {
    if (!raw) return '';
    return String(raw).trim().replace(/\/+$/, '').replace(/\/api$/i, '');
}

export const API_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_URL) || 'http://localhost:8001';

const DEFAULT_MESSAGES = {
    0: 'Não foi possível conectar ao servidor. Verifique sua conexão.',
    400: 'Requisição inválida.',
    401: 'Sessão expirada ou credenciais inválidas. Faça login novamente.',
    403: 'Você não tem permissão para realizar esta ação.',
    404: 'Recurso não encontrado.',
    409: 'Conflito: o registro já existe ou foi alterado.',
    422: 'Dados inválidos. Verifique os campos informados.',
    500: 'Erro interno no servidor. Tente novamente mais tarde.',
};

export class ApiError extends Error {
    constructor(message, { status = 0, details = null } = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
    }
}

export function getStoredUser() {
    try {
        const stored = localStorage.getItem(USER_STORAGE_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

export function getAuthToken() {
    return getStoredUser()?.token || null;
}

function buildUrl(path, params) {
    const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
    if (!params) return url;

    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;
        if (Array.isArray(value)) {
            value.forEach((v) => search.append(key, String(v)));
        } else {
            search.append(key, String(value));
        }
    });
    const qs = search.toString();
    return qs ? `${url}?${qs}` : url;
}

function formatValidationItem(item) {
    if (!item || typeof item !== 'object') return String(item);
    const loc = Array.isArray(item.loc)
        ? item.loc.filter((part) => !['body', 'query', 'path', 'header'].includes(part)).join('.')
        : '';
    return loc ? `${loc}: ${item.msg}` : item.msg;
}

function extractErrorMessage(status, data) {
    const detail = data && typeof data === 'object' ? data.detail ?? data.message : data;

    if (typeof detail === 'string' && detail.trim()) return detail;

    if (Array.isArray(detail) && detail.length) {
        const fields = detail.map(formatValidationItem).filter(Boolean).join('; ');
        return `${DEFAULT_MESSAGES[422]} (${fields})`;
    }

    return DEFAULT_MESSAGES[status] || (status >= 500 ? DEFAULT_MESSAGES[500] : `Erro HTTP ${status}.`);
}

async function parseBody(response) {
    const text = await response.text();
    if (!text) return null;
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

export async function apiRequest(
    path,
    { method = 'GET', params, body, auth = true, signal } = {}
) {
    const headers = { Accept: 'application/json' };
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    if (body != null && !isFormData) headers['Content-Type'] = 'application/json';

    if (auth) {
        const token = getAuthToken();
        if (token) headers.Authorization = `Bearer ${token}`;
    }

    let response;
    try {
        response = await fetch(buildUrl(path, params), {
            method,
            headers,
            body: body == null ? undefined : isFormData ? body : JSON.stringify(body),
            signal,
        });
    } catch (err) {
        if (err?.name === 'AbortError') throw err;
        throw new ApiError(DEFAULT_MESSAGES[0], { status: 0, details: err });
    }

    if (response.status === 204) return null;

    const data = await parseBody(response);
    if (!response.ok) {
        // Token recusado (sessão vencida): encerra a sessão e volta ao login
        if (response.status === 401 && auth && getAuthToken()) {
            localStorage.removeItem(USER_STORAGE_KEY);
            window.location.assign('/');
        }
        throw new ApiError(extractErrorMessage(response.status, data), {
            status: response.status,
            details: data,
        });
    }
    return data;
}

/** Atalhos por método HTTP. */
export const apiClient = {
    request: apiRequest,
    get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
    post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
    delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
};

export default apiClient;
