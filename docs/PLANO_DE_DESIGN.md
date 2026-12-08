# Plano de design: Pessoas e Envolvimentos

## 1. Entendimento do problema

O membro de comitê recebe e investiga relatos, mas hoje o sistema não registra **quem** está envolvido em cada caso. Isso faz o contexto se perder durante a investigação.

O PRD resolve isso em duas frentes:

- **Pessoa (Épico 1):** um cadastro central de pessoas, que não pertencem a uma empresa e podem ser reutilizadas em vários relatos. O CPF é único no sistema.
- **Envolvimento (Épico 2):** o vínculo entre uma pessoa e um relato, com um papel: relatante, testemunha, vítima ou denunciado. Uma pessoa aparece no máximo uma vez por relato. Um relato sem relatante é **anônimo**, e o anonimato vem dos envolvimentos, não de um campo do relato.

O back-end já implementa as regras (ver [API.md](../API.md)). O trabalho é tornar essas informações **fáceis de cadastrar e consultar no dia a dia**, sem alterar nada em `server/`.

## 2. O que será construído

### 2.1 Épico 1: Pessoas

**Nova tela `/people`** (seguindo o padrão em inglês de `/companies` e `/records`), com item "Pessoas" no menu lateral.

- Tabela com Nome, CPF (mascarado como `123.456.789-01`), E-mail, Data de nascimento (`DD/MM/AAAA`) e ações (editar/excluir).
- Busca por nome, CPF ou e-mail, feita no front.
- Botão "Cadastrar", que abre um modal com o formulário.
- Modal de edição reaproveitando os mesmos campos.
- Exclusão com confirmação (Popconfirm).

**Formulário**

| Campo | Componente | Validação no front |
|---|---|---|
| Nome completo | `Input` | obrigatório |
| CPF | `Input` com máscara | obrigatório, 11 dígitos; é enviado **só com números** |
| E-mail | `Input` | obrigatório, formato de e-mail |
| Data de nascimento | `DatePicker` (`DD/MM/AAAA`) | obrigatório, não pode ser futura; é enviada como `YYYY-MM-DD` |

A validação no front antecipa os erros `422` da API. O CPF duplicado só pode ser detectado pelo back-end (`409`), e nesse caso o erro aparece **no próprio campo CPF** ("Este CPF já está cadastrado."), não apenas numa notificação genérica.

### 2.2 Épico 2: Envolvimentos

**Na listagem de Relatos:**

- Nova coluna **"Identificação"** com Tag: `Anônimo` ou `Identificado`.
- Nova ação **"Envolvidos"** na linha do relato.

**Drawer de envolvidos** (painel lateral aberto a partir do relato):

- Cabeçalho com título do relato e a Tag de anonimato, com uma explicação curta: "Nenhum relatante vinculado. Este relato é considerado anônimo."
- Lista dos envolvidos: nome, CPF, e-mail e Tag colorida do tipo (Relatante, Testemunha, Vítima, Denunciado).
- Formulário inline para **vincular uma pessoa**:
  - `Select` com busca por nome ou CPF. Pessoas já vinculadas ao relato aparecem desabilitadas.
  - `Select` de tipo de envolvimento.
- Remover o vínculo, com confirmação.
- Depois de vincular ou remover, a lista e o status de anonimato são recarregados (a fonte da verdade é o `is_anonymous` da API).

**Por que Drawer e não página nova:** o membro de comitê está navegando na lista de relatos. O Drawer mantém esse contexto e permite consultar vários relatos em sequência sem trocar de tela.

### 2.3 Extras (bônus, se o tempo permitir)

Em ordem de prioridade:

1. **Dashboard com indicadores:** total de pessoas, total de relatos, % de relatos anônimos e envolvimentos por tipo (gráfico simples).
2. **Filtro "Anônimos / Identificados"** na tabela de relatos.
3. **Relatos de uma pessoa:** na tela de pessoas, ver em quais relatos ela aparece e com qual papel.
4. **Testes unitários (Vitest)** das funções puras: máscara/validação de CPF, conversão de datas, mapeamento de erros.

## 3. Arquitetura no front

O projeto já tem um padrão claro por domínio (`company`, `record`), e ele será mantido para que o código novo pareça parte do mesmo sistema:

