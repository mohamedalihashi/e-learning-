const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1';
const accessTokenKey = 'horseed_access_token';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
  isEmailVerified: boolean;
};

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const accessToken = localStorage.getItem(accessTokenKey);
  const response = await fetch(`${apiUrl}${path}`, {
    credentials: 'include',
    headers: {
      'content-type': 'application/json',
      ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
      ...options.headers
    },
    ...options
  });
  const payload = (await response.json()) as { ok: boolean; data?: T; error?: { message: string } };
  if (!response.ok || !payload.ok) {
    throw new Error(payload.error?.message ?? 'Codsiga wuu fashilmay.');
  }
  return payload.data as T;
}

export function saveAccessToken(token: string): void {
  localStorage.setItem(accessTokenKey, token);
}

export function clearAccessToken(): void {
  localStorage.removeItem(accessTokenKey);
}

export function getAccessToken(): string | null {
  return localStorage.getItem(accessTokenKey);
}

export function hasAccessToken(): boolean {
  return Boolean(getAccessToken());
}

export type EnrollmentSummary = {
  id: string;
  status: 'ACTIVE' | 'COMPLETED' | 'REFUNDED' | 'CANCELLED';
  enrolledAt: string;
  completedAt?: string | null;
  course: {
    id: string;
    title: string;
    slug: string;
    thumbnailUrl?: string | null;
    priceMinor: number;
    discountPriceMinor?: number | null;
    currency: string;
  };
  payment?: {
    id: string;
    status: string;
    method: string;
    amountMinor: number;
    currency: string;
    providerReference?: string | null;
  } | null;
};

export type CheckoutResult = {
  alreadyEnrolled: boolean;
  enrollment: EnrollmentSummary | null;
  payment?: EnrollmentSummary['payment'];
};

export type EnrollmentStatusResult = {
  enrolled: boolean;
  enrollment: EnrollmentSummary | null;
};

export type CategorySummary = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  _count: { courses: number };
};

export type CourseSummary = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  thumbnailUrl?: string | null;
  priceMinor: number;
  discountPriceMinor?: number | null;
  currency: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  language: string;
  durationMinutes: number;
  isDraft?: boolean;
  isFeatured: boolean;
  createdAt: string;
  category?: { id: string; name: string; slug: string } | null;
  _count: { enrollments: number; reviews: number };
};

export type CourseDetail = CourseSummary & {
  fullDescription: string;
  requirements: string[];
  outcomes: string[];
  sections: Array<{
    id: string;
    title: string;
    position: number;
    lessons: Array<{
      id: string;
      title: string;
      slug: string;
      type: 'VIDEO' | 'TEXT' | 'PDF' | 'QUIZ';
      position: number;
      durationSeconds: number;
      isFreePreview: boolean;
    }>;
  }>;
  reviews: Array<{ id: string; rating: number; body?: string | null; createdAt: string; user: { name: string } }>;
};

export type PaginatedCourses = {
  items: CourseSummary[];
  pagination: { page: number; pageSize: number; total: number; pageCount: number };
};
