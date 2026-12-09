# Testes manuais e evidências

Validação manual dos épicos **Pessoa** e **Envolvimento** do [Mini PRD](../MINI_PRD.md), seguindo o [plano de design](./PLANO_DE_DESIGN.md).

Para cada cenário: o que foi testado, os passos, o resultado esperado e o resultado obtido. Os prints ficam em [`evidencias/`](./evidencias/).

## Ambiente

| Item | Valor |
|---|---|
| Front-end | https://localhost:5100 (Vite, React 19, Ant Design 5) |
| API | http://localhost:8080 (sem alterações em `server/`) |
| Dados | Seed padrão (`composer run phinx:seed`) mais os dados criados nos cenários abaixo |
| Navegador | Google Chrome 152 (Linux) |
| Data | 09/12/2026 |

### Dados usados

Os cenários criam os próprios dados, para não depender do seed nem interferir uns nos outros:

| Pessoa | CPF | Uso |
|---|---|---|
| Maria Teste | `222.333.444-55` | Cadastro, edição, vínculo como testemunha |
| José Teste | `333.444.555-66` | Vínculo e remoção como relatante |
| Pessoa Descartável | `444.555.666-77` | Exclusão e tentativa de recadastro |

O relato usado no Épico 2 é o **#3 "Descumprimento de norma de segurança"**, que começa sem envolvidos.

> **A ordem importa.** Excluir uma pessoa ou remover um vínculo não pode ser desfeito pela API (ver "Achados"). Execute os cenários na ordem em que aparecem.

### Legenda

✅ passou · ❌ falhou · ⬜ não executado

---

## Épico 1: Pessoa

### P1. Cadastrar uma pessoa e vê-la na listagem
*Cenário sugerido pelo PRD (Épico 1, nº 1).*

**Passos**
1. Acessar **Pessoas** no menu lateral.
2. Clicar em **Cadastrar**.
3. Preencher: nome `Maria Teste`; CPF `22233344455` (digitar só os números); e-mail `maria@teste.com`; data de nascimento `10/05/1992`.
4. Clicar em **Cadastrar**.

**Esperado**
- Enquanto digita, o CPF é formatado como `222.333.444-55`.
- O DatePicker não permite escolher datas futuras.
- Aparece a mensagem "Pessoa cadastrada com sucesso.", o modal fecha e Maria Teste aparece na tabela com o CPF mascarado e a data `10/05/1992`.

