# Teste Técnico: Backend para E-commerce com Supabase

Este repositório contém a solução para o teste técnico de Desenvolvedor Júnior/Estagiário, focado na construção de um backend robusto, seguro e automatizado para um sistema de e-commerce utilizando a plataforma Supabase.

## 📜 Índice

- [Visão Geral do Projeto](#-visão-geral-do-projeto)
- [Funcionalidades Implementadas](#-funcionalidades-implementadas)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Configuração do Ambiente](#-configuração-do-ambiente)
- [Arquitetura e Decisões de Implementação](#-arquitetura-e-decisões-de-implementação)
  - [1. Estrutura do Banco de Dados](#1-estrutura-do-banco-de-dados)
  - [2. Segurança com Row-Level Security (RLS)](#2-segurança-com-row-level-security-rls)
  - [3. Automação com Funções e Gatilhos (Triggers)](#3-automação-com-funções-e-gatilhos-triggers)
  - [4. Otimização de Consultas com Views](#4-otimização-de-consultas-com-views)
  - [5. Edge Functions para Tarefas Assíncronas](#5-edge-functions-para-tarefas-assíncronas)

---

## 🔭 Visão Geral do Projeto

O objetivo foi desenvolver a infraestrutura de backend de um e-commerce, abordando desde a modelagem de dados até a automação de processos críticos. A solução utiliza os recursos nativos do Supabase para garantir segurança, desempenho e escalabilidade, seguindo as melhores práticas de desenvolvimento.

---

## ✨ Funcionalidades Implementadas

-   [x] **Gerenciamento de Tabelas**: Estrutura para Clientes (`users`), `products`, `orders` e `order_items`.
-   [x] **Segurança Robusta**: Implementação de políticas de Row-Level Security (RLS) para garantir o acesso seguro aos dados.
-   [x] **Automação no Banco de Dados**: Funções e Gatilhos (Triggers) em PostgreSQL para processos automáticos.
-   [x] **Consultas Otimizadas**: Criação de Views para simplificar e agilizar a leitura de dados agregados.
-   [x] **Processos Assíncronos**: Uso de Edge Functions para tarefas como envio de e-mails e exportação de dados, sem impactar a performance da API principal.
-   [x] **Validação de Dados**: Uso do zod para validação de inputs de dados do usuário.
-   [x] **Lista de Rotas**: Rotas documentadas em _./backend/client.http_.
-   [x] **Conteiners**: Uso de Docker e Docker Composer.

---

## 🛠️ Tecnologias Utilizadas

-   **Backend & Banco de Dados**:
    -   [**Supabase**](https://supabase.com/): Plataforma principal, utilizando:
        -   **PostgreSQL**: Banco de dados relacional.
        -   **Auth**: Gerenciamento de autenticação e usuários.
        -   **Edge Functions**: Lógica serverless em Deno/TypeScript.
        -   **Vault**: Armazenamento seguro de segredos.
-   **Aplicação (se aplicável)**:
    -   [**NestJS**](https://nestjs.com/): Framework Node.js para a camada de API.
    -   [**Prisma**](https://www.prisma.io/): ORM para interação com o banco de dados.
-   **Outros Serviços**:
    -   [**Resend**](https://resend.com/): API para envio de e-mails transacionais.

---

## ⚙️ Configuração do Ambiente

Siga os passos abaixo para configurar e rodar o projeto localmente.

### Pré-requisitos

-   Node.js (v18+)
-   npm ou yarn
-   Conta no Supabase

### Passos

1.  **Configure as variáveis de ambiente:**
    Crie um arquivo `.env` na raiz do projeto, baseado no `.env.example`. Preencha com as suas chaves do Supabase e outros serviços.
    ```env
    # URL do seu projeto Supabase
    SUPABASE_URL=https://<SEU-ID-DE-PROJETO>.supabase.co

    # Chave de serviço (segura, para backend)
    SUPABASE_SERVICE_ROLE_KEY=<SUA-CHAVE-SERVICE-ROLE>

    # URL de conexão direta com o banco (para migrações do Prisma)
    DATABASE_URL="postgresql://postgres:[SUA-SENHA]@db.[...].supabase.co:5432/postgres"

    # URL do pooler de conexão (para a aplicação em execução)
    POOLER_URL="postgresql://postgres:[SUA-SENHA]@aws-0-[...][.pooler.supabase.com:6543/postgres](https://.pooler.supabase.com:6543/postgres)"

    ```

2.  **Salve a chave `SUPABASE_ANON_KEY` no Supabase Vault:**
    Isso é necessário para que os gatilhos do banco de dados possam invocar a Edge Function de forma segura.
    -   Vá para `Project Settings > Vault`.
    -   Crie um novo segredo com o nome `SUPABASE_ANON_KEY` e cole sua chave `anon`.

3.  **Rodar projeto:**
    Este comando irá fazer tudo para você.
    ```bash
    chmod +x init.sh; ./init.sh
    ```

6.  **Inicie a aplicação:**
    ```bash
    npm run prod
    ```

---

## 🏛️ Arquitetura e Decisões de Implementação

Esta seção detalha as escolhas técnicas feitas para cada requisito do teste.

### 1. Estrutura do Banco de Dados

A modelagem dos dados foi projetada para ser relacional e íntegra:
-   **`users`**: Armazena informações dos clientes e vendedores. O ID está vinculado ao `auth.users` do Supabase.
-   **`products`**: Contém os produtos. Possui uma chave estrangeira `user_id` que representa o vendedor do produto.
-   **`orders`**: Registra os pedidos, com uma chave estrangeira `user_id` para o cliente que fez a compra.
-   **`order_items`**: Tabela pivot que liga `orders` e `products`, detalhando os itens de cada pedido.

Esta estrutura garante a integridade referencial, evitando dados órfãos.

### 2. Segurança com Row-Level Security (RLS)

A RLS foi a estratégia central de segurança, garantindo que as regras de acesso sejam aplicadas diretamente no banco de dados, independentemente de como os dados são acessados.

As principais políticas implementadas foram:
-   **Usuários**: Podem ver e editar apenas seus próprios perfis.
-   **Produtos**: Qualquer pessoa (autenticada ou não) pode visualizar os produtos, mas apenas o vendedor (`owner`) pode criar, editar ou deletar seus próprios produtos.
-   **Pedidos**: Clientes podem criar e visualizar apenas seus próprios pedidos. Vendedores podem visualizar os pedidos que contêm pelo menos um de seus produtos.

Essa abordagem cria um sistema seguro por padrão, onde o acesso precisa ser explicitamente concedido.

### 3. Automação com Funções e Gatilhos (Triggers)

Para manter a consistência dos dados e automatizar processos, foram criadas as seguintes funções no PostgreSQL:
-   **`update_order_total()`**: Uma função que calcula o total de um pedido somando `quantidade * preço_unitario` de todos os itens. Ela é disparada (`TRIGGER`) automaticamente sempre que um item é **inserido, atualizado ou deletado** da tabela `order_items`, garantindo que o campo `total` na tabela `orders` esteja sempre correto.
-   **`trigger_set_timestamp()`**: Atualiza automaticamente a coluna `updated_at` da tabela `orders` sempre que um pedido é modificado.

### 4. Otimização de Consultas com Views

Para simplificar as consultas que a aplicação faria, foi criada uma `VIEW` chamada `order_summary_view`. Esta view desnormaliza os dados, unindo informações das tabelas `orders`, `users` e `order_items` para fornecer um resumo completo de um pedido em uma única consulta, melhorando o desempenho e a clareza do código da aplicação.

### 5. Edge Functions para Tarefas Assíncronas

Para tarefas que podem demorar ou que dependem de serviços externos, uma Edge Function foi implementada para não bloquear a experiência do usuário.

-   **Função `send-confirmation-email`**:
    -   **Gatilho**: É invocada por um webhook de banco de dados (`handle_order_closed`) sempre que o status de um pedido é atualizado para `closed`.
    -   **Lógica**:
        1.  Recebe os dados do pedido.
        2.  Busca os itens do pedido na `order_summary_view`.
        3.  **Gera um arquivo CSV** com os detalhes dos produtos.
        4.  **Envia um e-mail** de confirmação para o cliente via Resend, com o CSV anexado.
        5.  **Atualiza o status** do pedido para `done`, finalizando o fluxo.

Essa abordagem assíncrona é ideal para processos que podem falhar (como o envio de um e-mail), permitindo um tratamento de erro isolado sem afetar a transação principal do pedido.