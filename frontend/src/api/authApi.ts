import { env } from '../config/env';
import { createApiClient } from './createApiClient';

export const authApi = createApiClient(env.authApiUrl);
