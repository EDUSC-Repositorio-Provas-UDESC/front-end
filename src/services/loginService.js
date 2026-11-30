import { apiRequest, getStoredUser, USER_STORAGE_KEY } from './apiClient';

export const loginService = {

    login: async (email, password, rememberMe = false) => {
        if (!email || !password) {
            throw new Error('Por favor, informe seu e-mail institucional e sua senha.');
        }

        if (!email.includes('@')) {
            throw new Error('E-mail institucional em formato inválido.');
        }

        if (password.length < 6) {
            throw new Error('A senha deve conter ao menos 6 caracteres.');
        }

        const result = await apiRequest('/api/auth/login', {
            method: 'POST',
            auth: false,
            body: { email, password, rememberMe },
        });

        if (result?.user) {
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(result.user));
        }

        return result;
    },
    register: async ({ name, email, password, course, role, termsAccepted }) => {
        if (!termsAccepted) {
            throw new Error('É necessário aceitar os Termos de Uso e Política de Privacidade para prosseguir.');
        }

        if (!name?.trim()) {
            throw new Error('Por favor, informe seu nome completo.');
        }

        if (!email || !email.includes('@')) {
            throw new Error('Por favor, insira um e-mail institucional válido.');
        }

        if (!password || password.length < 8) {
            throw new Error('A senha deve possuir no mínimo 8 caracteres.');
        }

        if (!course) {
            throw new Error('Selecione seu curso de graduação.');
        }

        return apiRequest('/api/auth/register', {
            method: 'POST',
            auth: false,
            body: {
                name: name.trim(),
                email: email.trim(),
                password,
                course,
                role,
            },
        });
    },
    logout: async () => {
        try {
            await apiRequest('/api/auth/logout', {
                method: 'POST',
            });
        } catch {
            // A sessão local é encerrada mesmo se o servidor estiver indisponível.
        }
        localStorage.removeItem(USER_STORAGE_KEY);
        return { success: true };
    },
    requestPasswordReset: async (email) => {
        const value = String(email || '').trim();
        if (!value || !value.includes('@')) {
            throw new Error('Informe um e-mail institucional válido.');
        }

        return apiRequest('/api/auth/password/forgot', {
            method: 'POST',
            auth: false,
            body: { email: value },
        });
    },
    verifyResetCode: async (email, code) => {
        const value = String(code || '').trim();
        if (!/^\d{6}$/.test(value)) {
            throw new Error('O código deve ter 6 dígitos.');
        }

        return apiRequest('/api/auth/password/verify', {
            method: 'POST',
            auth: false,
            body: { email: String(email || '').trim(), code: value },
        });
    },
    resetPassword: async ({ resetToken, newPassword }) => {
        if (!newPassword || newPassword.length < 8) {
            throw new Error('A nova senha deve ter ao menos 8 caracteres.');
        }

        return apiRequest('/api/auth/password/reset', {
            method: 'POST',
            auth: false,
            body: { resetToken, newPassword },
        });
    },
    getCourses: () => apiRequest('/api/courses', { auth: false }),
    getCurrentUser: () => getStoredUser(),
};

export default loginService;
