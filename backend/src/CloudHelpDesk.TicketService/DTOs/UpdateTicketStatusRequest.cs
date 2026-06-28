using System.ComponentModel.DataAnnotations;
using CloudHelpDesk.TicketService.Entities;

namespace CloudHelpDesk.TicketService.DTOs;

public sealed class UpdateTicketStatusRequest
{
    [Required]
    public TicketStatus Status { get; set; }
}
