// Usuario de prueba: el correo debe ser ADMIN_EMAIL, el único que puede crear la primera cuenta.
export const admin = { email: process.env.ADMIN_EMAIL ?? "admin@example.com", password: "e2e-Clave-12345" };
export const baseURL = "http://localhost:3200";
export const photo = "e2e/.tmp/foto.jpg";
