import { apiRequest } from './apiClient';

export async function getRequestsSummary() {
    return apiRequest('/api/admin/requests/summary');
}

export async function getRequests({ status, q } = {}) {
    return apiRequest('/api/admin/requests', {
        params: { status, q },
    });
}

export async function decideRequest(id, { decision, justification }) {
    return apiRequest(`/api/admin/requests/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { decision, justification },
    });
}

export async function getCourseOptions() {
    return apiRequest('/api/admin/courses/options');
}

export async function getCourses({ q } = {}) {
    return apiRequest('/api/admin/courses', {
        params: { q },
    });
}

export async function createCourse(payload) {
    return apiRequest('/api/admin/courses', {
        method: 'POST',
        body: payload,
    });
}

export async function updateCourse(id, payload) {
    return apiRequest(`/api/admin/courses/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: payload,
    });
}

export async function deleteCourse(id) {
    const result = await apiRequest(`/api/admin/courses/${encodeURIComponent(id)}`, {
        method: 'DELETE',
    });
    return result ?? { success: true };
}

export async function getProfileOptions() {
    return apiRequest('/api/admin/profiles/options');
}

export async function getProfiles({ q, role, courseId } = {}) {
    return apiRequest('/api/admin/profiles', {
        params: { q, role, courseId },
    });
}

export async function assignRole(id, { role, subjects }) {
    return apiRequest(`/api/admin/profiles/${encodeURIComponent(id)}/role`, {
        method: 'PUT',
        body: { role, subjects },
    });
}

export async function deleteProfile(id) {
    const result = await apiRequest(`/api/admin/profiles/${encodeURIComponent(id)}`, {
        method: 'DELETE',
    });
    return result ?? { success: true };
}
