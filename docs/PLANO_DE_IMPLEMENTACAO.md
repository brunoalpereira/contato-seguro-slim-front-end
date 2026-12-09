# Plano de implementação

Este plano detalha **como e em que ordem** será executado o [plano de design](./PLANO_DE_DESIGN.md).

Cada etapa termina com uma verificação e um commit. A ordem segue a dependência entre os épicos: Envolvimento depende de Pessoa, e os extras dependem dos dois.

**Regra que vale para todas as etapas:** nenhum arquivo em `server/` é alterado. Para conferir:

```bash
git diff --stat 911a7ec -- server/   # deve sair vazio
```

**Verificação padrão ao fim de cada etapa** (dentro de `client/`):

```bash
pnpm lint && pnpm lint:tsc && pnpm test
```

---

## Etapa 0: Preparação ✅

- [x] Subir o ambiente (`docker compose up -d`), instalar as dependências, rodar migrations e seeds.
- [x] Confirmar que a API responde em `/people` e `/records/{id}/involvements`.
- [x] `git init` com um commit do projeto original (`911a7ec`), que serve de referência para o diff.
- [x] Plano de design.

## Etapa 1: Fundação do domínio Pessoa

**Arquivos**

- `domain/person/person.type.ts`: `Person.Model` conforme o shape da API.
- `domain/person/cpf.ts`: funções puras:
  - `onlyDigits(value)`: remove a máscara.
  - `formatCpf(value)`: formata como `000.000.000-00`.
  - `isCpfFormatValid(value)`: verifica se tem 11 dígitos.
- `domain/person/cpf.test.ts`: testes unitários das funções acima.
- `domain/person/api/`: `list-people`, `find-person`, `create-person`, `update-person` e `delete-person`, no mesmo formato dos services de `record`.

**Verificação:** `pnpm test` verde e chamadas aos services funcionando (pelo console ou por um teste rápido na página).

**Commit:** `feat(person): tipos, services e utilitários de CPF`

## Etapa 2: Tela de Pessoas (Épico 1)

**Arquivos**

- `domain/person/People.context.tsx`: lista, loading, pessoa selecionada e visibilidade dos modais. Copia o padrão de `Records.context.tsx`.
- `domain/person/components/PersonFields.tsx`:
  - Nome e e-mail com `rules` do Ant Design.
  - CPF com máscara aplicada no `onChange` (`normalize` do `Form.Item`).
  - `DatePicker` com `format="DD/MM/YYYY"` e datas futuras desabilitadas.
- `CreatePersonModal.tsx` e `EditPersonModal.tsx`:
  - Antes de enviar: CPF só com dígitos e data como `dayjs(...).format('YYYY-MM-DD')`.
  - Na edição: `initialValues` com o CPF formatado e a data como `dayjs(birth_date, 'YYYY-MM-DD')`.
  - Em caso de `409`: `form.setFields([{ name: 'cpf', errors: ['Este CPF já está cadastrado.'] }])`.
- `PeopleActionsCell.tsx`: editar e excluir. O Popconfirm avisa que o CPF não poderá ser recadastrado depois. O bloqueio de pessoas vinculadas entra na Etapa 5, quando o índice de envolvimentos existir.
- `pages/People.page.tsx`: tabela com CPF formatado, data em `DD/MM/YYYY` e campo de busca (nome, CPF ou e-mail).
- `router.tsx` e `MainLayout.tsx`: rota `/people` e item "Pessoas" no menu (ícone `TeamOutlined`).

**Verificação manual**

- Cadastrar uma pessoa e vê-la na lista.
- Tentar um CPF duplicado: o erro aparece no campo.
- Deixar campos vazios ou com formato inválido: o formulário bloqueia o envio.
- Editar uma pessoa sem alterar o CPF: salva sem acusar duplicidade.
- Excluir uma pessoa.

**Commit:** `feat(person): tela de cadastro e consulta de pessoas`

## Etapa 3: Fundação do domínio Envolvimento

**Arquivos**

- `domain/involvement/involvement.type.ts`:
  - `Involvement.Type`: `whistleblower`, `witness`, `victim`, `denounced`.
  - `Involvement.Model` com `person: Person.Model | null`, porque a pessoa pode ter sido excluída (risco 2 do plano de design).
  - `TYPE_LABELS` e `TYPE_COLORS`, que são a única fonte de label e cor por tipo.
- `domain/involvement/api/`: `list-involvements` (retorna `{ involvements, is_anonymous }`), `create-involvement` e `delete-involvement`.
- `domain/involvement/components/InvolvementTypeTag.tsx` e `AnonymityTag.tsx`.

**Commit:** `feat(involvement): tipos, services e tags`

## Etapa 4: Envolvidos no relato (Épico 2)

**Arquivos**

