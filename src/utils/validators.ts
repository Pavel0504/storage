export function validateFolderName(name: string): { valid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Название папки не может быть пустым' };
  }

  if (name.length > 255) {
    return { valid: false, error: 'Название папки не может быть длиннее 255 символов' };
  }

  const invalidChars = /[<>:"/\\|?*]/;
  if (invalidChars.test(name)) {
    return { valid: false, error: 'Название содержит недопустимые символы' };
  }

  return { valid: true };
}

export function validateFileName(name: string): { valid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Название файла не может быть пустым' };
  }

  if (name.length > 255) {
    return { valid: false, error: 'Название файла не может быть длиннее 255 символов' };
  }

  const invalidChars = /[<>:"/\\|?*]/;
  if (invalidChars.test(name)) {
    return { valid: false, error: 'Название содержит недопустимые символы' };
  }

  return { valid: true };
}

export function validateEmail(email: string): { valid: boolean; error?: string } {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || email.trim().length === 0) {
    return { valid: false, error: 'Email не может быть пустым' };
  }

  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Некорректный формат email' };
  }

  return { valid: true };
}

export function validatePassword(password: string): { valid: boolean; error?: string } {
  if (!password || password.length === 0) {
    return { valid: false, error: 'Пароль не может быть пустым' };
  }

  if (password.length < 6) {
    return { valid: false, error: 'Пароль должен быть не менее 6 символов' };
  }

  return { valid: true };
}
