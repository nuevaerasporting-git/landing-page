export class AuthStorageError extends Error {
  constructor() {
    super("Authentication storage operation failed.");
    this.name = "AuthStorageError";
  }
}
