import { apiRequest } from './apiClient';

const orIfNotFound = (value) => (err) => {
    if (err.status === 404) return value;
    throw err;
};

export const subjectService = {
    getFavorites: async () => {
        return apiRequest('/api/subjects/favorites');
    },
    getAllSubjects: async () => {
        return apiRequest('/api/subjects/all');
    },
    setFavorite: (tag, favorite) =>
        apiRequest(`/api/subjects/${encodeURIComponent(tag)}/favorite`, {
            method: favorite ? 'PUT' : 'DELETE',
        }),
    getSubject: async (tag) => {
        return apiRequest(`/api/subjects/${encodeURIComponent(tag)}`).catch(orIfNotFound(null));
    },
    getResources: async ({ tag, category = 'all', search = '', limit = 5 } = {}) => {
        return apiRequest(`/api/subjects/${encodeURIComponent(tag)}/resources`, {
            params: { category, search, limit },
        }).catch(orIfNotFound({ items: [], total: 0 }));
    },
    getFilterOptions: async (course = '') => {
        return apiRequest('/api/subjects/filters', {
            params: { course },
        });
    },
    getCatalog: async ({ search = '', course = '', subject = '', teacher = '', page = 1, pageSize = 6 } = {}) => {
        return apiRequest('/api/subjects', {
            params: { search, course, subject, teacher, page, pageSize },
        });
    },
    getContentPDF: async (id) => {
        return apiRequest(`/api/contents/pdf/${encodeURIComponent(id || '')}`);
    },
    getResourceById: async (id) => {
        return subjectService.getContentPDF(id);
    },
    getContentLink: async (id) => {
        return apiRequest(`/api/contents/link/${encodeURIComponent(id || '')}`);
    },
    getContentActivity: async (id) => {
        return apiRequest(`/api/contents/activity/${encodeURIComponent(id || '')}`);
    },
    getMyContributions: async ({ page = 1, pageSize = 5 } = {}) => {
        return apiRequest('/api/contributions/me', {
            params: { page, pageSize },
        });
    },
    getContributionById: async (id) => {
        const contribution = await apiRequest(`/api/contributions/${encodeURIComponent(id || '')}`)
            .catch(orIfNotFound(null));
        if (!contribution) return null;
        // O servidor não manda alternativas nas questões de resultado direto; o formulário precisa delas
        const questions = contribution.questions.map((q) => ({
            ...q,
            options: q.options ?? ['A', 'B', 'C', 'D'].map((option) => ({ id: option, label: `${option}. ` })),
        }));
        return { ...contribution, questions };
    },
    uploadFile: (file) => {
        const body = new FormData();
        body.append('file', file);
        return apiRequest('/api/uploads', { method: 'POST', body });
    },
    saveContribution: async (payload) => {
        const isUpdate = Boolean(payload?.id);
        const endpoint = isUpdate
            ? `/api/contributions/${encodeURIComponent(payload.id)}`
            : '/api/contributions';

        return apiRequest(endpoint, {
            method: isUpdate ? 'PUT' : 'POST',
            body: payload,
        });
    },
    deleteContribution: async (id) => {
        return apiRequest(`/api/contributions/${encodeURIComponent(id || '')}`, {
            method: 'DELETE',
        });
    },
    getNotes: async (resourceId) => {
        if (!resourceId) return [];
        return apiRequest(`/api/annotations/${encodeURIComponent(resourceId)}/notes`);
    },
    saveNote: async (resourceId, { title, content }) => {
        return apiRequest(`/api/annotations/${encodeURIComponent(resourceId)}/notes`, {
            method: 'POST',
            body: { title, content },
        });
    },
    deleteNote: async (resourceId, noteId) => {
        return apiRequest(
            `/api/annotations/${encodeURIComponent(resourceId)}/notes/${encodeURIComponent(noteId)}`,
            {
                method: 'DELETE',
            }
        );
    },
    getAnnotatedResources: async ({ category = 'all', page = 1, pageSize = 5 } = {}) => {
        return apiRequest('/api/annotations', {
            params: { category, page, pageSize },
        });
    },
    getAnnotatedResourceById: async (resourceId) => {
        if (!resourceId) return null;
        return apiRequest(`/api/annotations/${encodeURIComponent(resourceId)}`).catch(orIfNotFound(null));
    },
};

export default subjectService;
