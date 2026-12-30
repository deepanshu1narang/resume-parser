const PORT = 8000;
const USERNAME_REGEX = /^[a-zA-Z0-9_.]{3,20}$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

module.exports = { PORT, USERNAME_REGEX, PASSWORD_REGEX, EMAIL_REGEX };
