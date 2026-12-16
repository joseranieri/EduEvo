import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'EduEvo', template: '%s | EduEvo' },
  description: 'Acompanhamento da aprendizagem em Matemática',
  icons: { icon: '/eduevo.svg' },
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
