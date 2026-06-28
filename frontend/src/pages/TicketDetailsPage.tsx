import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  addTicketComment,
  getTicketById,
  getTicketComments,
  updateTicketStatus,
} from '../api/ticketService';
import { useAuth } from '../auth/AuthContext';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingState } from '../components/LoadingState';
import { TicketStatusBadge } from '../components/TicketStatusBadge';
import {
  ticketPriorityLabels,
  ticketStatusLabels,
  ticketStatusValues,
  type TicketCommentDto,
  type TicketDetailsDto,
  type TicketStatus,
} from '../types/ticket';
import { getApiErrorMessage } from '../utils/apiError';
import { formatDateTime } from '../utils/dateTime';

type TicketDetailsLocationState = {
  successMessage?: string;
};

export function TicketDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, role } = useAuth();

  const [ticket, setTicket] = useState<TicketDetailsDto | null>(null);
  const [comments, setComments] = useState<TicketCommentDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCommentsLoading, setIsCommentsLoading] = useState(true);
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);
  const [isStatusSubmitting, setIsStatusSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [commentsErrorMessage, setCommentsErrorMessage] = useState<string | null>(null);
  const [commentErrorMessage, setCommentErrorMessage] = useState<string | null>(null);
  const [commentSuccessMessage, setCommentSuccessMessage] = useState<string | null>(null);
  const [statusErrorMessage, setStatusErrorMessage] = useState<string | null>(null);
  const [statusSuccessMessage, setStatusSuccessMessage] = useState<string | null>(null);
  const [statusDraft, setStatusDraft] = useState<TicketStatus>('New');
  const [newCommentContent, setNewCommentContent] = useState('');

  const successMessage = useMemo(() => {
    const state = location.state as TicketDetailsLocationState | null;
    return state?.successMessage ?? null;
  }, [location.state]);

  const isAdmin = role === 'Admin';
  const canAddComment = Boolean(
    ticket && (isAdmin || currentUser?.id.toLowerCase() === ticket.createdByUserId.toLowerCase()),
  );

  useEffect(() => {
    const ticketId = id;

    if (!ticketId) {
      setErrorMessage('Nieprawidlowy identyfikator zgloszenia.');
      setIsLoading(false);
      return;
    }

    const resolvedTicketId: string = ticketId;
    let isActive = true;

    async function loadDetailsAndComments(): Promise<void> {
      setErrorMessage(null);
      setCommentsErrorMessage(null);
      setComments([]);
      setIsLoading(true);
      setIsCommentsLoading(true);

      try {
        const ticketData = await getTicketById(resolvedTicketId);

        if (isActive) {
          setTicket(ticketData);
          setStatusDraft(ticketData.status);
        }
      } catch (error: unknown) {
        if (isActive) {
          setErrorMessage(getApiErrorMessage(error, 'Nie udalo sie pobrac szczegolow zgloszenia.'));
          setIsCommentsLoading(false);
        }

        return;
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }

      try {
        const commentsData = await getTicketComments(resolvedTicketId);

        if (isActive) {
          setComments(commentsData);
        }
      } catch (error: unknown) {
        if (isActive) {
          setCommentsErrorMessage(
            getApiErrorMessage(error, 'Nie udalo sie pobrac komentarzy do zgloszenia.'),
          );
        }
      } finally {
        if (isActive) {
          setIsCommentsLoading(false);
        }
      }
    }

    void loadDetailsAndComments();

    return () => {
      isActive = false;
    };
  }, [id]);

  const dismissSuccessMessage = () => {
    navigate(location.pathname, { replace: true });
  };

  const handleRefreshComments = async () => {
    if (!ticket) {
      return;
    }

    setCommentsErrorMessage(null);
    setIsCommentsLoading(true);

    try {
      const data = await getTicketComments(ticket.id);
      setComments(data);
    } catch (error: unknown) {
      setCommentsErrorMessage(
        getApiErrorMessage(error, 'Nie udalo sie pobrac komentarzy do zgloszenia.'),
      );
    } finally {
      setIsCommentsLoading(false);
    }
  };

  const handleCommentSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!ticket) {
      return;
    }

    setCommentErrorMessage(null);
    setCommentSuccessMessage(null);

    const content = newCommentContent.trim();
    if (!content) {
      setCommentErrorMessage('Komentarz nie moze byc pusty.');
      return;
    }

    setIsCommentSubmitting(true);

    try {
      const createdComment = await addTicketComment(ticket.id, { content });
      setComments((previous) => [...previous, createdComment]);
      setNewCommentContent('');
      setCommentSuccessMessage('Komentarz zostal dodany.');
    } catch (error: unknown) {
      setCommentErrorMessage(
        getApiErrorMessage(error, 'Nie udalo sie dodac komentarza. Sprobuj ponownie.'),
      );
    } finally {
      setIsCommentSubmitting(false);
    }
  };

  const handleStatusUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!ticket || !isAdmin) {
      return;
    }

    setStatusErrorMessage(null);
    setStatusSuccessMessage(null);
    setIsStatusSubmitting(true);

    try {
      await updateTicketStatus(ticket.id, { status: statusDraft });
      const refreshedTicket = await getTicketById(ticket.id);
      setTicket(refreshedTicket);
      setStatusDraft(refreshedTicket.status);
      setStatusSuccessMessage('Status zgloszenia zostal zaktualizowany.');
    } catch (error: unknown) {
      setStatusErrorMessage(
        getApiErrorMessage(error, 'Nie udalo sie zaktualizowac statusu zgloszenia.'),
      );
    } finally {
      setIsStatusSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <section className="page">
        <LoadingState message="Pobieranie szczegolow zgloszenia..." />
      </section>
    );
  }

  if (errorMessage || !ticket) {
    return (
      <section className="page">
        <h1>Szczegoly zgloszenia</h1>
        <ErrorMessage
          message={errorMessage ?? 'Nie znaleziono szczegolow dla wskazanego zgloszenia.'}
        />
        <div className="page-actions">
          <Link className="secondary-link" to="/tickets">
            Wroc do listy
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page">
      <h1>Szczegoly zgloszenia</h1>

      {successMessage ? (
        <div className="state-box state-success" role="status">
          <span>{successMessage}</span>
          <button
            type="button"
            className="secondary-button"
            onClick={dismissSuccessMessage}
          >
            Zamknij
          </button>
        </div>
      ) : null}

      <dl className="details-grid">
        <div>
          <dt>Identyfikator</dt>
          <dd>{ticket.id}</dd>
        </div>
        <div>
          <dt>Tytul</dt>
          <dd>{ticket.title}</dd>
        </div>
        <div>
          <dt>Kategoria</dt>
          <dd>{ticket.category}</dd>
        </div>
        <div>
          <dt>Priorytet</dt>
          <dd>{ticketPriorityLabels[ticket.priority]}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            <TicketStatusBadge status={ticket.status} />
          </dd>
        </div>
        <div>
          <dt>Data utworzenia</dt>
          <dd>{formatDateTime(ticket.createdAt)}</dd>
        </div>
        <div>
          <dt>Data aktualizacji</dt>
          <dd>{formatDateTime(ticket.updatedAt)}</dd>
        </div>
      </dl>

      <article className="ticket-description">
        <h2>Opis</h2>
        <p>{ticket.description}</p>
      </article>

      {isAdmin ? (
        <section className="admin-panel">
          <h2>Zmiana statusu (Admin)</h2>
          <form className="inline-form" onSubmit={handleStatusUpdate}>
            <label className="form-field" htmlFor="status-select">
              Status
              <select
                id="status-select"
                value={statusDraft}
                onChange={(event) => setStatusDraft(event.target.value as TicketStatus)}
              >
                {ticketStatusValues.map((status) => (
                  <option key={status} value={status}>
                    {ticketStatusLabels[status]}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              className="secondary-button"
              disabled={isStatusSubmitting || statusDraft === ticket.status}
            >
              {isStatusSubmitting ? 'Zapisywanie...' : 'Zmien status'}
            </button>
          </form>

          {statusSuccessMessage ? <p className="success-note">{statusSuccessMessage}</p> : null}
          {statusErrorMessage ? <ErrorMessage message={statusErrorMessage} /> : null}
        </section>
      ) : null}

      <section className="comments-section">
        <header className="comments-header">
          <h2>Komentarze</h2>
          <button
            type="button"
            className="secondary-button"
            onClick={() => void handleRefreshComments()}
            disabled={isCommentsLoading}
          >
            Odswiez
          </button>
        </header>

        {isCommentsLoading ? <LoadingState message="Pobieranie komentarzy..." /> : null}

        {commentsErrorMessage ? <ErrorMessage message={commentsErrorMessage} /> : null}

        {!isCommentsLoading && !commentsErrorMessage && comments.length === 0 ? (
          <p className="page-note">Brak komentarzy dla tego zgloszenia.</p>
        ) : null}

        {!isCommentsLoading && !commentsErrorMessage && comments.length > 0 ? (
          <ul className="comments-list">
            {comments.map((comment) => (
              <li key={comment.id} className="comment-item">
                <div className="comment-meta">
                  <span>Autor: {comment.authorUserId}</span>
                  <span>{formatDateTime(comment.createdAt)}</span>
                </div>
                <p>{comment.content}</p>
              </li>
            ))}
          </ul>
        ) : null}

        {canAddComment ? (
          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <label className="form-field" htmlFor="new-comment-content">
              Dodaj komentarz
              <textarea
                id="new-comment-content"
                rows={4}
                maxLength={2000}
                value={newCommentContent}
                onChange={(event) => setNewCommentContent(event.target.value)}
              />
            </label>

            <button type="submit" className="secondary-button" disabled={isCommentSubmitting}>
              {isCommentSubmitting ? 'Dodawanie...' : 'Dodaj komentarz'}
            </button>

            {commentSuccessMessage ? <p className="success-note">{commentSuccessMessage}</p> : null}
            {commentErrorMessage ? <ErrorMessage message={commentErrorMessage} /> : null}
          </form>
        ) : (
          <p className="page-note">
            Komentarze moze dodawac administrator albo wlasciciel zgloszenia.
          </p>
        )}
      </section>

      <p className="page-note">
        Zmiana statusu jest widoczna tylko dla administratora.
      </p>
    </section>
  );
}
