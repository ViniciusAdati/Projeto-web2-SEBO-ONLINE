# SEBO Online · Plataforma de Troca de Livros

Projeto da disciplina de **Web 2**: uma comunidade para trocar livros usados. Cada pessoa monta a sua estante, vê os livros dos outros usuários, encontra combinações de troca e negocia pelo chat em tempo real.

Este repositório junta o front-end, o back-end e o banco num único `docker-compose`. As versões separadas, de quando o projeto começou, estão em [Projeto-Livraria-frontend](https://github.com/ViniciusAdati/Projeto-Livraria-frontend) e [Projeto-Livraria-backend](https://github.com/ViniciusAdati/Projeto-Livraria-backend).

| Home | Perfil |
|:---:|:---:|
| ![Home](https://github.com/user-attachments/assets/29825745-dd4d-495d-a51d-bd595dd89c26) | ![Perfil](https://github.com/user-attachments/assets/4992b490-3afa-4ea1-8382-876c46e7bc05) |
| **Cadastro de livro** | **Bate-papo** |
| ![Cadastro](https://github.com/user-attachments/assets/77da6d78-47a3-4a38-af3c-1dc5d6b0f0ed) | ![Bate-papo](https://github.com/user-attachments/assets/17a3380d-289a-4eb1-a739-2d7948b0e65a) |

## Funcionalidades

- Cadastro e login com JWT (senhas com bcrypt).
- **Minha estante:** adicionar livros buscando pela API do Google Books, confirmar os dados e remover.
- **Lista de desejos** e combinações de troca entre usuários.
- **Comunidade:** perfis, estantes de outros usuários e livros recentes.
- **Chat em tempo real** com Socket.io para negociar a troca.

## Arquitetura

```
front/Projeto-Livraria-frontend   React + Vite, servido pelo Nginx (porta 8080)
        │  /api e /socket.io  →  proxy do Nginx
back/Projeto-Livraria-backend     Node.js + Express + Socket.io (porta 3000)
        │
MySQL 8 (porta 3307 no host)      tabelas criadas pelo back/.../init.sql
```

## Tecnologias

**Front-end:** React 18 · TypeScript · Vite · React Router · Axios · Socket.io-client · Tailwind CSS · Nginx
**Back-end:** Node.js · TypeScript · Express · Socket.io · MySQL2 · JWT · bcrypt
**Infra:** Docker · Docker Compose · MySQL 8

## Como rodar

Precisa do Docker. Antes de subir, troque a senha `seu-password-super-secreto` no `docker-compose.yml` (nos serviços `db` e `backend`).

```bash
docker compose up --build
```

Depois abra http://localhost:8080.