- `domain/involvement/components/InvolvementsDrawer.tsx`:
  - Recebe o relato e carrega `GET /records/{id}/involvements`.
  - Cabeçalho com o título do relato e a `AnonymityTag`. Quando o relato é anônimo, mostra um `Alert` explicando por quê.
  - Lista dos envolvidos: nome, CPF, e-mail e tag do tipo, com fallback "Pessoa removida" quando `person` vier `null`.
  - Remover o vínculo com Popconfirm, avisando: "Esta pessoa não poderá ser vinculada novamente a este relato."
  - Sem edição de tipo (ver a seção 6 do plano de design).
- `domain/involvement/components/InvolvementForm.tsx`:
  - `Select` de pessoa com busca por nome ou CPF. Usa `listPeople` e desabilita quem já está vinculado.
  - `Select` de tipo.
  - Erros traduzidos: `409` vira "Esta pessoa já está vinculada a este relato." e `404` vira "Relato ou pessoa não encontrados."
- `domain/record/components/RecordsActionsCell.tsx`: novo botão "Envolvidos" (ícone `TeamOutlined`).
- `domain/record/Records.context.tsx`: estado do relato aberto no Drawer.

**Verificação manual**

- Vincular uma pessoa como testemunha: o relato continua **anônimo**.
- Vincular um relatante: o relato vira **identificado**.
- Tentar vincular a mesma pessoa de novo: ela aparece desabilitada no Select. Se a chamada for forçada pela API, a resposta `409` é tratada.
- Remover o relatante: o relato volta a ser anônimo.
- Vincular de novo uma pessoa removida: a mensagem é amigável e não mostra SQL. A mensagem final fica pronta na Etapa 6.

**Commit:** `feat(involvement): vincular e consultar envolvidos de um relato`

## Etapa 5: Índice de envolvimentos, anonimato na lista e bloqueio de exclusão

**Arquivos**

- `domain/involvement/build-involvement-index.ts`: função pura que recebe os relatos e as respostas de envolvidos e devolve:
  - `byRecord`: `recordId → { isAnonymous, involvements }`;
  - `byPerson`: `personId → [{ recordId, recordTitle, type }]`.
- `domain/involvement/build-involvement-index.test.ts`: testes da função acima. Casos: relato sem envolvidos, pessoa em vários relatos, `person: null`.
- `domain/involvement/InvolvementIndex.context.tsx`: carrega `listRecords` e depois `listInvolvements` de cada relato (`Promise.all`) e expõe `index`, `isLoading` e `refresh()`. O provider envolve o `MainLayout`, para servir a todas as páginas.

**Uso**

- **Relatos:** nova coluna "Identificação" com `AnonymityTag`. O carregamento é separado da tabela, então a coluna mostra um `Spin` pequeno sem bloquear a listagem. Opcionalmente, uma coluna com a quantidade de envolvidos.
- **Pessoas:** o botão excluir fica desabilitado quando `byPerson[id]` não está vazio, com o tooltip "Vinculada a N relato(s). Remova os vínculos antes de excluir."
- O `refresh()` é chamado depois de vincular, remover, cadastrar ou excluir.

**Verificação manual**

- A coluna mostra Anônimo ou Identificado corretamente para os relatos do seed.
- Vincular um relatante no Drawer: ao fechar, a coluna já mostra Identificado.
- A pessoa vinculada não pode ser excluída. Depois de remover os vínculos, pode.

**Commit:** `feat(involvement): índice de envolvimentos, anonimato na lista e bloqueio de exclusão`

## Etapa 6: Tratamento de erros e mensagens

- `domain/@shared/error-messages.ts`: mapeia as descrições conhecidas da API (inglês) para PT-BR e devolve a mensagem original quando não houver tradução. É usado como `makeMessage` em `handleServiceError`.
- Mensagens para os `500` com `Duplicate entry` (risco 3 do plano de design):
  - chave `people.cpf`: "Este CPF pertence a um cadastro excluído e não pode ser reutilizado.";
  - chave `involvements.record_id`: "Esta pessoa já foi vinculada a este relato anteriormente e o vínculo foi removido. Não é possível vinculá-la novamente."
- Qualquer outro `500` vira uma mensagem genérica. **Nunca exibir o texto SQL.**
- Teste unitário do mapeamento, incluindo um caso garantindo que nenhuma mensagem com `SQLSTATE` passa adiante.

**Commit:** `feat(shared): mensagens de erro em português`

## Etapa 7: Extras (conforme o tempo)

Na ordem de prioridade do plano de design. Cada item tem seu próprio commit e usa o índice da Etapa 5.

1. **Dashboard:** `Statistic` com o total de pessoas, total de relatos e % de anônimos, mais um gráfico de envolvimentos por tipo (barras simples com componentes do Ant Design, sem nova dependência).
2. **Filtro Anônimo/Identificado** na coluna da tabela de relatos (`filters` do Ant Design).
3. **Relatos de uma pessoa:** na tela de Pessoas, um Drawer com os relatos e o papel da pessoa em cada um (`byPerson`).

## Etapa 8: Testes manuais e evidências

- `docs/TESTES_MANUAIS.md`: um cenário por item da seção 7 do plano de design, no formato pedido pelo README: o que foi testado, passos, resultado esperado e resultado obtido.
- Prints em `docs/evidencias/`, pelo menos um por épico.
- Documentar os achados dos riscos 2 e 3, já verificados na API durante o planejamento, e mostrar como o front os trata.
- Depois de testar, restaurar os dados de exemplo:

