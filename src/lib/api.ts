const API_BASE_URL = process.env.NODE_ENV === 'production'
    ? 'https://your-domain.com'
    : 'http://localhost:3000';

class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = 'ApiError';
    }
}

async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_BASE_URL}/api${endpoint}`;

    const config: RequestInit = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    };

    try {
        const response = await fetch(url, config);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new ApiError(
                response.status,
                errorData.error || `HTTP ${response.status}: ${response.statusText}`
            );
        }

        return await response.json();
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(0, `Network error: ${error.message}`);
    }
}

// Degrees API
export const degreesApi = {
    getAll: () => apiRequest<any[]>('/degrees'),
    getById: (id: string) => apiRequest<any>(`/degrees/${id}`),
    create: (data: any) => apiRequest<any>('/degrees', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => apiRequest<any>(`/degrees/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest<void>(`/degrees/${id}`, {
        method: 'DELETE',
    }),
};

// Departments API
export const departmentsApi = {
    getAll: () => apiRequest<any[]>('/departments'),
    getById: (id: string) => apiRequest<any>(`/departments/${id}`),
    create: (data: any) => apiRequest<any>('/departments', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => apiRequest<any>(`/departments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest<void>(`/departments/${id}`, {
        method: 'DELETE',
    }),
};

// Teachers API
export const teachersApi = {
    getAll: () => apiRequest<any[]>('/teachers'),
    getById: (id: string) => apiRequest<any>(`/teachers/${id}`),
    create: (data: any) => apiRequest<any>('/teachers', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => apiRequest<any>(`/teachers/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest<void>(`/teachers/${id}`, {
        method: 'DELETE',
    }),
};

// Subjects API
export const subjectsApi = {
    getAll: () => apiRequest<any[]>('/subjects'),
    getById: (id: string) => apiRequest<any>(`/subjects/${id}`),
    create: (data: any) => apiRequest<any>('/subjects', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => apiRequest<any>(`/subjects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest<void>(`/subjects/${id}`, {
        method: 'DELETE',
    }),
};

// Semesters API
export const semestersApi = {
    getAll: () => apiRequest<any[]>('/semesters'),
    getById: (id: string) => apiRequest<any>(`/semesters/${id}`),
    create: (data: any) => apiRequest<any>('/semesters', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => apiRequest<any>(`/semesters/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest<void>(`/semesters/${id}`, {
        method: 'DELETE',
    }),
};

// Classes API
export const classesApi = {
    getAll: () => apiRequest<any[]>('/classes'),
    getById: (id: string) => apiRequest<any>(`/classes/${id}`),
    create: (data: any) => apiRequest<any>('/classes', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => apiRequest<any>(`/classes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest<void>(`/classes/${id}`, {
        method: 'DELETE',
    }),
};

// Assignments API
export const assignmentsApi = {
    getAll: () => apiRequest<any[]>('/assignments'),
    getById: (id: string) => apiRequest<any>(`/assignments/${id}`),
    create: (data: any) => apiRequest<any>('/assignments', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => apiRequest<any>(`/assignments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest<void>(`/assignments/${id}`, {
        method: 'DELETE',
    }),
};

// Statistics API
export const statisticsApi = {
    get: () => apiRequest<any>('/statistics'),
};

// Reports API
export const reportsApi = {
    generate: (params: {
        type: 'teacher' | 'department' | 'university';
        academicYear: string;
        teacherId?: string;
        departmentId?: string;
    }) => {
        const searchParams = new URLSearchParams({
            type: params.type,
            academicYear: params.academicYear
        });

        if (params.teacherId) searchParams.append('teacherId', params.teacherId);
        if (params.departmentId) searchParams.append('departmentId', params.departmentId);

        return apiRequest<any>(`/reports?${searchParams}`);
    }
};

export { ApiError }; 