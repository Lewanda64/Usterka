namespace CloudHelpDesk.TicketService.DTOs;

public sealed class TicketCommentDto
{
    public Guid Id { get; init; }
    public Guid TicketId { get; init; }
    public Guid AuthorUserId { get; init; }
    public string Content { get; init; } = string.Empty;
    public DateTime CreatedAt { get; init; }
}
