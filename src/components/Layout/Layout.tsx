import { ReactNode } from 'react';
import { BreadcrumbItem } from '../../types';
import Header from '../Header/Header';

interface LayoutProps {
  children: ReactNode;
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (item: BreadcrumbItem) => void;
  onBack?: () => void;
  showBackButton?: boolean;
}

export default function Layout({
  children,
  breadcrumbs,
  onNavigate,
  onBack,
  showBackButton = false,
}: LayoutProps) {
  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <Header
        breadcrumbs={breadcrumbs}
        onNavigate={onNavigate}
        onBack={onBack}
        showBackButton={showBackButton}
      />

      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
