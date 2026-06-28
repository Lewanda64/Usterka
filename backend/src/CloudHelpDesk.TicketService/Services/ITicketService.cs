using CloudHelpDesk.TicketService.DTOs;
using CloudHelpDesk.TicketService.Entities;

namespace CloudHelpDesk.TicketService.Services;

public interface ITicketService
{
    Task<TicketDetailsDto> CreateTicketAsync(CreateTicketRequest request, Guid userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<TicketListItemDto>> GetTicketsAsync(Guid userId, bool isAdmin, TicketStatus? status, string? category, TicketPriority? priority, CancellationToken cancellationToken = default);
    Task<TicketDetailsDto?> GetTicketByIdAsync(Guid ticketId, Guid userId, bool isAdmin, CancellationToken cancellationToken = default);
    Task<bool> TicketExistsAsync(Guid ticketId, CancellationToken cancellationToken = default);
    Task<bool> UpdateTicketStatusAsync(Guid ticketId, TicketStatus status, Guid userId, bool isAdmin, CancellationToken cancellationToken = default);
    Task<TicketCommentDto?> AddCommentAsync(Guid ticketId, CreateTicketCommentRequest request, Guid userId, bool isAdmin, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<TicketCommentDto>?> GetCommentsAsync(Guid ticketId, Guid userId, bool isAdmin, CancellationToken cancellationToken = default);
}
