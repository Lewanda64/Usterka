import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { getTickets } from '../api/ticketService';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingState } from '../components/LoadingState';
import { TicketStatusBadge } from '../components/TicketStatusBadge';
import {
  ticketPriorityLabels,
  ticketPriorityValues,
  ticketStatusLabels,
  ticketStatusValues,
  type TicketFilters,
  type TicketListItemDto,
  type TicketPriority,
  type TicketStatus,
} from '../types/ticket';
import { formatDateTime } from '../utils/dateTime';
import { getApiErrorMessage } from '../utils/apiError';

type TicketFiltersForm = {
  status: '' | TicketStatus;
  category: string;
  priority: '' | TicketPriority;
};

export function TicketsPage() {
  const [filtersForm, setFiltersForm] = useState<TicketFiltersForm>({
    status: '',
    category: '',
    priority: '',
  });
  const [activeFilters, setActiveFilters] = useState<TicketFilters>({});
  const [tickets, setTickets] = useState<TicketListItemDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasActiveFilters = useMemo(
    () => Boolean(activeFilters.status || activeFilters.priority || activeFilters.category),
    [activeFilters],
  );

  const loadTickets = useCallback(async (filters: TicketFilters) => {
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const data = await getTickets(filters);
      setTickets(data);
    } catch (error: unknown) {
      setErrorMessage(
        getApiErrorMessage(error, 'Nie udalo sie pobrac listy zgloszen. Sprobuj ponownie.'),
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets(activeFilters);
  }, [activeFilters, loadTickets]);

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setActiveFilters({
      status: filtersForm.status || undefined,
      priority: filtersForm.priority || undefined,
      category: filtersForm.category.trim() || undefined,
    });
  };

  const clearFilters = () => {
    setFiltersForm({ status: '', category: '', priority: '' });
    setActiveFilters({});
  };

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Lista zgloszen</h1>
          <p className="page-note">Twoje aktualne zgloszenia z systemu Cloud HelpDesk.</p>
        </div>
        <Link className="primary-link" to="/tickets/new">
          Dodaj zgloszenie
        </Link>
      </header>

      <form className="filters-form" onSubmit={applyFilters}>
        <div className="filters-row">
          <label className="form-field" htmlFor="filter-status">
            Status
            <select
              id="filter-status"
              value={filtersForm.status}
              onChange={(event) =>
                setFiltersForm((previous) => ({
                  ...previous,
                  status: event.target.value as TicketFiltersForm['status'],
                }))
              }
            >
              <option value="">Wszystkie</option>
              {ticketStatusValues.map((status) => (
                <option key={status} value={status}>
                  {ticketStatusLabels[status]}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field" htmlFor="filter-category">
            Kategoria
            <input
              id="filter-category"
              type="text"
              value={filtersForm.category}
              onChange={(event) =>
                setFiltersForm((previous) => ({ ...previous, category: event.target.value }))
              }
              placeholder="np. Hardware"
            />
          </label>

          <label className="form-field" htmlFor="filter-priority">
            Priorytet
            <select
              id="filter-priority"
              value={filtersForm.priority}
              onChange={(event) =>
                setFiltersForm((previous) => ({
                  ...previous,
                  priority: event.target.value as TicketFiltersForm['priority'],
                }))
              }
            >
              <option value="">Wszystkie</option>
              {ticketPriorityValues.map((priority) => (
                <option key={priority} value={priority}>
                  {ticketPriorityLabels[priority]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="page-actions">
          <button type="submit" className="secondary-button" disabled={isLoading}>
            Filtruj
          </button>
          <button type="button" className="secondary-button" onClick={clearFilters}>
            Wyczysc
          </button>
          {hasActiveFilters ? <span className="page-note">Filtry aktywne</span> : null}
        </div>
      </form>

      {isLoading ? <LoadingState message="Pobieranie listy zgloszen..." /> : null}

      {errorMessage ? (
        <>
          <ErrorMessage message={errorMessage} />
          <div className="page-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => void loadTickets(activeFilters)}
            >
              Sprobuj ponownie
            </button>
          </div>
        </>
      ) : null}

      {!isLoading && !errorMessage && tickets.length === 0 ? (
        <EmptyState
          title="Brak zgloszen do wyswietlenia"
          message="Po dodaniu pierwszego zgloszenia lista pojawi sie w tym miejscu."
        />
      ) : null}

      {!isLoading && !errorMessage && tickets.length > 0 ? (
        <div className="tickets-table-wrapper">
          <table className="tickets-table">
            <thead>
              <tr>
                <th>Tytul</th>
                <th>Kategoria</th>
                <th>Priorytet</th>
                <th>Status</th>
                <th>Data utworzenia</th>
                <th>Akcje</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>{ticket.title}</td>
                  <td>{ticket.category}</td>
                  <td>{ticketPriorityLabels[ticket.priority]}</td>
                  <td>
                    <TicketStatusBadge status={ticket.status} />
                  </td>
                  <td>{formatDateTime(ticket.createdAt)}</td>
                  <td>
                    <Link className="secondary-link" to={`/tickets/${ticket.id}`}>
                      Szczegoly
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
