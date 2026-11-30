import { apiRequest } from './apiClient';

export async function getDashboardStats() {
    return apiRequest('/api/professor/dashboard');
}
export async function getProfessorSubjects() {
    return apiRequest('/api/professor/subjects');
}
export async function getAvailableCourses() {
    return apiRequest('/api/professor/courses');
}
export async function validateSubjectCode(code, courseId) {
    if (!code || !courseId) return { available: false, message: '' };

    return apiRequest('/api/professor/subjects/validate-code', {
        params: { code, courseId },
    });
}
export async function createSubject(payload) {
    return apiRequest('/api/professor/subjects', {
        method: 'POST',
        body: payload,
    });
}
export async function updateSubject(id, payload) {
    return apiRequest(`/api/professor/subjects/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: payload,
    });
}
