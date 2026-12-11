# SEBO Online · Plataforma de Troca de Livros

Projeto da disciplina de **Web 2**: uma comunidade para trocar livros usados. Cada pessoa monta a sua estante, guarda na lista de desejos os livros que quer conseguir e combina a troca com o dono pelo chat em tempo real.

O front-end, a API e o banco sobem juntos com um único `docker-compose`. As versões separadas, de quando o projeto começou, estão em [book-exchange-frontend](https://github.com/ViniciusAdati/book-exchange-frontend) e [book-exchange-api](https://github.com/ViniciusAdati/book-exchange-api).

![Página inicial](assets/02-inicio.png)

## Telas

| Minha estante | Lista de desejos |
|:---:|:---:|
| ![Minha estante](assets/03-minha-estante.png) | ![Lista de desejos](assets/04-lista-de-desejos.png) |
| **Buscar livro para adicionar** | **Detalhes da cópia** |
| ![Adicionar livro](assets/05-adicionar-livro.png) | ![Detalhes da cópia](assets/06-detalhes-da-copia.png) |
| **Perfil público** | **Chat da negociação** |
| ![Perfil](assets/07-perfil.png) | ![Chat](assets/08-chat.png) |
| **Conversas** | **Configurações** |
| ![Conversas](assets/09-conversas.png) | ![Configurações](assets/10-configuracoes.png) |

## Funcionalidades

- **Conta:** cadastro e login com JWT (senha com bcrypt). As páginas internas exigem login e, depois de entrar, você volta para onde estava.
- **Página inicial:** números da sua conta vindos do banco (livros disponíveis, estante, lista de desejos e conversas), livros adicionados recentemente e membros da comunidade.
- **Minha estante:** busca o livro pelo título, autor ou ISBN (Google Books, com a Open Library como alternativa quando o Google atinge o limite), escolhe a edição, informa estado, valor e descrição, e pode remover depois.
- **Lista de desejos:** coração nos livros de outras pessoas e uma página só com os favoritos.
- **Perfil público:** cidade, data de cadastro e livros disponíveis de cada membro.
- **Chat em tempo real (Socket.io):** conversas em andamento com a última mensagem, histórico salvo e notificação de mensagem nova.
- **Configurações:** editar nome, cidade e estado.
- Avisos na tela no lugar dos `alert()` do navegador.

### Segurança

- O socket do chat se autentica com o mesmo token JWT da API: o remetente das mensagens vem do token, não do navegador.
- Só quem participa de uma conversa consegue ler o histórico ou entrar na sala.
- A chave do JWT vem da variável `JWT_SECRET`.

## Arquitetura

```
front/Projeto-Livraria-frontend   React + Vite, servido pelo Nginx (porta 8080)
        │  /api (REST e Socket.io)  →  proxy do Nginx
back/Projeto-Livraria-backend     Node.js + Express + Socket.io (porta 3000)
        │
MySQL 8 (porta 3307 no host)      tabelas criadas pelo back/.../init.sql
```

### Rotas da API

| Método | Rota | O que faz |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | Cadastro e login |
| GET | `/api/inventory/recent` | Livros adicionados recentemente |
| GET · POST · DELETE | `/api/inventory/my-books` · `/api/inventory` · `/api/inventory/item/:id` | Minha estante |
| GET | `/api/inventory/by-user/:id` | Livros disponíveis de um usuário |
| GET · PUT | `/api/users/me` | Ler e editar o próprio perfil |
| GET | `/api/users/me/stats` | Números da página inicial |
| GET | `/api/users/community` · `/api/users/:id` | Comunidade e perfil público |
| GET · POST | `/api/wishlist` · `/api/wishlist/items` · `/api/wishlist/toggle` | Lista de desejos |
| GET · POST | `/api/chat/conversations` · `/api/chat/initiate` · `/api/chat/history/:id` | Conversas |

## Tecnologias

**Front-end:** React 19 · TypeScript · Vite · React Router · Axios · Socket.io-client · React Icons · Nginx
**Back-end:** Node.js · TypeScript · Express 5 · Socket.io · MySQL2 · JWT · bcrypt
**Infra:** Docker · Docker Compose · MySQL 8

## Como rodar

Precisa do Docker. Antes de subir, troque no `docker-compose.yml` a senha `seu-password-super-secreto` (serviços `db` e `backend`) e o valor de `JWT_SECRET`.

```bash
docker compose up --build
```

Depois abra http://localhost:8080.

### Dados de demonstração

Para testar com usuários, livros, lista de desejos e uma conversa já prontos:

```bash
docker compose exec backend node dist/seed.js
```

Entre com `ana@sebo.demo`, `bruno@sebo.demo` ou `carla@sebo.demo`, todos com a senha `demo1234`. O script não faz nada se os dados de demonstração já existirem.
