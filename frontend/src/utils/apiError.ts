import axios from 'axios';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeMessage(value: string): string {
  return value.trim().toLowerCase();
}

function mapKnownBackendMessage(message: string): string | null {
  const normalized = normalizeMessage(message);

  if (normalized === 'user with this email already exists.') {
    return 'Uzytkownik z takim adresem e-mail juz istnieje.';
  }

  if (normalized === 'invalid email or password.') {
    return 'Niepoprawny e-mail lub haslo.';
  }

  if (normalized === 'invalid token.') {
    return 'Sesja jest nieprawidlowa. Zaloguj sie ponownie.';
  }

  if (normalized === 'user not found.') {
    return 'Nie znaleziono uzytkownika.';
  }

  if (normalized === 'ticket not found.') {
    return 'Nie znaleziono wskazanego zgloszenia.';
  }

  if (normalized === 'an unexpected error occurred.') {
    return 'Wystapil nieoczekiwany blad serwera. Sprobuj ponownie pozniej.';
  }

  return null;
}

function extractValidationMessage(errors: unknown): string | null {
  if (!isRecord(errors)) {
    return null;
  }

  const messages = Object.values(errors)
    .flatMap((entry) => (Array.isArray(entry) ? entry : []))
    .filter((entry): entry is string => typeof entry === 'string' && entry.length > 0);

  return messages.length > 0 ? messages[0] : null;
}

export function getApiErrorMessage(error: unknown, fallbackMessage: string): string {
  if (!axios.isAxiosError(error)) {
    return fallbackMessage;
  }

  if (!error.response) {
    return 'Brak polaczenia z serwerem. Sprawdz polaczenie lub konfiguracje API.';
  }

  const statusCode = error.response.status;

  const { data } = error.response ?? {};

  let mappedMessage: string | null = null;

  if (isRecord(data)) {
    if (typeof data.message === 'string' && data.message.length > 0) {
      mappedMessage = mapKnownBackendMessage(data.message);
    } else if (typeof data.title === 'string' && data.title.length > 0) {
      mappedMessage = mapKnownBackendMessage(data.title);
    }
  } else if (typeof data === 'string' && data.trim().length > 0) {
    mappedMessage = mapKnownBackendMessage(data);
  }

  if (statusCode === 401) {
    return 'Sesja wygasla. Zaloguj sie ponownie.';
  }

  if (mappedMessage) {
    return mappedMessage;
  }

  if (statusCode === 403) {
    return 'Nie masz uprawnien do wykonania tej operacji.';
  }

  if (statusCode === 404) {
    return 'Nie znaleziono zadanego zasobu.';
  }

  if (statusCode === 409) {
    return 'Konflikt danych. Sprawdz dane i sprobuj ponownie.';
  }

  if (statusCode >= 500) {
    return 'Wystapil blad serwera. Sprobuj ponownie pozniej.';
  }

  if (isRecord(data)) {
    const validationMessage = extractValidationMessage(data.errors);
    if (validationMessage) {
      return `Sprawdz dane formularza: ${validationMessage}`;
    }
  }

  if (statusCode === 400) {
    return 'Niepoprawne dane formularza.';
  }

  return fallbackMessage;
}
