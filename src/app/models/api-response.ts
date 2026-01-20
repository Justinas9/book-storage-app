export interface ApiError {
  message: string;
  errors?: { [key: string]: string[] };
}

export interface ValidationError {
  field: string;
  message: string;
}
