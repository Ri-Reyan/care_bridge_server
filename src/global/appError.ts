type AppErrorOptions = {
  statusCode: number;
  code?: string;
  isOperational?: boolean;
  details?: unknown;
};

class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;
  public readonly details?: unknown;

  constructor(message: string, options: AppErrorOptions) {
    super(message);

    this.name = new.target.name;
    this.statusCode = options.statusCode;
    this.code = options.code ?? "INTERNAL_SERVER_ERROR";
    this.isOperational = options.isOperational ?? true;
    this.details = options.details;

    Error.captureStackTrace?.(this, new.target);
  }
}

export default AppError;
