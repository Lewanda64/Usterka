using System.ComponentModel.DataAnnotations;

namespace CloudHelpDesk.TicketService.DTOs;

public sealed class CreateTicketCommentRequest
{
    [Required]
    [MaxLength(2000)]
    public string Content { get; set; } = string.Empty;
}
