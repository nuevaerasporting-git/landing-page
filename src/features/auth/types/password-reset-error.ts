export class PasswordResetDeliveryError extends Error {
  constructor() {
    super("Password reset email delivery failed.");
    this.name = "PasswordResetDeliveryError";
  }
}
