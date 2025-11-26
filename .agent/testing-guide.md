# 🧪 Guia de Teste - Simulação Completa E4 Planner

Este guia detalha como realizar uma simulação completa do fluxo de planejamento financeiro no E4 Planner.

## 📋 Pré-requisitos

1. O servidor deve estar rodando (`pnpm dev`)
2. O navegador deve estar aberto em `http://localhost:5173`
3. O usuário deve estar logado no sistema

## 🔄 Fluxo de Teste Completo

### 1️⃣ **Controle Operacional** (Custos Fixos)

**Objetivo:** Definir todos os custos fixos da operação.

**Passo a passo:**
1. No menu lateral, clique em **"Controle Operacional"**
2. Você verá 5 KPI cards no topo mostrando:
   - Custos Fixos Mensais
   - Custos Fixos Anuais
   - Custo Fixo / Pedido
   - Custo Fixo / Receita
   - Custo Equipe / Total

3. **Aba "Custos Operacionais"** (já deve estar selecionada):
   - **Custos Fixos Mensais:** Verifique os custos pré-preenchidos (Aluguel, Internet, Contabilidade, etc.)
   - **Ferramentas / Software:** Shopify, Klaviyo, etc.
   - **Equipe:** Salários + encargos (João Silva, Maria Souza)
   - **Infraestrutura:** Hospedagem, etc.

4. **Teste de Adição:**
   - Clique em "+ Adicionar Custo Fixo"
   - Digite um nome (ex: "Marketing de Conteúdo")
   - Digite um valor (ex: 1500)
   - Note que o valor total é recalculado automaticamente

5. **Teste de Edição:**
   - Clique em qualquer campo de valor
   - Altere o valor
   - Note que os KPIs no topo são atualizados instantaneamente

6. **Aba "Custos Variáveis & Taxas":**
   - Clique na aba "Custos Variáveis & Taxas"
   - Verifique as taxas pré-preenchidas:
     - Imposto (Simples Nacional): 6.0%
     - Taxa Cartão de Crédito: 3.5%
     - Antecipação: 1.5%
     - Taxa Plataforma: 2.0%
   - Edite qualquer taxa e veja o total atualizar

7. Clique em **"Salvar Alterações"** (botão no topo direito)
   - Uma mensagem de sucesso deve aparecer

---

### 2️⃣ **Planejamento** (Metas e Projeções)

**Objetivo:** Definir a meta de receita e os parâmetros do negócio.

**Passo a passo:**
1. No menu lateral, clique em **"Planejamento"**
2. Preencha os campos (já devem vir preenchidos):
   - **Meta de Receita:** R$ 100.000,00
   - **Taxa de Conversão:** 1,5%
   - **Ticket Médio:** R$ 150,00
   - **CMV (Custo do Produto):** R$ 60,00
   - **%  Marketing (Ads):** 20%

3. Clique em **"Calcular Planejamento"**
4. Verifique os resultados:
   - **Pedidos Necessários**
   - **Visitantes Necessários**
   - **Receita Líquida**
   - **Margem de Contribuição**

---

### 3️⃣ **Break Even** (Ponto de Equilíbrio)

**Objetivo:** Calcular quanto é necessário faturar para cobrir todos os custos.

**Passo a passo:**
1. No menu lateral, clique em **"Break Even"**
2. O dashboard deve exibir automaticamente:
   - **4 Cards de Resultado:**
     - **Faturamento Necessário:** Quanto você precisa faturar para não ter prejuízo
     - **Pedidos Necessários:** Quantos pedidos são necessários
     - **Margem de Contribuição:** Quanto sobra de cada venda após custos variáveis
     - **Margem de Segurança:** % de folga entre sua meta e o break even

3. **Seção "Custos Variáveis":**
   - **CMV (Custo do Produto):** Barra de progresso mostrando % sobre a receita
   - **Marketing:** % de investimento em Ads
   - **Taxas:** Impostos, cartões, etc.

4. **Seção "Análise":**
   - Leia os insights sobre sua margem de segurança
   - Se a margem estiver baixa (<20%), um alerta será exibido

