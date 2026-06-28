import { authApi } from '../api/authApi';
import type { AuthResponse, LoginRequest, RegisterRequest, UserDto } from '../types/auth';

export async function loginUser(request: LoginRequest): Promise<AuthResponse> {
  const response = await authApi.post<AuthResponse>('/api/auth/login', request);
  return response.data;
}

export async function registerUser(request: RegisterRequest): Promise<AuthResponse> {
  const response = await authApi.post<AuthResponse>('/api/auth/register', request);
  return response.data;
}

export async function getCurrentUser(): Promise<UserDto> {
  const response = await authApi.get<UserDto>('/api/auth/me');
  return response.data;
}
