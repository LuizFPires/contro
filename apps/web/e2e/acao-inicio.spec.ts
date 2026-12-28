import { test, expect } from '@playwright/test';
import { API, cabecalhosServico } from './global-setup';
import { login } from './util';

async function rest<T>(caminho: string, init: RequestInit = {}): Promise<T[]> {
  const r = await fetch(`${API}/rest/v1/${caminho}`, {
    ...init,
    headers: { ...cabecalhosServico, Prefer: 'return=representation' },
  });
  if (!r.ok) throw new Error(`${caminho}: ${r.status} ${await r.text()}`);
  return (await r.json()) as T[];
}

// Vídeo do usuário (28/12/2026): dar baixa em "Mobilizar início" concluía a atividade.
test('baixa na ação de início não conclui a atividade; na de término abre a câmera', async ({
  page,
}) => {
  await login(page);
  const nome = `Obra Inicio ${Date.now()}`;
  await page.getByRole('button', { name: 'Obras', exact: true }).click();
  await page.getByRole('button', { name: 'Nova obra' }).click();
  await page.getByLabel('Unidade').fill(nome);
  await page.getByRole('radio', { name: /Modelo 1 · CDC completo/ }).click();
  await page.getByRole('button', { name: 'Gerar cronograma e abrir obra' }).click();
  await expect(page.getByRole('heading', { name: nome })).toBeVisible();

  const [obra] = await rest<{ id: string }>(`obra?select=id&nome=eq.${encodeURIComponent(nome)}`);
  const [atv] = await rest<{ id: string }>(
    `obra_atividade?select=id&obra_id=eq.${obra!.id}&pai_id=is.null&order=ordem.desc&limit=1`,
  );
  await rest(`obra_atividade?id=eq.${atv!.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ avanco_pct: 25 }),
  });
  const inicio = `Mobilizar início ${nome}`;
  const termino = `Garantir conclusão ${nome}`;
  const base = {
    obra_id: obra!.id,
    prazo: new Date().toISOString().slice(0, 10),
    vinculo_tipo: 'atividade',
    vinculo_id: atv!.id,
  };
  await rest('tarefa', {
    method: 'POST',
    body: JSON.stringify([
      { ...base, texto: inicio, vinculo_inicio: true },
      { ...base, texto: termino, vinculo_inicio: false },
    ]),
  });

  // Sai da obra antes: recarregar dentro dela volta para ela.
  await page.getByRole('button', { name: 'Voltar para obras' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Obras', exact: true }).click();
  await page.getByText('Ações da equipe').first().click();
  await expect(page.getByRole('heading', { name: 'Tarefas da equipe' })).toBeVisible();
  const check = (texto: string) =>
    page
      .locator('div')
      .filter({ hasText: texto })
      .filter({ has: page.getByRole('button', { name: 'Concluir tarefa' }) })
      .last()
      .getByRole('button', { name: 'Concluir tarefa' });

  await check(inicio).click();
  await expect(page.getByText('Início confirmado · a atividade segue aberta')).toBeVisible();
  await expect(page.getByText('Concluir atividade com foto')).toHaveCount(0);
  await expect
    .poll(
      async () =>
        (
          await rest<{ status: string }>(
            `tarefa?select=status&vinculo_inicio=is.true&obra_id=eq.${obra!.id}`,
          )
        )[0]?.status,
    )
    .toBe('feita');
  expect(await rest(`obra_atividade?select=concluida_em,avanco_pct&id=eq.${atv!.id}`)).toEqual([
    { concluida_em: null, avanco_pct: 25 },
  ]);

  await check(termino).click();
  await expect(page.getByText('Concluir atividade com foto')).toBeVisible();
});
