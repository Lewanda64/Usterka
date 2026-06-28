using System.Security.Claims;
using CloudHelpDesk.Shared.Constants;
using CloudHelpDesk.TicketService.DTOs;
using CloudHelpDesk.TicketService.Entities;
using CloudHelpDesk.TicketService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CloudHelpDesk.TicketService.Controllers;

[ApiController]
[Authorize]
[Route("api/tickets")]
public sealed class TicketsController : ControllerBase
{
    private readonly ITicketService _ticketService;

    public TicketsController(ITicketService ticketService)
    {
        _ticketService = ticketService;
    }

    [HttpPost]
    [ProducesResponseType(typeof(TicketDetailsDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> CreateTicket([FromBody] CreateTicketRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        if (!TryGetUserContext(out var userContext))
        {
            return Unauthorized(new { message = "Invalid token." });
        }

        var ticket = await _ticketService.CreateTicketAsync(request, userContext.UserId, cancellationToken);
        return CreatedAtAction(nameof(GetTicketById), new { id = ticket.Id }, ticket);
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<TicketListItemDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetTickets(
        [FromQuery] TicketStatus? status,
        [FromQuery] string? category,
        [FromQuery] TicketPriority? priority,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserContext(out var userContext))
        {
            return Unauthorized(new { message = "Invalid token." });
        }

        var tickets = await _ticketService.GetTicketsAsync(
            userContext.UserId,
            userContext.IsAdmin,
            status,
            category,
            priority,
            cancellationToken);

        return Ok(tickets);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(TicketDetailsDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetTicketById(Guid id, CancellationToken cancellationToken)
    {
        if (!TryGetUserContext(out var userContext))
        {
            return Unauthorized(new { message = "Invalid token." });
        }

        var ticket = await _ticketService.GetTicketByIdAsync(id, userContext.UserId, userContext.IsAdmin, cancellationToken);
        if (ticket is not null)
        {
            return Ok(ticket);
        }

        var exists = await _ticketService.TicketExistsAsync(id, cancellationToken);
        return exists ? Forbid() : NotFound(new { message = "Ticket not found." });
    }

    [HttpPut("{id:guid}/status")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateTicketStatusRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        if (!TryGetUserContext(out var userContext))
        {
            return Unauthorized(new { message = "Invalid token." });
        }

        if (!userContext.IsAdmin)
        {
            return Forbid();
        }

        var updated = await _ticketService.UpdateTicketStatusAsync(id, request.Status, userContext.UserId, true, cancellationToken);
        if (!updated)
        {
            return NotFound(new { message = "Ticket not found." });
        }

        return Ok();
    }

    [HttpPost("{id:guid}/comments")]
    [ProducesResponseType(typeof(TicketCommentDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> AddComment(Guid id, [FromBody] CreateTicketCommentRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        if (!TryGetUserContext(out var userContext))
        {
            return Unauthorized(new { message = "Invalid token." });
        }

        var comment = await _ticketService.AddCommentAsync(id, request, userContext.UserId, userContext.IsAdmin, cancellationToken);
        if (comment is not null)
        {
            return CreatedAtAction(nameof(GetComments), new { id }, comment);
        }

        var exists = await _ticketService.TicketExistsAsync(id, cancellationToken);
        return exists ? Forbid() : NotFound(new { message = "Ticket not found." });
    }

    [HttpGet("{id:guid}/comments")]
    [ProducesResponseType(typeof(IReadOnlyList<TicketCommentDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetComments(Guid id, CancellationToken cancellationToken)
    {
        if (!TryGetUserContext(out var userContext))
        {
            return Unauthorized(new { message = "Invalid token." });
        }

        var comments = await _ticketService.GetCommentsAsync(id, userContext.UserId, userContext.IsAdmin, cancellationToken);
        if (comments is not null)
        {
            return Ok(comments);
        }

        var exists = await _ticketService.TicketExistsAsync(id, cancellationToken);
        return exists ? Forbid() : NotFound(new { message = "Ticket not found." });
    }

    private bool TryGetUserContext(out UserContext userContext)
    {
        userContext = default;

        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdClaim, out var userId))
        {
            return false;
        }

        var role = User.FindFirstValue(ClaimTypes.Role);
        var isAdmin = string.Equals(role, RoleConstants.Admin, StringComparison.OrdinalIgnoreCase);

        userContext = new UserContext(userId, isAdmin);
        return true;
    }
}