5. **Teste de Navegação:**
   - Clique em "Ajustar Custos Operacionais" (deve levá-lo de volta ao Controle Operacional)

---

### 4️⃣ **Dashboard Principal** (Visão Geral)

**Objetivo:** Acompanhar o desempenho geral do negócio.

**Passo a passo:**
1. No menu lateral, clique em **"Dashboard"**
2. Verifique o **Banner de Metas** no topo:
   - Quanto falta para bater a meta
   - Dias restantes
   - Barra de progresso animada
   - Status: "NO RITMO" ou "ACELERAR"

3. **KPI Cards:**
   - **Receita Total**
   - **Pedidos**
   - **Ticket Médio**
   - **Lucro Líquido**
   - Note os indicadores de tendência (setas verdes/vermelhas)

4. **Gráficos:**
   - **Receita ao Longo do Tempo**
   - **Distribuição de Custos**

---

### 5️⃣ **Controle de Metas** (Acompanhamento Mensal)

**Objetivo:** Monitorar o progresso real vs. planejado.

**Passo a passo:**
1. No menu lateral, clique em **"Controle de Metas"**
2. **Tabela Anual:**
   - Verifique a tabela com todos os meses do ano
   - Note o **mês atual** destacado (borda lateral colorida)
   - Compare **Planejado vs. Real** em cada mês
   - Veja o **rodapé com totais**

3. **Controle de Itens:**
   - Acompanhe métricas mensais detalhadas

---

## ✅ Checklist de Validação

Use este checklist para garantir que tudo está funcionando:

- [ ] **Dados Iniciais Carregados:** Ao abrir o app pela primeira vez, os dados de exemplo estão preenchidos
- [ ] **Persistência:** Ao recarregar a página (F5), os dados editados permanecem
- [ ] **Cálculos Automáticos:** Ao alterar custos ou metas, os KPIs são recalculados
- [ ] **Navegação:** Todos os botões de navegação entre telas funcionam
- [ ] **Visuais Premium:** Gradientes, animações e hover effects funcionando
- [ ] **Responsividade:** Testado em diferentes tamanhos de tela (desktop, tablet)
- [ ] **Dark Mode:** (Se implementado) Alterna corretamente entre light/dark
- [ ] **Toasts de Confirmação:** Mensagens de sucesso aparecem ao salvar

---

## 🐛 Problemas Comuns e Soluções

### Problema: "Dados não aparecem preenchidos"
**Solução:** Limpe o localStorage:
```javascript
// No console do navegador:
localStorage.clear();
location.reload();
```

### Problema: "KPIs não atualizam ao editar"
**Solução:** Verifique se o `useEffect` de persistência está funcionando. Os dados devem ser salvos automaticamente.

### Problema: "Erro ao calcular Break Even"
**Solução:** Certifique-se de que os custos operacionais e as taxas estão preenchidos corretamente.

---

## 📊 Cenários de Teste Sugeridos

### Cenário 1: **Startup Enxuta (Low Burn)**
- Custos Fixos: R$ 5.000/mês
- Meta de Receita: R$ 30.000/mês
- Ticket Médio: R$ 100
- **Esperado:** Margem de Segurança Alta (>40%)

### Cenário 2: **E-commerce em Crescimento**
- Custos Fixos: R$ 25.000/mês
- Meta de Receita: R$ 150.000/mês
- Ticket Médio: R$ 200
- **Esperado:** Margem de Segurança Moderada (20-30%)

### Cenário 3: **Operação Pesada (High Burn)**
- Custos Fixos: R$ 50.000/mês
- Meta de Receita: R$ 120.000/mês
- Ticket Médio: R$ 150
- **Esperado:** Alerta de Margem Baixa (<20%)

---

## 🎯 Próximos Passos

Após validar o fluxo completo:
1. **Integração com Backend:** Conectar com Supabase para persistência real
2. **Importação de Dados:** Implementar integração com Shopify, Meta Ads, etc.
3. **Relatórios Avançados:** Gráficos de tendência, análise de cohort
4. **Alertas Inteligentes:** Notificações quando o desempenho estiver fora do esperado

---

**Desenvolvido com ❤️ para o E4 Planner**
