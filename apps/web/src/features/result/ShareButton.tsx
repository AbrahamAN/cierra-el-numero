import { toHash, type Inputs } from '@cierra/domain';
import { useMutation } from '@tanstack/react-query';
import { saveAnalysis } from '../../shared/api';
import { Button } from '../../shared/ui/Button';

/** Intenta un link corto; si la API falla, usa el link largo, que no necesita servidor. */
async function share(inputs: Inputs) {
  const { origin } = window.location;
  const short = await saveAnalysis(inputs).then(({ id }) => `${origin}/a/${id}`, () => null);
  const url = short ?? `${origin}/${toHash(inputs)}`;
  const copied = await navigator.clipboard.writeText(url).then(() => true, () => false);
  return { url, copied, isShort: short !== null, for: toHash(inputs) };
}

export function ShareButton({ inputs }: { inputs: Inputs }) {
  const mutation = useMutation({ mutationFn: share });
  const link = mutation.data?.for === toHash(inputs) ? mutation.data : null;

  return (
    <div className="space-y-3">
      <Button className="w-full" disabled={mutation.isPending} onClick={() => mutation.mutate(inputs)}>
        {mutation.isPending ? 'Creando link…' : 'Compartir este análisis'}
      </Button>
      <div role="status">
        {link && (
          <>
            <p className="text-sm text-slate-600">
              {link.copied ? '✓ Link copiado.' : 'Copiá este link.'}{' '}
              {link.isShort ? 'Vence en 90 días.' : 'No pudimos crear el link corto, pero este funciona igual.'}
            </p>
            <input readOnly aria-label="Link para compartir" value={link.url} onFocus={(event) => event.target.select()}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" />
          </>
        )}
      </div>
    </div>
  );
}
