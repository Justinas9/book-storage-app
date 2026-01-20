import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Book, CreateBookDto, UpdateBookDto } from '../models/book';

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private apiUrl = `${environment.apiUrl}/books`;

  private booksSubject = new BehaviorSubject<Book[]>([]);
  public books$ = this.booksSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  getAllBooks(): Observable<Book[]> {
    this.loadingSubject.next(true);
    return this.http.get<Book[]>(this.apiUrl).pipe(
      tap(books => {
        this.booksSubject.next(books);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        return this.handleError(error);
      })
    );
  }

  getBook(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  createBook(book: CreateBookDto): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, book).pipe(
      tap(newBook => {
        const currentBooks = this.booksSubject.value;
        this.booksSubject.next([...currentBooks, newBook].sort((a, b) =>
          a.title.localeCompare(b.title)
        ));
      }),
      catchError(this.handleError)
    );
  }

  updateBook(id: number, book: UpdateBookDto): Observable<Book> {
    return this.http.put<Book>(`${this.apiUrl}/${id}`, book).pipe(
      tap(updatedBook => {
        const currentBooks = this.booksSubject.value;
        const index = currentBooks.findIndex(b => b.id === id);
        if (index !== -1) {
          currentBooks[index] = updatedBook;
          this.booksSubject.next([...currentBooks].sort((a, b) =>
            a.title.localeCompare(b.title)
          ));
        }
      }),
      catchError(this.handleError)
    );
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const currentBooks = this.booksSubject.value.filter(b => b.id !== id);
        this.booksSubject.next(currentBooks);
      }),
      catchError(this.handleError)
    );
  }

  searchBooks(searchTerm?: string): Observable<Book[]> {
    this.loadingSubject.next(true);

    let params = new HttpParams();
    if (searchTerm && searchTerm.trim()) {
      params = params.set('search', searchTerm.trim());
    }

    return this.http.get<Book[]>(`${this.apiUrl}/search`, { params }).pipe(
      tap(books => {
        this.booksSubject.next(books);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        return this.handleError(error);
      })
    );
  }

  checkISBN(isbn: string): Observable<{ isbn: string; exists: boolean }> {
    return this.http.get<{ isbn: string; exists: boolean }>(`${this.apiUrl}/check-isbn/${isbn}`).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Įvyko nežinoma klaida';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Klaida: ${error.error.message}`;
    } else {
      if (error.status === 0) {
        errorMessage = 'Nepavyko prisijungti prie serverio. Patikrinkite interneto ryšį.';
      } else if (error.status === 400) {
        errorMessage = error.error?.message || 'Neteisingi duomenys';
      } else if (error.status === 401) {
        errorMessage = 'Neturite prieigos teisių. Prašome prisijungti.';
      } else if (error.status === 404) {
        errorMessage = 'Knyga nerasta';
      } else if (error.status === 500) {
        errorMessage = 'Serverio klaida. Bandykite vėliau.';
      } else {
        errorMessage = error.error?.message || `Klaida: ${error.status}`;
      }
    }

    console.error('BookService Error:', error);
    return throwError(() => new Error(errorMessage));
  }
}
