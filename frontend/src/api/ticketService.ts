import { ticketApi } from './ticketApi';
import {
  toApiTicketStatus,
  normalizeTicketPriority,
  normalizeTicketStatus,
  toApiTicketPriority,
  type CreateTicketCommentRequest,
  type CreateTicketRequest,
  type TicketCommentDto,
  type TicketDetailsDto,
  type TicketFilters,
  type TicketListItemDto,
  type UpdateTicketStatusRequest,
} from '../types/ticket';

type ApiTicketListItemDto = Omit<TicketListItemDto, 'priority' | 'status'> & {
  priority: TicketListItemDto['priority'] | 0 | 1 | 2;
  status: TicketListItemDto['status'] | 0 | 1 | 2;
};

type ApiTicketDetailsDto = Omit<TicketDetailsDto, 'priority' | 'status'> & {
  priority: TicketDetailsDto['priority'] | 0 | 1 | 2;
  status: TicketDetailsDto['status'] | 0 | 1 | 2;
};

type ApiCreateTicketRequest = Omit<CreateTicketRequest, 'priority'> & {
  priority: 0 | 1 | 2;
};

type ApiUpdateTicketStatusRequest = Omit<UpdateTicketStatusRequest, 'status'> & {
  status: 0 | 1 | 2;
};

function buildTicketQueryParams(filters?: TicketFilters): Record<string, string> {
  if (!filters) {
    return {};
  }

  const params: Record<string, string> = {};

  if (filters.status) {
    params.status = filters.status;
  }

  const category = filters.category?.trim();
  if (category) {
    params.category = category;
  }

  if (filters.priority) {
    params.priority = filters.priority;
  }

  return params;
}

function mapTicketListItem(dto: ApiTicketListItemDto): TicketListItemDto {
  return {
    ...dto,
    priority: normalizeTicketPriority(dto.priority),
    status: normalizeTicketStatus(dto.status),
  };
}

function mapTicketDetails(dto: ApiTicketDetailsDto): TicketDetailsDto {
  return {
    ...dto,
    priority: normalizeTicketPriority(dto.priority),
    status: normalizeTicketStatus(dto.status),
  };
}

export async function getTickets(filters?: TicketFilters): Promise<TicketListItemDto[]> {
  const response = await ticketApi.get<ApiTicketListItemDto[]>('/api/tickets', {
    params: buildTicketQueryParams(filters),
  });
  return response.data.map(mapTicketListItem);
}

export async function createTicket(request: CreateTicketRequest): Promise<TicketDetailsDto> {
  const payload: ApiCreateTicketRequest = {
    ...request,
    priority: toApiTicketPriority(request.priority),
  };

  const response = await ticketApi.post<ApiTicketDetailsDto>('/api/tickets', payload);
  return mapTicketDetails(response.data);
}

export async function getTicketById(ticketId: string): Promise<TicketDetailsDto> {
  const response = await ticketApi.get<ApiTicketDetailsDto>(`/api/tickets/${ticketId}`);
  return mapTicketDetails(response.data);
}

export async function updateTicketStatus(
  ticketId: string,
  request: UpdateTicketStatusRequest,
): Promise<void> {
  const payload: ApiUpdateTicketStatusRequest = {
    status: toApiTicketStatus(request.status),
  };

  await ticketApi.put(`/api/tickets/${ticketId}/status`, payload);
}

export async function getTicketComments(ticketId: string): Promise<TicketCommentDto[]> {
  const response = await ticketApi.get<TicketCommentDto[]>(`/api/tickets/${ticketId}/comments`);
  return response.data;
}

export async function addTicketComment(
  ticketId: string,
  request: CreateTicketCommentRequest,
): Promise<TicketCommentDto> {
  const response = await ticketApi.post<TicketCommentDto>(
    `/api/tickets/${ticketId}/comments`,
    request,
  );

  return response.data;
}
