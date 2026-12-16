'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="panel space-y-3"><h1>Não foi possível carregar esta página</h1>
    <button className="button" onClick={reset}>Tentar novamente</button></div>;
}
