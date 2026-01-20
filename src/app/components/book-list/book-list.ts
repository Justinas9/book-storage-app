import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { BookService } from '../../services/book.service';
import { ErrorHandlerService } from '../../services/error-handler.service';
import { Book } from '../../models/book';
import { BookFormComponent } from '../book-form/book-form';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, FormsModule, BookFormComponent],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css']
})
export class BookListComponent implements OnInit, OnDestroy {
  books: Book[] = [];
  filteredBooks: Book[] = [];
  isLoading = false;
  searchTerm = '';

  showBookForm = false;
  editingBook: Book | null = null;

  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  private destroy$ = new Subject<void>();

  constructor(
    private bookService: BookService,
    private errorHandler: ErrorHandlerService
  ) {}

  ngOnInit(): void {
    this.bookService.books$
      .pipe(takeUntil(this.destroy$))
      .subscribe(books => {
        this.books = books;
        this.applyFilter();
      });

    this.bookService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.isLoading = loading;
      });

    this.loadBooks();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadBooks(): void {
    this.bookService.getAllBooks().subscribe({
      error: (error) => {
        this.errorHandler.showError(error.message || 'Nepavyko užkrauti knygų');
      }
    });
  }

  onSearch(): void {
    if (this.searchTerm.trim()) {
      this.bookService.searchBooks(this.searchTerm).subscribe({
        error: (error) => {
          this.errorHandler.showError(error.message || 'Paieška nepavyko');
        }
      });
    } else {
      this.loadBooks();
    }
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.loadBooks();
  }

  applyFilter(): void {
    this.filteredBooks = this.books;
    this.totalPages = Math.ceil(this.filteredBooks.length / this.itemsPerPage);
    this.currentPage = 1;
  }

  get paginatedBooks(): Book[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredBooks.slice(start, end);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  openAddBookForm(): void {
    this.editingBook = null;
    this.showBookForm = true;
  }

  openEditBookForm(book: Book): void {
    this.editingBook = book;
    this.showBookForm = true;
  }

  closeBookForm(): void {
    this.showBookForm = false;
    this.editingBook = null;
  }

  onBookSaved(): void {
    this.closeBookForm();
    this.loadBooks();
  }

  deleteBook(book: Book): void {
    if (!confirm(`Ar tikrai norite ištrinti knygą "${book.title}"?`)) {
      return;
    }

    this.bookService.deleteBook(book.id).subscribe({
      next: () => {
        this.errorHandler.showSuccess(`Knyga "${book.title}" sėkmingai ištrinta`);
      },
      error: (error) => {
        this.errorHandler.showError(error.message || 'Nepavyko ištrinti knygos');
      }
    });
  }

  getAuthorNames(book: Book): string {
    return book.authors
      .map(a => `${a.name} ${a.surname}`)
      .join(', ');
  }
}
