import { env } from '../config/env';
import { createApiClient } from './createApiClient';

export const ticketApi = createApiClient(env.ticketApiUrl);
