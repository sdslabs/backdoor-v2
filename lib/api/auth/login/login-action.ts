'use server';

import { getAuthAxios, getUnauthenticatedAxios } from '@/lib/api/axios';
import { HTTPAuthorizeResp, UserRole } from '@/lib/types';
import { AxiosError } from 'axios';
import { cookies } from 'next/headers';
import { LoginSchema } from '@/lib/schemas/auth';
import { SESSION_USERNAME_COOKIE } from '@/lib/constants';

interface ActionResponse {
  verifiedEmail?: string;
  success: boolean;
  errors?: {
    username?: string;
    password?: string;
    general?: string;
  };
  message?: string;
  token?: string;
  role?: UserRole;
}

export async function loginAction(
  _: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const values = Object.fromEntries(formData.entries());
  const parsed = LoginSchema.safeParse(values);

  if (!parsed.success) {
    const { username: usernameError, password: passwordError } =
      parsed.error.flatten().fieldErrors;
    return {
      success: false,
      // TODO: handle this a better way
      errors: {
        username: usernameError ? usernameError[0] : '',
        password: passwordError ? passwordError[0] : '',
      },
    };
  }

  const { username, password } = parsed.data;
  const axiosInstance = getAuthAxios();
  axiosInstance.defaults.headers['Content-Type'] = 'multipart/form-data';

  try {
    const response = await axiosInstance.post<HTTPAuthorizeResp>(
      '/auth/login',
      {
        username,
        password,
      }
    );

    const { token, message, role } = response.data;
    const cookieStore = await cookies();
    cookieStore.set('auth', token);
    cookieStore.set(SESSION_USERNAME_COOKIE, username);

    return { success: true, message, role: role as UserRole };
  } catch (error) {
    if (error instanceof AxiosError && error.response) {
      const { data } = error.response;
      return {
        success: false,
        errors: {
          general:
            data.message ||
            'Login failed. Check your credentials, or try again later.',
        },
      };
    }

    return {
      success: false,
      errors: {
        general: 'An unexpected error occurred',
      },
    };
  }
}

export async function googleAction(
  credential: string,
  nonce: string,
  profile?: { username: string; name: string; 'ssh-key': string }
): Promise<ActionResponse> {
  try {
    const res = await getAuthAxios().post<{
      needs_profile?: boolean;
      email?: string;
      username: string;
      token: string;
      role: UserRole;
    }>(
      profile ? '/auth/google/register' : '/auth/google',
      new URLSearchParams({ credential, nonce, ...profile }),
      { timeout: 10000 }
    );
    if (res.data.needs_profile)
      return { success: true, verifiedEmail: res.data.email };
    if (!res.data.token || !res.data.username) throw new Error();
    const jar = await cookies();
    jar.set('auth', res.data.token);
    jar.set(SESSION_USERNAME_COOKIE, res.data.username);
    return { success: true, role: res.data.role };
  } catch (e) {
    return {
      success: false,
      errors: {
        general:
          (e instanceof AxiosError && e.response?.data?.message) ||
          'Google sign-in failed. Use your IITR Google account.',
      },
    };
  }
}
