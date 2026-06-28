import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTicket } from '../api/ticketService';
import { ErrorMessage } from '../components/ErrorMessage';
import type { TicketPriority } from '../types/ticket';
import { getApiErrorMessage } from '../utils/apiError';

export function NewTicketPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const normalizedTitle = title.trim();
    const normalizedDescription = description.trim();
    const normalizedCategory = category.trim();

    if (!normalizedTitle || !normalizedDescription || !normalizedCategory) {
      setErrorMessage('Uzupelnij tytul, opis i kategorie.');
      return;
    }

    setIsSubmitting(true);

    try {
      const createdTicket = await createTicket({
        title: normalizedTitle,
        description: normalizedDescription,
        category: normalizedCategory,
        priority,
      });

      navigate(`/tickets/${createdTicket.id}`, {
        replace: true,
        state: { successMessage: 'Zgloszenie zostalo utworzone poprawnie.' },
      });
    } catch (error: unknown) {
      setErrorMessage(
        getApiErrorMessage(error, 'Nie udalo sie utworzyc zgloszenia. Sprobuj ponownie.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page">
      <h1>Nowe zgloszenie</h1>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label className="form-field" htmlFor="ticket-title">
          Tytul
          <input
            id="ticket-title"
            type="text"
            maxLength={200}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>

        <label className="form-field" htmlFor="ticket-description">
          Opis
          <textarea
            id="ticket-description"
            rows={6}
            maxLength={4000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <label className="form-field" htmlFor="ticket-category">
          Kategoria
          <input
            id="ticket-category"
            type="text"
            maxLength={100}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          />
        </label>

        <label className="form-field" htmlFor="ticket-priority">
          Priorytet
          <select
            id="ticket-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as TicketPriority)}
          >
            <option value="Low">Niski</option>
            <option value="Medium">Sredni</option>
            <option value="High">Wysoki</option>
          </select>
        </label>

        {errorMessage ? <ErrorMessage message={errorMessage} /> : null}

        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? 'Zapisywanie...' : 'Utworz zgloszenie'}
        </button>
      </form>
    </section>
  );
}
