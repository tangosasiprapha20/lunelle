export function passwordIsValid(password) {
  return typeof password === "string"
    && password.length >= 12
    && Buffer.byteLength(password, "utf8") <= 72
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password);
}
