import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import Layout from '../components/Layout/Layout';
import ProgressBar from '../components/ProgressBar';
import { BreadcrumbItem } from '../types';

export default function ProgressDemo() {
  const navigate = useNavigate();
  const [progress1, setProgress1] = useState(0);
  const [progress2, setProgress2] = useState(30);
  const [progress3] = useState(75);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  const breadcrumbs: BreadcrumbItem[] = [
    { id: null, name: 'Главная', path: '/' },
    { id: 'progress-demo', name: 'Progress Demo', path: '/progress-demo' },
  ];

  const handleNavigate = (item: BreadcrumbItem) => {
    if (item.path) {
      navigate(item.path);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  useEffect(() => {
    const interval1 = setInterval(() => {
      setProgress1((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 50);

    const interval2 = setInterval(() => {
      setProgress2((prev) => {
        const next = prev + Math.random() * 10;
        return next >= 100 ? 30 : next;
      });
    }, 200);

    return () => {
      clearInterval(interval1);
      clearInterval(interval2);
    };
  }, []);

  const handleSimulateSuccess = () => {
    setShowSuccess(true);
    setShowError(false);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleSimulateError = () => {
    setShowError(true);
    setShowSuccess(false);
    setTimeout(() => setShowError(false), 3000);
  };

  return (
    <Layout
      breadcrumbs={breadcrumbs}
      onNavigate={handleNavigate}
      onBack={handleBack}
      showBackButton={true}
    >
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-bg-elevated rounded-lg shadow-lg border border-border-primary overflow-hidden animate-scale-in">
          <div className="border-b border-border-primary p-6">
            <h1 className="text-3xl font-bold text-text-primary">
              Progress Animations Demo
            </h1>
            <p className="text-text-secondary mt-2">
              Демонстрация различных вариантов прогресс индикаторов
            </p>
          </div>

          <div className="p-6 space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                Determinate Progress
              </h2>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-text-secondary">Автоматический прогресс</span>
                    <span className="text-sm text-accent-primary font-medium">{Math.round(progress1)}%</span>
                  </div>
                  <ProgressBar
                    variant="determinate"
                    value={progress1}
                    size="md"
                    color="primary"
                    shimmer={true}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-text-secondary">С процентом</span>
                  </div>
                  <ProgressBar
                    variant="determinate"
                    value={progress2}
                    size="md"
                    color="info"
                    showPercentage={true}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-text-secondary">Статический прогресс</span>
                  </div>
                  <ProgressBar
                    variant="determinate"
                    value={progress3}
                    size="md"
                    color="success"
                    showPercentage={true}
                    shimmer={true}
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                Размеры
              </h2>
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Small</span>
                  <ProgressBar
                    variant="determinate"
                    value={65}
                    size="sm"
                    color="primary"
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Medium</span>
                  <ProgressBar
                    variant="determinate"
                    value={65}
                    size="md"
                    color="primary"
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Large</span>
                  <ProgressBar
                    variant="determinate"
                    value={65}
                    size="lg"
                    color="primary"
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                Цвета
              </h2>
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Primary</span>
                  <ProgressBar
                    variant="determinate"
                    value={70}
                    size="md"
                    color="primary"
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Success</span>
                  <ProgressBar
                    variant="determinate"
                    value={70}
                    size="md"
                    color="success"
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Warning</span>
                  <ProgressBar
                    variant="determinate"
                    value={70}
                    size="md"
                    color="warning"
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Error</span>
                  <ProgressBar
                    variant="determinate"
                    value={70}
                    size="md"
                    color="error"
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Info</span>
                  <ProgressBar
                    variant="determinate"
                    value={70}
                    size="md"
                    color="info"
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                Indeterminate Progress
              </h2>
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Бесконечная загрузка</span>
                  <ProgressBar
                    variant="indeterminate"
                    size="md"
                    color="primary"
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Success загрузка</span>
                  <ProgressBar
                    variant="indeterminate"
                    size="md"
                    color="success"
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Warning загрузка</span>
                  <ProgressBar
                    variant="indeterminate"
                    size="md"
                    color="warning"
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                Success / Error Animations
              </h2>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleSimulateSuccess}
                    className="flex items-center gap-2 px-4 py-2 rounded-md bg-success hover:bg-opacity-90 text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md"
                  >
                    <RefreshCw size={18} />
                    Показать Success
                  </button>
                  <button
                    onClick={handleSimulateError}
                    className="flex items-center gap-2 px-4 py-2 rounded-md bg-error hover:bg-opacity-90 text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md"
                  >
                    <RefreshCw size={18} />
                    Показать Error
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 bg-bg-secondary rounded-lg border border-border-primary min-h-[200px] flex items-center justify-center">
                    {showSuccess ? (
                      <ProgressBar variant="success" size="md" />
                    ) : (
                      <p className="text-text-tertiary text-sm">Нажмите "Показать Success"</p>
                    )}
                  </div>

                  <div className="p-6 bg-bg-secondary rounded-lg border border-border-primary min-h-[200px] flex items-center justify-center">
                    {showError ? (
                      <ProgressBar variant="error" size="md" />
                    ) : (
                      <p className="text-text-tertiary text-sm">Нажмите "Показать Error"</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-text-secondary mb-3">Small Success</p>
                    <ProgressBar variant="success" size="sm" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-text-secondary mb-3">Medium Success</p>
                    <ProgressBar variant="success" size="md" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-text-secondary mb-3">Large Success</p>
                    <ProgressBar variant="success" size="lg" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-text-secondary mb-3">Small Error</p>
                    <ProgressBar variant="error" size="sm" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-text-secondary mb-3">Medium Error</p>
                    <ProgressBar variant="error" size="md" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-text-secondary mb-3">Large Error</p>
                    <ProgressBar variant="error" size="lg" />
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                С эффектом Shimmer
              </h2>
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Primary с эффектом мерцания</span>
                  <ProgressBar
                    variant="determinate"
                    value={80}
                    size="md"
                    color="primary"
                    shimmer={true}
                    showPercentage={true}
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Success с эффектом мерцания</span>
                  <ProgressBar
                    variant="determinate"
                    value={60}
                    size="md"
                    color="success"
                    shimmer={true}
                  />
                </div>

                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Warning с эффектом мерцания</span>
                  <ProgressBar
                    variant="determinate"
                    value={40}
                    size="md"
                    color="warning"
                    shimmer={true}
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                Без анимации
              </h2>
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-text-secondary mb-2 block">Без плавного перехода</span>
                  <ProgressBar
                    variant="determinate"
                    value={progress1}
                    size="md"
                    color="info"
                    animated={false}
                    showPercentage={true}
                  />
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="mt-6 p-4 bg-bg-elevated rounded-lg border border-border-primary">
          <h3 className="text-lg font-semibold text-text-primary mb-2">
            Использование
          </h3>
          <pre className="bg-bg-secondary p-4 rounded-md text-sm text-text-primary overflow-x-auto">
{`<ProgressBar
  variant="determinate"
  value={75}
  size="md"
  color="primary"
  showPercentage={true}
  shimmer={true}
/>

<ProgressBar
  variant="indeterminate"
  size="md"
  color="success"
/>

<ProgressBar
  variant="success"
  size="lg"
/>

<ProgressBar
  variant="error"
  size="md"
/>`}
          </pre>
        </div>
      </div>
    </Layout>
  );
}
