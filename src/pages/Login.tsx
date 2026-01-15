import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword } from '../utils/validators';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [generalError, setGeneralError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [shouldShake, setShouldShake] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = (): boolean => {
    let isValid = true;

    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      setEmailError(emailValidation.error || '');
      isValid = false;
    } else {
      setEmailError('');
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      setPasswordError(passwordValidation.error || '');
      isValid = false;
    } else {
      setPasswordError('');
    }

    return isValid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateForm()) {
      setShouldShake(true);
      setTimeout(() => setShouldShake(false), 400);
      return;
    }

    setIsLoading(true);

    try {
      const result = await login(email, password);

      if (result.success) {
        navigate('/');
      } else {
        setGeneralError(result.error || 'Не удалось войти');
        setShouldShake(true);
        setTimeout(() => setShouldShake(false), 400);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4 animate-fade-in">
      <div className="max-w-md w-full">
        <div
          className={`bg-bg-elevated rounded-lg shadow-xl p-8 border border-border-primary animate-scale-in ${
            shouldShake ? 'animate-shake' : ''
          }`}
        >
          <div className="flex flex-col items-center mb-8">
            <div className="bg-accent-primary p-4 rounded-full mb-4">
              <LogIn className="text-text-inverse" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-text-primary">Вход в систему</h1>
            <p className="text-text-secondary mt-2 text-center">
              Введите ваши данные для входа
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-text-primary mb-2"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError('');
                  setGeneralError('');
                }}
                className={`w-full px-4 py-3 rounded-md bg-bg-secondary border ${
                  emailError
                    ? 'border-error focus:border-error'
                    : 'border-border-primary focus:border-accent-primary'
                } text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-opacity-50 transition-all`}
                placeholder="name@example.com"
                disabled={isLoading}
              />
              {emailError && (
                <p className="mt-1 text-sm text-error animate-slide-in-down">
                  {emailError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-text-primary mb-2"
              >
                Пароль
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError('');
                  setGeneralError('');
                }}
                className={`w-full px-4 py-3 rounded-md bg-bg-secondary border ${
                  passwordError
                    ? 'border-error focus:border-error'
                    : 'border-border-primary focus:border-accent-primary'
                } text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-opacity-50 transition-all`}
                placeholder="Введите пароль"
                disabled={isLoading}
              />
              {passwordError && (
                <p className="mt-1 text-sm text-error animate-slide-in-down">
                  {passwordError}
                </p>
              )}
            </div>

            {generalError && (
              <div className="bg-error bg-opacity-10 border border-error rounded-md p-3 animate-slide-in-down">
                <p className="text-sm text-error">{generalError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-accent-primary hover:bg-accent-hover text-text-inverse font-semibold py-3 px-4 rounded-md transition-all transform hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:shadow-none flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Вход...</span>
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  <span>Войти</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-text-tertiary">
              Файловое видеохранилище
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
