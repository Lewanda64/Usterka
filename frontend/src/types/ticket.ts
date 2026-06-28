export type TicketStatus = 'New' | 'InProgress' | 'Done';

export type TicketPriority = 'Low' | 'Medium' | 'High';

export type TicketFilters = {
  status?: TicketStatus;
  category?: string;
  priority?: TicketPriority;
};

export type CreateTicketRequest = {
  title: string;
  description: string;
  category: string;
  priority: TicketPriority;
};

export type TicketListItemDto = {
  id: string;
  title: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdByUserId: string;
  assignedToUserId: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type TicketDetailsDto = {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdByUserId: string;
  assignedToUserId: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type UpdateTicketStatusRequest = {
  status: TicketStatus;
};

export type CreateTicketCommentRequest = {
  content: string;
};

export type TicketCommentDto = {
  id: string;
  ticketId: string;
  authorUserId: string;
  content: string;
  createdAt: string;
};

type ApiTicketStatus = TicketStatus | 0 | 1 | 2;
type ApiTicketPriority = TicketPriority | 0 | 1 | 2;

const ticketStatusByCode: Record<0 | 1 | 2, TicketStatus> = {
  0: 'New',
  1: 'InProgress',
  2: 'Done',
};

const ticketPriorityByCode: Record<0 | 1 | 2, TicketPriority> = {
  0: 'Low',
  1: 'Medium',
  2: 'High',
};

const ticketStatusToCode: Record<TicketStatus, 0 | 1 | 2> = {
  New: 0,
  InProgress: 1,
  Done: 2,
};

const ticketPriorityToCode: Record<TicketPriority, 0 | 1 | 2> = {
  Low: 0,
  Medium: 1,
  High: 2,
};

export const ticketStatusLabels: Record<TicketStatus, string> = {
  New: 'Nowe',
  InProgress: 'W trakcie',
  Done: 'Zakonczone',
};

export const ticketStatusValues: TicketStatus[] = ['New', 'InProgress', 'Done'];

export const ticketPriorityLabels: Record<TicketPriority, string> = {
  Low: 'Niski',
  Medium: 'Sredni',
  High: 'Wysoki',
};

export const ticketPriorityValues: TicketPriority[] = ['Low', 'Medium', 'High'];

export function normalizeTicketStatus(value: ApiTicketStatus): TicketStatus {
  if (typeof value === 'number') {
    return ticketStatusByCode[value] ?? 'New';
  }

  return value;
}

export function normalizeTicketPriority(value: ApiTicketPriority): TicketPriority {
  if (typeof value === 'number') {
    return ticketPriorityByCode[value] ?? 'Medium';
  }

  return value;
}

export function toApiTicketStatus(status: TicketStatus): 0 | 1 | 2 {
  return ticketStatusToCode[status];
}

export function toApiTicketPriority(priority: TicketPriority): 0 | 1 | 2 {
  return ticketPriorityToCode[priority];
}