```bash
docker compose exec api composer run phinx:seed
```

**Commit:** `docs: testes manuais e evidências`

## Etapa 9: Entrega

- [x] `pnpm lint && pnpm lint:tsc && pnpm test && pnpm build` sem erros.
- [x] `git diff --stat 911a7ec -- server/` vazio.
- [x] Revisar se os planos refletem o que foi de fato implementado e registrar os desvios no fim deste arquivo.
- [ ] Push para o GitHub e conferir se o link abre para quem não está logado.
- [ ] Preencher o formulário: link do repositório, caminhos dos planos e workflow de IA.

---

## Desvios do plano

O que mudou em relação ao planejado e por quê. Os commits estão em `git log --oneline 911a7ec..HEAD`.

### Processo

- **Correção no projeto original.** O `pnpm build` (`tsc -b`) já falhava no projeto original, porque o mock de `service.helper.test.ts` tinha tipos incompatíveis. Corrigi a tipagem do mock em um commit separado (`6c7e651`), sem mudar o que o teste verifica.
- **Verificação de tipos.** O `pnpm lint:tsc` aponta para um `tsconfig.json` com `"files": []` e, por isso, não encontra erros. A verificação de cada etapa usou também `npx tsc --noEmit -p tsconfig.app.json` e, na entrega, o `pnpm build`.
- **Mensagens de commit.** Seguem o padrão `tipo: descrição` em português, sem escopo (ex.: `feat: adiciona edição e exclusão de pessoa`). Os textos de commit escritos nas etapas eram só indicativos.
- **Granularidade dos commits.** A Etapa 2 virou 4 commits menores: listagem e busca, cadastro, erro de CPF no campo, e edição e exclusão. As etapas 3 e 4 seguiram o plano.

### Funcionalidades

- **Coluna "Relatos" em Pessoas** (não planejada): mostra em quantos relatos cada pessoa está envolvida. Ela explica, antes do clique, por que o botão excluir está desabilitado.
- **Coluna "Envolvidos" em Relatos**: estava marcada como opcional na Etapa 5 e foi implementada.
- **Índice de envolvimentos**: além do planejado, ele recarrega ao trocar de página e depois de criar, editar ou excluir relatos. Também ignora respostas fora de ordem, quando duas cargas se sobrepõem. Enquanto o índice carrega, o botão excluir de Pessoas fica desabilitado, para não liberar a exclusão de alguém vinculado. Em `byPerson`, cada item guarda o relato e o envolvimento completos, em vez de só `recordId`, `recordTitle` e `type`.
- **Tradução de erros (Etapa 6) aplicada a todo o sistema.** Em vez de ser passada caso a caso como `makeMessage`, a tradução virou o padrão de `handleServiceError`. Assim, as telas que já existiam (Empresas e Relatos) também deixaram de exibir SQL. As falhas de rede viraram a mensagem "Não foi possível conectar ao servidor...". As mensagens específicas de `Duplicate entry` ficaram nos próprios domínios (`person-errors.ts` e `involvement-errors.ts`), e o erro de CPF aparece **no campo** do formulário, e não como notificação. O texto do vínculo removido ficou mais curto: "Esta pessoa já foi vinculada a este relato e o vínculo foi removido. Não é possível vinculá-la novamente."
- **Erros 404 do vínculo**: em vez da mensagem única "Relato ou pessoa não encontrados.", cada 404 tem sua tradução ("Relato não encontrado...", "Pessoa não encontrada...", "Vínculo não encontrado...").
- **Localização pt-BR** (não planejada): `ConfigProvider` com `locale` pt-BR e `dayjs.locale('pt-br')` em `App.tsx`, para o calendário, a paginação e os textos vazios do Ant Design.
- **Dashboard**: além do planejado, tem um quarto indicador ("Pessoas envolvidas em relatos") e a lista de relatos anônimos com o link "Ver relatos". O gráfico usa apenas componentes do Ant Design, sem nova dependência, como planejado.

### Testes

- **Testes unitários além dos planejados**: `birth-date`, `person-form`, `filter-people`, `person-errors`, `involvement-errors`, `dashboard-stats` e `error-messages`. Ao todo são 10 arquivos e 65 testes.
- **Cenários manuais extras**, além dos da seção 7 do plano de design:
  - P8: editar usando o CPF de outra pessoa, ativa ou excluída;
  - P9: data de nascimento no futuro;
  - X4: o Dashboard reflete alterações nos vínculos;
  - X5: uma pessoa em mais de um relato, com papéis diferentes.

  Um cenário de API fora do ar chegou a ser escrito e foi retirado antes da execução.
- **Dados de exemplo não restaurados.** A Etapa 8 previa rodar o seed de novo depois dos testes. Isso não foi feito, de propósito: os prints e o texto de `TESTES_MANUAIS.md` descrevem o estado atual do banco, e o seed tentaria inserir de novo CPFs que já existem.
