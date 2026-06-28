using CloudHelpDesk.TicketService.Data;
using CloudHelpDesk.TicketService.DTOs;
using CloudHelpDesk.TicketService.Entities;
using Microsoft.EntityFrameworkCore;

namespace CloudHelpDesk.TicketService.Services;

public sealed class TicketService : ITicketService
{
    private readonly TicketDbContext _dbContext;

    public TicketService(TicketDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<TicketDetailsDto> CreateTicketAsync(CreateTicketRequest request, Guid userId, CancellationToken cancellationToken = default)
    {
        var ticket = new Ticket
        {
            Id = Guid.NewGuid(),
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Category = request.Category.Trim(),
            Priority = request.Priority,
            Status = TicketStatus.New,
            CreatedByUserId = userId,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.Tickets.Add(ticket);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return MapToDetailsDto(ticket);
    }

    public Task<bool> TicketExistsAsync(Guid ticketId, CancellationToken cancellationToken = default)
    {
        return _dbContext.Tickets.AsNoTracking().AnyAsync(x => x.Id == ticketId, cancellationToken);
    }

    public async Task<IReadOnlyList<TicketListItemDto>> GetTicketsAsync(
        Guid userId,
        bool isAdmin,
        TicketStatus? status,
        string? category,
        TicketPriority? priority,
        CancellationToken cancellationToken = default)
    {
        IQueryable<Ticket> query = _dbContext.Tickets.AsNoTracking();

        if (!isAdmin)
        {
            query = query.Where(x => x.CreatedByUserId == userId);
        }

        if (status.HasValue)
        {
            query = query.Where(x => x.Status == status.Value);
        }

        if (!string.IsNullOrWhiteSpace(category))
        {
            var categoryFilter = category.Trim();
            query = query.Where(x => x.Category == categoryFilter);
        }

        if (priority.HasValue)
        {
            query = query.Where(x => x.Priority == priority.Value);
        }

        var tickets = await query
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new TicketListItemDto
            {
                Id = x.Id,
                Title = x.Title,
                Category = x.Category,
                Priority = x.Priority,
                Status = x.Status,
                CreatedByUserId = x.CreatedByUserId,
                AssignedToUserId = x.AssignedToUserId,
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt
            })
            .ToListAsync(cancellationToken);

        return tickets;
    }

    public async Task<TicketDetailsDto?> GetTicketByIdAsync(Guid ticketId, Guid userId, bool isAdmin, CancellationToken cancellationToken = default)
    {
        var ticket = await _dbContext.Tickets.AsNoTracking().FirstOrDefaultAsync(x => x.Id == ticketId, cancellationToken);
        if (ticket is null)
        {
            return null;
        }

        if (!isAdmin && ticket.CreatedByUserId != userId)
        {
            return null;
        }

        return MapToDetailsDto(ticket);
    }

    public async Task<bool> UpdateTicketStatusAsync(Guid ticketId, TicketStatus status, Guid userId, bool isAdmin, CancellationToken cancellationToken = default)
    {
        if (!isAdmin)
        {
            return false;
        }

        var ticket = await _dbContext.Tickets.FirstOrDefaultAsync(x => x.Id == ticketId, cancellationToken);
        if (ticket is null)
        {
            return false;
        }

        ticket.Status = status;
        ticket.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<TicketCommentDto?> AddCommentAsync(
        Guid ticketId,
        CreateTicketCommentRequest request,
        Guid userId,
        bool isAdmin,
        CancellationToken cancellationToken = default)
    {
        var ticket = await _dbContext.Tickets.FirstOrDefaultAsync(x => x.Id == ticketId, cancellationToken);
        if (ticket is null)
        {
            return null;
        }

        if (!isAdmin && ticket.CreatedByUserId != userId)
        {
            return null;
        }

        var comment = new TicketComment
        {
            Id = Guid.NewGuid(),
            TicketId = ticket.Id,
            AuthorUserId = userId,
            Content = request.Content.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.TicketComments.Add(comment);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return MapToCommentDto(comment);
    }

    public async Task<IReadOnlyList<TicketCommentDto>?> GetCommentsAsync(Guid ticketId, Guid userId, bool isAdmin, CancellationToken cancellationToken = default)
    {
        var ticket = await _dbContext.Tickets.AsNoTracking().FirstOrDefaultAsync(x => x.Id == ticketId, cancellationToken);
        if (ticket is null)
        {
            return null;
        }

        if (!isAdmin && ticket.CreatedByUserId != userId)
        {
            return null;
        }

        var comments = await _dbContext.TicketComments
            .AsNoTracking()
            .Where(x => x.TicketId == ticketId)
            .OrderBy(x => x.CreatedAt)
            .Select(x => new TicketCommentDto
            {
                Id = x.Id,
                TicketId = x.TicketId,
                AuthorUserId = x.AuthorUserId,
                Content = x.Content,
                CreatedAt = x.CreatedAt
            })
            .ToListAsync(cancellationToken);

        return comments;
    }

    private static TicketDetailsDto MapToDetailsDto(Ticket ticket)
    {
        return new TicketDetailsDto
        {
            Id = ticket.Id,
            Title = ticket.Title,
            Description = ticket.Description,
            Category = ticket.Category,
            Priority = ticket.Priority,
            Status = ticket.Status,
            CreatedByUserId = ticket.CreatedByUserId,
            AssignedToUserId = ticket.AssignedToUserId,
            CreatedAt = ticket.CreatedAt,
            UpdatedAt = ticket.UpdatedAt
        };
    }

    private static TicketCommentDto MapToCommentDto(TicketComment comment)
    {
        return new TicketCommentDto
        {
            Id = comment.Id,
            TicketId = comment.TicketId,
            AuthorUserId = comment.AuthorUserId,
            Content = comment.Content,
            CreatedAt = comment.CreatedAt
        };
    }
}