**Obtido:** O cadastro foi salvo e "maria teste" (#9) apareceu na tabela com o CPF mascarado (`222.333.444-55`), a data de nascimento `10/05/1992`, 0 relatos e o botão de excluir habilitado, porque ela ainda não tem vínculos. Obs.: cadastrada com o nome em minúsculas e o e-mail `maria@exemplo.com`, diferentes dos sugeridos nos passos.

**Status:** ✅ · **Evidência:** `evidencias/p1-pessoa-cadastrada.png`

---

### P2. Tentar cadastrar uma pessoa com CPF já existente
*Cenário sugerido pelo PRD (Épico 1, nº 2). Regra: CPF único no sistema.*

**Passos**
1. Em **Pessoas**, clicar em **Cadastrar**.
2. Preencher: nome `Outra Pessoa`; CPF `222.333.444-55` (o mesmo de P1); e-mail `outra@teste.com`; uma data qualquer.
3. Clicar em **Cadastrar**.

**Esperado**
- A API responde `409`.
- O modal **continua aberto** e o erro "Este CPF já está cadastrado." aparece **embaixo do campo CPF**.
- Ao alterar o CPF, o erro some.
- Nenhuma pessoa nova aparece na tabela.

**Obtido:** Ao enviar "outra pessoa" com o CPF `222.333.444-55`, o modal continuou aberto e o campo CPF ficou em vermelho com a mensagem "Este CPF já está cadastrado." logo abaixo. Os demais campos mantiveram os valores digitados. Ao alterar o CPF para `222.333.444-54`, a mensagem de erro sumiu e o campo voltou ao estado normal. Enquanto o CPF estava duplicado, nenhuma pessoa nova foi criada: a API continuou com 7 pessoas e nenhuma "outra pessoa". Obs.: depois da correção, o cadastro foi enviado com o CPF `222.333.444-54` e "outra pessoa" foi salva como #12 (aparece na tabela dos prints de P3).

**Status:** ✅ · **Evidências:** `evidencias/p2-cpf-duplicado.png` (erro no campo) e `evidencias/p2-cpf-corrigido.png` (erro some ao alterar o CPF)

---

### P3. Campos obrigatórios e formatos inválidos
*Cenário de falha sugerido pelo PRD: dado obrigatório ausente.*

**Passos**
1. Em **Pessoas**, clicar em **Cadastrar** e, sem preencher nada, clicar em **Cadastrar**.
2. Preencher o CPF com `123456` e o e-mail com `maria@`.
3. Tentar digitar letras no CPF.

**Esperado**
- Passo 1: cada um dos 4 campos mostra a sua mensagem de obrigatório, e nenhuma requisição é enviada.
- Passo 2: "O CPF deve ter 11 dígitos." e "Por favor, digite um e-mail válido.".
- Passo 3: as letras são ignoradas.

**Obtido:** Passo 1: ao clicar em **Cadastrar** com o formulário vazio, os 4 campos ficaram em vermelho, cada um com a sua mensagem: "Por favor, digite o nome completo.", "Por favor, digite o CPF.", "Por favor, digite o e-mail." e "Por favor, selecione a data de nascimento.". O modal continuou aberto e nenhuma pessoa nova apareceu na tabela (a última continuou sendo a #12). Passo 2: com o CPF incompleto (`123.45`, já mascarado durante a digitação) e o e-mail `maria@`, apareceram "O CPF deve ter 11 dígitos." e "Por favor, digite um e-mail válido.". Os campos válidos (nome e data) não mostraram erro. Passo 3: as letras digitadas no CPF foram ignoradas e o campo ficou só com números (verificado na tela, sem print).

**Status:** ✅ · **Evidências:** `evidencias/p3-campos-obrigatorios.png` (passo 1) e `evidencias/p3-formatos-invalidos.png` (passo 2)

---

### P4. Consultar pessoas pela busca
*História de usuário 2 do Épico 1: consultar pessoas cadastradas.*

**Passos**
1. Em **Pessoas**, digitar `maria` na busca.
2. Limpar e digitar `joao` (sem acento). Se não houver nenhum João, digitar `CARLA`.
3. Limpar e digitar `22233344455` (o CPF sem máscara).
4. Digitar `pessoa inexistente`.

**Esperado**
- Passos 1 a 3: a tabela mostra só as pessoas correspondentes. A busca ignora maiúsculas e acentos, e o CPF é encontrado com ou sem máscara.
- Passo 4: a tabela mostra "Não há dados".

**Obtido:** Passo 1: `maria` filtrou a tabela para uma única linha, "maria teste" (#9). Passo 2: `joao` não trouxe resultados ("Não há dados"), porque não existe nenhum João cadastrado. Na busca alternativa, `Carla` encontrou só "Carla Mendes" (#3). `josé`, digitado em minúsculas e com acento, encontrou "Jose Teste" (#10), que está cadastrado com "J" maiúsculo e sem acento. Isso mostra que a busca ignora maiúsculas e acentos. Passo 3: `22233344455`, digitado sem máscara, encontrou "maria teste", cujo CPF aparece como `222.333.444-55`. Passo 4: `pessoa inexistente` deixou a tabela vazia com "Não há dados".

**Status:** ✅ · **Evidências:** `evidencias/p4-busca-nome.png` (passo 1), `evidencias/p4-busca-sem-resultado-joao.png`, `evidencias/p4-busca-carla.png` e `evidencias/p4-busca-acento-jose.png` (passo 2), `evidencias/p4-busca-cpf-sem-mascara.png` (passo 3) e `evidencias/p4-busca-inexistente.png` (passo 4)

---

### P5. Editar uma pessoa mantendo o CPF

**Passos**
1. Na linha de Maria Teste, clicar em ✏️ **Editar**.
2. Conferir os dados preenchidos e trocar só o e-mail para `maria.teste@teste.com`.
3. Clicar em **Confirmar**.

**Esperado**
- O modal abre com o CPF mascarado e a data `10/05/1992`.
- Salva **sem** acusar CPF duplicado (o CPF é da própria pessoa) e mostra o novo e-mail na tabela.

**Obtido:** O modal "Editar pessoa" abriu já preenchido com os dados de "maria teste": CPF mascarado `222.333.444-55`, e-mail `maria@exemplo.com` e data `10/05/1992`. Com só o e-mail trocado, ao clicar em **Confirmar** apareceu "Pessoa atualizada com sucesso.", sem erro de CPF duplicado. A tabela passou a mostrar o novo e-mail na linha #9, e o CPF e a data continuaram iguais. Obs.: o e-mail usado foi `maria.exemplo@exemplo.com`, e não `maria.teste@teste.com` como dizem os passos.

**Status:** ✅ · **Evidências:** `evidencias/p5-editar-modal.png` (modal preenchido) e `evidencias/p5-editar-salvo.png` (tabela após salvar)

---

### P6. Excluir uma pessoa sem vínculos

**Passos**
1. Cadastrar `Pessoa Descartável`, CPF `444.555.666-77`, e-mail `descartavel@teste.com`.
2. Na linha dela, clicar em 🗑️ **Excluir**.
3. Ler a confirmação e clicar em **Sim**.

**Esperado**
- A confirmação mostra o nome e avisa: "Depois de excluído, este CPF não poderá ser cadastrado novamente."
- Aparece "Pessoa excluída com sucesso." e ela some da tabela.

**Obtido:** O passo 1 foi pulado porque "Pessoa Descartável" (#11, CPF `444.555.666-77`) já estava cadastrada, com 0 relatos e o botão de excluir habilitado. Ao clicar na lixeira, abriu a confirmação "Excluir pessoa" com o texto "Tem certeza que deseja excluir Pessoa Descartável? Depois de excluído, este CPF não poderá ser cadastrado novamente." e os botões **Não** e **Sim**. Depois de clicar em **Sim**, a #11 sumiu da tabela e a página 2 ficou só com a #10 e a #12. A mensagem "Pessoa excluída com sucesso." não aparece no print, porque ela já tinha sumido quando a tela foi capturada.

**Status:** ✅ · **Evidências:** `evidencias/p6-antes.png`, `evidencias/p6-confirmacao.png` e `evidencias/p6-depois.png`

---

### P7. Recadastrar o CPF de uma pessoa excluída
*Limitação da API documentada como risco 3 do plano de design.*

**Passos**
1. Clicar em **Cadastrar** e preencher: nome `Pessoa Descartável`, CPF `444.555.666-77`, e-mail `descartavel@teste.com`, uma data qualquer.
2. Clicar em **Cadastrar**.

**Esperado**
- A API responde `500` com SQL na descrição (ver "Achados").
- O front mostra no campo CPF: "Este CPF pertence a um cadastro excluído e não pode ser reutilizado."
- **Nenhum trecho de SQL aparece na tela.**

**Obtido:** Ao enviar "Pessoa Descartável" com o CPF `444.555.666-77`, que pertence à #11 excluída em P6, o modal continuou aberto. O campo CPF ficou em vermelho com a mensagem "Este CPF pertence a um cadastro excluído e não pode ser reutilizado.". Os demais campos mantiveram os valores, nenhuma pessoa nova apareceu na tabela e nenhum trecho de SQL foi exibido na tela. Para confirmar o código, repeti a mesma requisição direto na API (`POST /people`): ela respondeu `500` com `SQLSTATE[23000] ... Duplicate entry '44455566677' for key 'people.cpf'` na descrição.

**Status:** ✅ · **Evidência:** `evidencias/p7-cpf-excluido.png`

---

### P8. Editar uma pessoa usando o CPF de outra pessoa (ativa ou excluída)
*Cenário extra, além do PRD: a regra de CPF único também vale na edição.*

**Passos**
1. Na linha de "outra pessoa" (#12, CPF `222.333.444-54`), clicar em ✏️ **Editar**.
2. Trocar o CPF para `222.333.444-55` (o de maria teste, ativa) e clicar em **Confirmar**.
3. Trocar o CPF para `444.555.666-77` (o de Pessoa Descartável, excluída em P6) e clicar em **Confirmar**.
4. Clicar em **Cancelar** e conferir a linha #12 na tabela.

**Esperado**
- Passo 2: a API responde `409`, o modal continua aberto e o campo CPF mostra "Este CPF já está cadastrado.".
- Passo 3: a API responde `500` com SQL, e o campo CPF mostra "Este CPF pertence a um cadastro excluído e não pode ser reutilizado.", sem SQL na tela.
- Passo 4: a #12 continua com o CPF `222.333.444-54`.

**Obtido:** Passo 2: com o CPF trocado para `222.333.444-55`, o modal "Editar pessoa" continuou aberto e o campo CPF ficou em vermelho com "Este CPF já está cadastrado.". Passo 3: com o CPF trocado para `444.555.666-77`, o campo mostrou "Este CPF pertence a um cadastro excluído e não pode ser reutilizado.", sem nenhum trecho de SQL na tela. Nos dois casos, os demais campos mantiveram os valores. Passo 4: a tabela continuou mostrando a #12 com `222.333.444-54`. A API confirmou que o registro não mudou (`GET /people/12`): CPF `22233344454` e `updated_at` igual ao `created_at`.

**Status:** ✅ · **Evidências:** `evidencias/p8-editar-cpf-ativo.png` (passo 2) e `evidencias/p8-editar-cpf-excluido.png` (passo 3)

---

### P9. Data de nascimento no futuro
*Cenário extra, além do PRD: regra de validação do front.*

**Passos**
1. Em **Pessoas**, clicar em **Cadastrar** e abrir o calendário do campo **Data de nascimento**.
2. Tentar escolher um dia depois de hoje.

**Esperado**
- Os dias depois de hoje aparecem desabilitados (acinzentados) e não podem ser selecionados.

**Obtido:** Com o calendário aberto em dezembro de 2026 (teste feito em 09/12/2026), os dias 1 a 9 aparecem habilitados e o dia de hoje (9) aparece destacado. Do dia 10 em diante, inclusive os dias de janeiro exibidos no fim do calendário, todos aparecem acinzentados, com fundo cinza, indicando que estão desabilitados. O atalho "Hoje" continua disponível, porque hoje não é uma data futura.

**Status:** ✅ · **Evidência:** `evidencias/p9-data-futura.png`

---

## Épico 2: Envolvimento

### E1. Vincular uma pessoa a um relato e verificar o vínculo
*Cenário sugerido pelo PRD (Épico 2, nº 1). Histórias 1 e 2 do Épico 2.*

**Passos**
1. Acessar **Relatos** e, no relato **#3**, clicar em 👥 **Envolvidos**.
2. Conferir que o painel mostra "Nenhuma pessoa vinculada a este relato".
3. Em **Vincular pessoa**, buscar `maria` no campo Pessoa e selecionar Maria Teste.
4. Selecionar o tipo **Testemunha** e clicar em **Vincular**.

**Esperado**
- Aparece "Pessoa vinculada ao relato." e Maria Teste entra na lista com CPF, e-mail e a Tag amarela **Testemunha**.
- A coluna **Envolvidos** do relato #3, na tabela atrás do painel, passa a mostrar `1`.

**Obtido:** No painel "Envolvidos no relato" do #3, ao vincular "maria teste" como Testemunha, apareceu "Pessoa vinculada ao relato.". Ela entrou na lista com a tag amarela **Testemunha**, o CPF `222.333.444-55`, o e-mail e o botão de remover. O formulário "Vincular pessoa" foi limpo para um novo vínculo. A API confirmou o vínculo (`GET /records/3/involvements`): `type: "witness"`, `person_id: 9`. Obs.: o print do painel vazio (passo 2) não foi tirado. Depois de fechar o painel, a coluna **Envolvidos** do relato #3 mostrava `1` (ver `evidencias/e2-relato-anonimo.png`).

**Status:** ✅ · **Evidências:** `evidencias/e1-vinculo-testemunha.png` e `evidencias/e2-relato-anonimo.png` (coluna Envolvidos) · **Evidência:** `evidencias/e1-vinculo-testemunha.png`

---

### E2. Relato sem relatante é identificado como anônimo
*Cenário sugerido pelo PRD (Épico 2, nº 2). História 3: ver claramente se o relato é anônimo.*

**Passos**
1. Com o painel do relato #3 aberto (só Maria como testemunha), observar o cabeçalho.
2. Fechar o painel e observar a coluna **Identificação** na tabela de Relatos.

**Esperado**
- O painel mostra a Tag **Anônimo** e o aviso "Relato anônimo: Nenhum relatante está vinculado a este relato...".
- A tabela mostra **Anônimo** no relato #3, mesmo ele tendo um envolvido: o critério é não ter relatante, e não não ter envolvidos.

**Obtido:** Passo 1 (mesmo print do E1): com só maria teste vinculada como Testemunha, o cabeçalho do painel mostra a tag **Anônimo** e o aviso "Relato anônimo: Nenhum relatante está vinculado a este relato. Ao vincular uma pessoa como relatante, ele passa a ser identificado.". A API retorna `is_anonymous: true`. Passo 2: com o painel fechado, a coluna **Identificação** mostra **Anônimo** no relato #3, mesmo com `1` envolvido na coluna **Envolvidos**. Isso confirma que o critério é não ter relatante, e não não ter envolvidos. O relato #4 reforça isso: tem 3 envolvidos e também aparece como Anônimo.

**Status:** ✅ · **Evidências:** `evidencias/e1-vinculo-testemunha.png` (passo 1) e `evidencias/e2-relato-anonimo.png` (passo 2)

---

### E3. Vincular um relatante torna o relato identificado

**Passos**
1. Em **Pessoas**, cadastrar `José Teste`, CPF `333.444.555-66`, e-mail `jose@teste.com`.
2. Em **Relatos**, abrir os **Envolvidos** do relato #3.
3. Vincular José Teste como **Relatante**.

**Esperado**
- A Tag do painel muda para **Identificado** e o aviso de anônimo some.
- A coluna **Identificação** da tabela muda para **Identificado** e a coluna **Envolvidos** passa a mostrar `2`, sem recarregar a página.

**Obtido:** O passo 1 foi pulado porque "Jose Teste" (#10, CPF `333.444.555-66`) já estava cadastrado. Depois de vincular Jose Teste como **Relatante** no relato #3, a tag do painel mudou de Anônimo para **Identificado** (verde) e o aviso "Relato anônimo" sumiu. A lista mostra maria teste (**Testemunha**, amarela) e Jose Teste (**Relatante**, azul). Ainda com o painel aberto, a tabela ao fundo já mostrava **Identificado** no #3, sem recarregar a página. Com o painel fechado, o #3 aparece como **Identificado** e com `2` na coluna **Envolvidos**.

**Status:** ✅ · **Evidências:** `evidencias/e3-relato-identificado.png` (painel) e `evidencias/e3-tabela-identificado.png` (tabela)

---

### E4. Uma pessoa só aparece uma vez por relato
*Regra 1 do Épico 2.*

**Passos**
1. No painel do relato #3, abrir o campo **Pessoa** do formulário de vínculo.

**Esperado**
- Maria Teste e José Teste aparecem **desabilitados**, com "(já vinculada)", e não podem ser selecionados.

**Obtido:** Ao abrir o campo **Pessoa** no painel do relato #3, a lista mostra as 7 pessoas ativas, com nome e CPF mascarado. "maria teste · 222.333.444-55 (já vinculada)" e "Jose Teste · 333.444.555-66 (já vinculada)" aparecem acinzentadas, ou seja, desabilitadas. As demais (Ana Silva, Bruno Costa, Carla Mendes, teste e outra pessoa) aparecem normais e selecionáveis. A Pessoa Descartável, excluída em P6, não aparece na lista.

**Status:** ✅ · **Evidência:** `evidencias/e4-pessoa-ja-vinculada.png`

---

### E5. Dado obrigatório ausente no vínculo
*Cenário de falha sugerido pelo PRD (Épico 2, nº 3).*

**Passos**
1. No painel do relato #3, clicar em **Vincular** sem preencher nada.
2. Selecionar só uma pessoa e clicar em **Vincular** de novo.

**Esperado**
- Passo 1: "Por favor, selecione uma pessoa." e "Por favor, selecione o tipo de envolvimento.".
- Passo 2: só a mensagem do tipo.
- Nenhuma requisição é enviada à API.

**Obtido:** Passo 1: ao clicar em **Vincular** com o formulário vazio, os dois campos ficaram em vermelho, com "Por favor, selecione uma pessoa." e "Por favor, selecione o tipo de envolvimento.". Passo 2: com só "Ana Silva · 123.456.789-01" selecionada, o erro do campo Pessoa sumiu e ficou apenas "Por favor, selecione o tipo de envolvimento.". Nos dois passos, a lista de envolvidos continuou com 2 pessoas e nenhum vínculo foi criado. A API confirma: o relato #3 continua com 2 envolvidos.

**Status:** ✅ · **Evidências:** `evidencias/e5-vinculo-vazio.png` (passo 1) e `evidencias/e5-vinculo-sem-tipo.png` (passo 2)

---

### E6. Remover o relatante volta o relato para anônimo

**Passos**
1. No painel do relato #3, clicar em 🗑️ na linha de José Teste.
2. Ler a confirmação e clicar em **Remover**.

**Esperado**
- A confirmação diz "Remover José Teste como relatante deste relato? Esta pessoa não poderá ser vinculada novamente a este relato."
- Depois de remover: a mensagem "Vínculo removido.", José sai da lista, a Tag volta para **Anônimo** e a tabela mostra **Anônimo** com `1` envolvido.

**Obtido:** Ao clicar na lixeira de Jose Teste, abriu a confirmação "Remover vínculo" com o texto "Remover Jose Teste como relatante deste relato? Esta pessoa não poderá ser vinculada novamente a este relato." e os botões **Cancelar** e **Remover**. Depois de clicar em **Remover**, apareceu "Vínculo removido.". Jose saiu da lista, ficando só maria teste (**Testemunha**). A tag do painel voltou para **Anônimo** e o aviso "Relato anônimo" reapareceu. A tabela ao fundo também passou a mostrar **Anônimo** no #3, sem recarregar a página. Com o painel fechado, a tabela mostra o #3 como **Anônimo** e com `1` na coluna **Envolvidos**. A API confirma: 1 envolvido e `is_anonymous: true`.

**Status:** ✅ · **Evidências:** `evidencias/e6-confirmacao.png`, `evidencias/e6-relatante-removido.png` e `evidencias/e6-tabela-anonimo.png`

---

### E7. Vincular de novo uma pessoa removida do mesmo relato
*Cenário de falha: vínculo inválido. Limitação da API documentada como risco 3.*

**Passos**
1. No painel do relato #3, selecionar José Teste (agora habilitado) e o tipo **Testemunha**.
2. Clicar em **Vincular**.

**Esperado**
- A API responde `500` com SQL na descrição (ver "Achados").
- O front mostra a notificação "Esta pessoa já foi vinculada a este relato e o vínculo foi removido. Não é possível vinculá-la novamente."
- **Nenhum trecho de SQL aparece na tela.** A lista não muda.

**Obtido:** Jose Teste apareceu de novo como opção habilitada no campo **Pessoa**. Com ele e o tipo **Testemunha** selecionados, ao clicar em **Vincular** apareceu a notificação "Algo deu errado!" com "Esta pessoa já foi vinculada a este relato e o vínculo foi removido. Não é possível vinculá-la novamente.". Nenhum trecho de SQL apareceu na tela. A lista continuou só com maria teste (**Testemunha**) e o relato continuou **Anônimo**. Os campos do formulário mantiveram os valores selecionados. Para confirmar o código, repeti a mesma requisição direto na API (`POST /records/3/involvements` com `person_id: 10`): ela respondeu `500` com `SQLSTATE[23000] ... Duplicate entry '3-10' for key 'involvements.record_id'`.

**Status:** ✅ · **Evidência:** `evidencias/e7-revinculo-bloqueado.png`

---

### E8. Pessoa vinculada não pode ser excluída
*Decisão do plano de design (risco 2): evita vínculos órfãos.*

**Passos**
1. Acessar **Pessoas**.
2. Passar o mouse sobre o 🗑️ de Maria Teste, que está vinculada ao relato #3.
3. Comparar com o 🗑️ de José Teste, que não tem mais vínculos.

**Esperado**
- O 🗑️ de Maria fica desabilitado, com o tooltip "Vinculada a 1 relato. Remova os vínculos antes de excluir."
- O de José fica habilitado.
- A coluna **Relatos** mostra `1` para Maria e `0` para José.

**Obtido:** Na página 1, a lixeira de "maria teste" (#9) aparece acinzentada, ou seja, desabilitada, e a coluna **Relatos** mostra `1`. O mesmo acontece com Ana, Bruno, Carla e teste, que também têm relatos. Na página 2, "Jose Teste" (#10) mostra `0` relatos e a lixeira habilitada, porque o vínculo dele com o #3 foi removido em E6. A "outra pessoa" (#12) também mostra `0` relatos e a lixeira habilitada. Com o mouse sobre a lixeira de maria teste, aparece o tooltip "Vinculada a 1 relato. Remova os vínculos antes de excluir.". Com o mouse sobre a lixeira de Jose Teste, aparece só o tooltip "Excluir", porque o botão está habilitado.

**Status:** ✅ · **Evidências:** `evidencias/e8-exclusao-bloqueada.png` (página 1) e `evidencias/e8-jose-sem-vinculos.png` (página 2)

---

## Extras

### X1. Dashboard com indicadores

**Passos**
1. Acessar **Dashboard**.
2. Comparar os números com as telas de Relatos e Pessoas.

**Esperado**
- "Relatos" é igual ao número de linhas em Relatos.
- "Relatos anônimos" é igual à quantidade de Tags Anônimo, com o percentual correto.
- "Pessoas cadastradas" é igual ao número de linhas em Pessoas.
- O gráfico "Envolvimentos por tipo" mostra os 4 tipos, com a soma igual ao "N no total".
- A lista "Relatos anônimos" contém o relato #3.

**Obtido:** O Dashboard mostra **Relatos 4**, **Relatos anônimos 3 (75%)**, **Pessoas cadastradas 7** e **Pessoas envolvidas em relatos 5**. O gráfico "Envolvimentos por tipo" mostra Relatante 2, Testemunha 3, Vítima 1 e Denunciado 2, com "8 no total" (2 + 3 + 1 + 2 = 8). A lista "Relatos anônimos" traz #2, #3 e #4. Todos os números batem com a API (`GET /records`, `GET /people` e `GET /records/{id}/involvements` de cada relato): 4 relatos, anônimos #2, #3 e #4, 7 pessoas, 8 envolvimentos com a mesma divisão por tipo e 5 pessoas distintas envolvidas (#1, #2, #3, #7 e #9). Também batem com as telas de Relatos (3 tags Anônimo em 4 linhas) e de Pessoas (5 + 2 linhas).

**Status:** ✅ · **Evidência:** `evidencias/x1-dashboard.png`

---

### X2. Filtro de relatos anônimos e identificados

**Passos**
1. Em **Relatos**, clicar no ícone de filtro da coluna **Identificação**.
2. Marcar **Anônimos** e clicar em **OK**. Depois, trocar para **Identificados**.

**Esperado**
- Com **Anônimos**, só aparecem relatos com a Tag Anônimo.
- Com **Identificados**, só os com a Tag Identificado.
- Ao limpar o filtro, todos voltam.

**Obtido:** O ícone de filtro da coluna **Identificação** abre um menu com as opções **Anônimos** e **Identificados** e os botões **Resetar** e **OK**. Com **Anônimos** marcado, a tabela passou a mostrar só #2, #3 e #4, todos com a tag Anônimo, e o ícone de filtro ficou azul, indicando filtro ativo. Com só **Identificados** marcado, a tabela passou a mostrar apenas o #1, com a tag Identificado e 3 envolvidos. Ao resetar, as duas opções ficaram desmarcadas, o ícone de filtro voltou a ficar cinza e os 4 relatos (#1 a #4) voltaram a aparecer.

**Status:** ✅ · **Evidências:** `evidencias/x2-filtro-menu.png` (menu do filtro) `evidencias/x2-filtro-anonimos.png` (só anônimos), `evidencias/x2-filtro-identificados.png` (só identificados) e `evidencias/x2-filtro-resetado.png` (filtro limpo)

---

### X3. Relatos de uma pessoa

**Passos**
1. Em **Pessoas**, clicar em 📄 **Relatos da pessoa** na linha de Maria Teste.
2. Repetir para José Teste.

**Esperado**
- Maria: o painel mostra os dados dela e "Envolvida em 1 relato", com o relato #3, a Tag **Testemunha**, o status e a Tag de anonimato.
- José: "Envolvida em 0 relatos" e a mensagem explicando como vincular.

**Obtido:** Maria: o painel "Relatos da pessoa" mostra o nome "maria teste", o CPF `222.333.444-55`, o e-mail `maria.exemplo@exemplo.com` e o nascimento `10/05/1992`. Logo abaixo aparece "Envolvida em 1 relato", com o item "#3 Descumprimento de norma de segurança", o status "Resolvido", a tag **Anônimo** e, à direita, a tag amarela **Testemunha**. José: o painel mostra os dados de "Jose Teste" e "Envolvida em 0 relatos", com a mensagem "Esta pessoa não está vinculada a nenhum relato. Para vincular, use o botão Envolvidos na tela de Relatos.". O vínculo dele com o #3, removido em E6, não aparece.

**Status:** ✅ · **Evidências:** `evidencias/x3-relatos-da-pessoa.png` (Maria) e `evidencias/x3-pessoa-sem-relatos.png` (José)

---

### X4. Dashboard reflete alterações nos vínculos
*Cenário extra: os indicadores acompanham mudanças feitas em outras telas.*

**Estado antes (de X1):** Relatos 4 · Anônimos 3 (75%) · Pessoas 7 · Envolvidas 5 · Relatante 2, Testemunha 3, Vítima 1, Denunciado 2 (8 no total) · lista: #2, #3, #4.

**Passos**
1. Em **Relatos**, abrir os **Envolvidos** do relato **#2** (hoje anônimo, só com Carla como testemunha).
2. Vincular **maria teste** como **Relatante**.
3. Acessar **Dashboard**, sem recarregar a página.

**Esperado**
- **Relatos anônimos** cai para **2 (50%)**.
- **Pessoas envolvidas** continua **5**, porque Maria já estava envolvida no #3.
- No gráfico, **Relatante** passa para **3** e o total para **9 no total**.
- A lista "Relatos anônimos" deixa de ter o #2 e fica com #3 e #4.

**Obtido:** Depois de vincular maria teste como **Relatante** no #2, o painel mudou para **Identificado**, com Carla Mendes (**Testemunha**) e maria teste (**Relatante**), e a tabela ao fundo também passou a mostrar o #2 como Identificado. No Dashboard, aberto sem recarregar a página: **Relatos 4**, **Relatos anônimos 2 (50%)**, **Pessoas cadastradas 7** e **Pessoas envolvidas 5**. O gráfico mostra Relatante 3, Testemunha 3, Vítima 1 e Denunciado 2, com "9 no total". A lista "Relatos anônimos" ficou só com #3 e #4. Todos os valores esperados conferem.

**Status:** ✅ · **Evidências:** `evidencias/x4-vinculo-relatante-2.png` (vínculo) e `evidencias/x4-dashboard-atualizado.png` (Dashboard)

---

### X5. Pessoa envolvida em mais de um relato, com papéis diferentes
*Cenário extra: depende de X4, em que Maria passa a ser relatante do #2 e continua testemunha do #3.*

**Passos**
1. Em **Pessoas**, conferir a coluna **Relatos** de maria teste e passar o mouse no 🗑️ dela.
2. Clicar em 📄 **Relatos da pessoa** na linha dela.

**Esperado**
- A coluna **Relatos** mostra `2`, e o tooltip diz "Vinculada a 2 relatos. Remova os vínculos antes de excluir.".
- O painel mostra "Envolvida em 2 relatos":
  - #2 com a Tag **Relatante** e a Tag **Identificado**;
  - #3 com a Tag **Testemunha** e a Tag **Anônimo**.
- Cada relato mostra o papel e o anonimato corretos, ou seja, o papel dela num relato não afeta o outro.

**Obtido:** Em **Pessoas**, o tooltip do 🗑️ desabilitado de maria teste diz "Vinculada a 2 relatos. Remova os vínculos antes de excluir.", no plural, e a coluna **Relatos** mostra `2`, parcialmente coberta pelo tooltip. O painel "Relatos da pessoa" mostra "Envolvida em 2 relatos":
- **#2** "Acesso não autorizado a sistema interno", com o status Investigação em andamento, a Tag **Identificado** e a Tag azul **Relatante**;
- **#3** "Descumprimento de norma de segurança", com o status Resolvido, a Tag **Anônimo** e a Tag amarela **Testemunha**.

Cada relato mostra o papel e o anonimato próprios: ser relatante no #2 não torna o #3 identificado.

**Status:** ✅ · **Evidências:** `evidencias/x5-maria-dois-relatos.png` (painel) e `evidencias/x5-tooltip-dois-relatos.png` (tooltip)

---

## Testes automatizados

Além dos cenários manuais, as regras de transformação e tradução têm testes unitários (Vitest):

```bash
docker compose exec frontend pnpm test
```

| Arquivo | Cobre |
|---|---|
| `person/cpf.test.ts` | Máscara progressiva, normalização e validação de 11 dígitos |
| `person/birth-date.test.ts` | Conversão `YYYY-MM-DD` ↔ `DD/MM/YYYY` sem deslocar o dia por fuso |
| `person/person-form.test.ts` | Formulário ↔ corpo da API |
| `person/filter-people.test.ts` | Busca por nome, e-mail e CPF, ignorando acentos |
| `person/person-errors.test.ts` | Erros do campo CPF (409 e 500 de CPF excluído) |
| `involvement/build-involvement-index.test.ts` | Índice por relato e por pessoa, incluindo `person: null` |
| `involvement/dashboard-stats.test.ts` | Indicadores do Dashboard, incluindo sistema vazio |
| `involvement/involvement-errors.test.ts` | Erros do vínculo (409 e 500 de vínculo removido) |
| `@shared/error-messages.test.ts` | Tradução das mensagens da API e ocultação de SQL |
| `@shared/service.helper.test.ts` | Tratamento de erros (teste original, ajustado) |

Resultado (09/12/2026): **10 arquivos, 65 testes passando**. Também passam `pnpm lint` (sem erros), `tsc --noEmit -p tsconfig.app.json` (sem erros) e `pnpm build`.

---

## Achados

Comportamentos encontrados durante o planejamento e a implementação. Os do back-end foram contornados no front, porque `server/` não pode ser alterado.

### 1. A API devolve erro 500 com SQL exposto em dois casos (back-end)

Os índices únicos do banco (`people.cpf` e `involvements.record_id + person_id`) incluem registros excluídos (*soft delete*), mas a checagem da API ignora esses registros. Resultado:

| Ação | Esperado | Retornado pela API |
|---|---|---|
| Cadastrar o CPF de uma pessoa excluída | `409` ou permitir | `500` com `SQLSTATE[23000] ... Duplicate entry '...' for key 'people.cpf'` e a query completa |
| Vincular de novo uma pessoa removida do mesmo relato | `409` ou permitir | `500` com `SQLSTATE[23000] ... Duplicate entry '3-6' for key 'involvements.record_id'` e a query completa |

**Impactos:** expõe a estrutura do banco ao cliente; o tipo de um vínculo não pode ser trocado (remover e vincular de novo falha); um CPF excluído não pode mais ser usado.

**No front:** o erro é traduzido para uma mensagem clara e o SQL nunca é exibido (cenários P7, P8 e E7). As confirmações de exclusão avisam antes.

**Sugestão para o back-end:** checar duplicidade incluindo registros excluídos (`withTrashed()`) e restaurar o registro em vez de inserir um novo, ou trocar o índice único por um que considere `deleted_at`. Também: não devolver a mensagem da exceção em produção.

### 2. Excluir uma pessoa deixa vínculos órfãos (back-end)

Excluir uma pessoa não remove os vínculos dela: eles continuam com `person: null`. Se a pessoa era a relatante, o relato continua `is_anonymous: false`, ou seja, "identificado" por alguém que não existe mais.

**No front:** a exclusão é bloqueada enquanto a pessoa tiver vínculos (cenário E8). O painel de envolvidos mostra "Pessoa removida" para dados que já estejam nesse estado.

### 3. `pnpm build` falhava no projeto original (front-end)

`service.helper.test.ts` tinha 4 erros de tipo (o mock do `App` do Ant Design estava incompleto), e o `tsc -b` do build falhava. O `pnpm lint:tsc` não detectava, porque roda sobre um `tsconfig.json` que só referencia os outros (`"files": []`).

**Correção:** ajustada a tipagem do mock, sem mudar as asserções (commit `6c7e651`).

### 4. `GET /records` não informa se o relato é anônimo (back-end, desempenho)

Para mostrar a coluna de anonimato, o front faz 1 chamada mais 1 por relato. É aceitável no volume atual, mas não escala. **Sugestão:** incluir `is_anonymous` na listagem de relatos.