```
client/src/
├── domain/
│   ├── person/
│   │   ├── api/                 # list, find, create, update, delete
│   │   ├── components/          # PersonFields, Create/EditPersonModal, PeopleActionsCell
│   │   ├── People.context.tsx
│   │   ├── person.type.ts
│   │   └── cpf.ts (+ cpf.test.ts)   # máscara, normalização, validação de formato
│   ├── involvement/
│   │   ├── api/                 # list, create, delete
│   │   ├── components/          # InvolvementsDrawer, InvolvementForm, InvolvementTypeTag, AnonymityTag
│   │   └── involvement.type.ts  # enum de tipos + labels/cores em PT-BR
│   └── record/                  # recebe a coluna de anonimato e a ação "Envolvidos"
└── pages/
    └── People.page.tsx
```

- Os services usam o `Request` e os tipos `Service.*` que já existem.
- Os erros passam por `handleServiceError` com `makeMessage`, que traduz para PT-BR as mensagens conhecidas da API (`409`, `404`, `422`).
- Os labels de tipo de envolvimento ficam num único lugar (`involvement.type.ts`) e são reutilizados por Tag, Select e Dashboard.

## 4. Decisões

| Decisão | Motivo |
|---|---|
| CPF digitado com máscara e enviado só com números | Facilita a digitação; a API exige exatamente 11 dígitos. |
| Validação de formato no front, unicidade no back | O front não tem como garantir unicidade; o `409` é tratado e exibido no campo. |
| Não validar dígito verificador do CPF | A API não valida, e os dados de seed podem não ser CPFs reais. Validar só no front bloquearia dados aceitos pelo back. *(Ponto em aberto: pode virar um aviso, sem bloquear.)* |
| `is_anonymous` sempre vem da API | O PRD diz que o anonimato é responsabilidade do envolvimento; calcular no front duplicaria a regra. |
| Drawer em vez de página de detalhe | Mantém o contexto da lista de relatos (ver 2.2). |
| Seguir os padrões existentes (Context + modais + services) | Consistência com o código atual e menor curva para quem revisa. |

## 5. Riscos e pontos de atenção

1. **Anonimato na listagem de relatos (N+1).** `GET /records` não traz `is_anonymous`. Para mostrar a coluna, o front precisa chamar `GET /records/{id}/involvements` para cada relato.
   - *Mitigação:* chamadas em paralelo (`Promise.all`), coluna com estado de carregamento próprio, sem bloquear a tabela. Com o volume atual (poucos relatos) o custo é aceitável. Em produção, o ideal seria o back-end expor esse campo na listagem, e isso fica registrado como sugestão.

2. **Exclusão de pessoa com vínculos.** Pessoa e envolvimento usam *soft delete* e não há chave estrangeira com cascata. Ao excluir uma pessoa vinculada, o envolvimento continua existindo, mas `person` pode vir `null` na listagem.
   - *Mitigação:* o front trata `person: null` ("Pessoa removida") e o Popconfirm de exclusão avisa que a pessoa pode estar vinculada a relatos.

3. **Reutilizar CPF ou vínculo após exclusão.** Os índices únicos (`cpf` e `record_id + person_id`) incluem registros com *soft delete*, mas a checagem da API ignora esses registros. Recadastrar o CPF de uma pessoa excluída, ou revincular uma pessoa removida do mesmo relato, provavelmente retorna **erro 500** em vez de 409.
   - *Mitigação:* tratamento genérico e amigável de erros 500 e um cenário específico nos testes manuais para confirmar e documentar o comportamento. O back-end não pode ser alterado, então isso fica registrado como achado.

4. **Datas e fuso horário.** `birth_date` é uma data sem hora. Converter para `Date` pode deslocar um dia por causa do fuso.
   - *Mitigação:* usar `dayjs` com o formato explícito `YYYY-MM-DD`, sem passar por UTC.

5. **Mensagens da API em inglês.** As descrições de erro vêm em inglês.
   - *Mitigação:* mapear as mensagens conhecidas para PT-BR, com fallback para a mensagem original.

## 6. Fora do escopo

Seguindo o PRD: fluxo completo de investigação, autenticação e controle de acesso, notificações externas e app móvel. Também não haverá **edição** de envolvimento, porque a API não tem `PUT`. Para trocar o tipo, o usuário remove e vincula de novo.

## 7. Validação

Os cenários serão documentados num arquivo separado de evidências, com passos, resultado esperado, resultado obtido e prints. No mínimo:

- **Pessoas:** cadastrar e ver na listagem; CPF duplicado; campos obrigatórios e formato inválido; editar; excluir.
- **Envolvimentos:** vincular e ver na lista; relato sem relatante aparece como anônimo; adicionar relatante muda para identificado; vincular a mesma pessoa duas vezes; remover vínculo.
- **Riscos da seção 5:** pessoa excluída com vínculo; recadastro de CPF excluído.
