using System.ComponentModel.DataAnnotations;
using CloudHelpDesk.TicketService.Entities;

namespace CloudHelpDesk.TicketService.DTOs;

public sealed class CreateTicketRequest
{
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(4000)]
    public string Description { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Category { get; set; } = string.Empty;

    [Required]
    public TicketPriority Priority { get; set; }
}
