using CloudHelpDesk.TicketService.Entities;

namespace CloudHelpDesk.TicketService.DTOs;

public sealed class TicketDetailsDto
{
    public Guid Id { get; init; }
    public string Title { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public string Category { get; init; } = string.Empty;
    public TicketPriority Priority { get; init; }
    public TicketStatus Status { get; init; }
    public Guid CreatedByUserId { get; init; }
    public Guid? AssignedToUserId { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime? UpdatedAt { get; init; }
}
