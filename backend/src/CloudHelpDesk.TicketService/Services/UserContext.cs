namespace CloudHelpDesk.TicketService.Services;

public readonly record struct UserContext(Guid UserId, bool IsAdmin);
