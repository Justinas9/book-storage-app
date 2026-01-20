import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { BookService } from '../../services/book.service';
import { ErrorHandlerService } from '../../services/error-handler.service';
import { Book, CreateBookDto, UpdateBookDto } from '../../models/book';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './book-form.html',
  styleUrls: ['./book-form.css']
})
export class BookFormComponent implements OnInit {
  @Input() book: Book | null = null;
  @Output() closeForm = new EventEmitter<void>();
  @Output() bookSaved = new EventEmitter<void>();

  bookForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  isbnExists = false;
  checkingISBN = false;

  constructor(
    private fb: FormBuilder,
    private bookService: BookService,
    private errorHandler: ErrorHandlerService
  ) {}

  ngOnInit(): void {
    this.initializeForm();

    if (this.book) {
      this.populateForm(this.book);
    }
  }

  initializeForm(): void {
    this.bookForm = this.fb.group({
      isbn: ['', [Validators.required, Validators.pattern(/^[\d-]+$/)]],
      title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(200)]],
      pages: ['', [Validators.required, Validators.min(1), Validators.max(10000)]],
      description: ['', [Validators.maxLength(5000)]],
      authors: this.fb.array([this.createAuthorFormGroup()], [Validators.required, Validators.minLength(1)])
    });


    this.bookForm.get('isbn')?.valueChanges.subscribe(isbn => {
      if (isbn && isbn.length >= 5) {
        this.checkISBNAvailability(isbn);
      }
    });
  }

  createAuthorFormGroup(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      surname: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]]
    });
  }

  populateForm(book: Book): void {
    this.bookForm.patchValue({
      isbn: book.isbn,
      title: book.title,
      pages: book.pages,
      description: book.description
    });

    this.authors.clear();
    book.authors.forEach(author => {
      this.authors.push(this.fb.group({
        name: [author.name, [Validators.required, Validators.minLength(2)]],
        surname: [author.surname, [Validators.required, Validators.minLength(2)]]
      }));
    });
  }

  checkISBNAvailability(isbn: string): void {
    if (this.book && this.book.isbn === isbn) {
      this.isbnExists = false;
      return;
    }

    this.checkingISBN = true;
    this.bookService.checkISBN(isbn).subscribe({
      next: (response) => {
        this.isbnExists = response.exists;
        this.checkingISBN = false;

        if (this.isbnExists) {
          this.bookForm.get('isbn')?.setErrors({ exists: true });
        }
      },
      error: () => {
        this.checkingISBN = false;
      }
    });
  }

  get authors(): FormArray {
    return this.bookForm.get('authors') as FormArray;
  }

  addAuthor(): void {
    if (this.authors.length < 10) {
      this.authors.push(this.createAuthorFormGroup());
    }
  }

  removeAuthor(index: number): void {
    if (this.authors.length > 1) {
      this.authors.removeAt(index);
    }
  }

  onSubmit(): void {
    if (this.bookForm.invalid) {
      this.markFormGroupTouched(this.bookForm);
      this.errorMessage = 'Prašome užpildyti visus privalomus laukus teisingai';
      return;
    }

    if (this.isbnExists && (!this.book || this.book.isbn !== this.bookForm.value.isbn)) {
      this.errorMessage = 'Knyga su tokiu ISBN jau egzistuoja';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const bookData = this.bookForm.value;

    if (this.book) {
      this.updateBook(this.book.id, bookData);
    } else {
      this.createBook(bookData);
    }
  }

  createBook(bookData: CreateBookDto): void {
    this.bookService.createBook(bookData).subscribe({
      next: (book) => {
        this.errorHandler.showSuccess(`Knyga "${book.title}" sėkmingai pridėta`);
        this.bookSaved.emit();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Nepavyko pridėti knygos';
        this.errorHandler.showError(this.errorMessage);
      }
    });
  }

  updateBook(id: number, bookData: UpdateBookDto): void {
    this.bookService.updateBook(id, bookData).subscribe({
      next: (book) => {
        this.errorHandler.showSuccess(`Knyga "${book.title}" sėkmingai atnaujinta`);
        this.bookSaved.emit();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Nepavyko atnaujinti knygos';
        this.errorHandler.showError(this.errorMessage);
      }
    });
  }

  close(): void {
    if (this.bookForm.dirty && !confirm('Ar tikrai norite uždaryti? Neišsaugoti pakeitimai bus prarasti.')) {
      return;
    }
    this.closeForm.emit();
  }

  private markFormGroupTouched(formGroup: FormGroup | FormArray): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup || control instanceof FormArray) {
        this.markFormGroupTouched(control);
      }
    });
  }

  get isbn() {
    return this.bookForm.get('isbn');
  }

  get title() {
    return this.bookForm.get('title');
  }

  get pages() {
    return this.bookForm.get('pages');
  }

  get description() {
    return this.bookForm.get('description');
  }
}
