export interface Book {
  id: number;
  isbn: string;
  title: string;
  pages: number;
  description?: string;
  authors: Author[];
}

export interface Author {
  id: number;
  name: string;
  surname: string;
}

export interface CreateBookDto {
  isbn: string;
  title: string;
  pages: number;
  description?: string;
  authors: CreateAuthorDto[];
}

export interface CreateAuthorDto {
  name: string;
  surname: string;
}

export interface UpdateBookDto {
  isbn: string;
  title: string;
  pages: number;
  description?: string;
  authors: CreateAuthorDto[];
}
