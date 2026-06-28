import { ticketStatusLabels, type TicketStatus } from '../types/ticket';

type TicketStatusBadgeProps = {
  status: TicketStatus;
};

export function TicketStatusBadge({ status }: TicketStatusBadgeProps) {
  return (
    <span className={`ticket-status-badge status-${status}`}>
      {ticketStatusLabels[status]}
    </span>
  );
}
