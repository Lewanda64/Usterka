using System.ComponentModel.DataAnnotations;

namespace CloudHelpDesk.TicketService.Entities;

public sealed class TicketComment
{
    public Guid Id { get; set; }

    public Guid TicketId { get; set; }
    public Ticket Ticket { get; set; } = null!;

    public Guid AuthorUserId { get; set; }

    [Required]
    [MaxLength(2000)]
    public string Content { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}
