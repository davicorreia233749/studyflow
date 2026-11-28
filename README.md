# StudyFlow

Back-end em Java 21 + Spring Boot 3 + MySQL 8, com Docker.

## Como rodar
1. `cp .env.example .env` e troque as senhas (JWT_SECRET precisa de 32+ caracteres).
2. `docker compose up --build`
3. API em http://localhost:8080

## Arquitetura (backend/src/main/java/com/studyflow)
- `controller/`  camada C do MVC: recebe HTTP, valida e delega (a View é o front-end, que consome o JSON)
- `service/`     regras de negócio e transações
- `repository/`  acesso a dados (Spring Data JPA)
- `model/`       entidades JPA (M do MVC), espelham o esquema SQL
- `dto/`         objetos de entrada/saída da API (nunca expõe a entidade)
- `security/`    JWT stateless + BCrypt
- `exception/`   tratamento global de erros
- `db/migration` Flyway: V1 cria as 5 tabelas (sintaxe MySQL)

## Endpoints
POST /api/auth/registro · POST /api/auth/login
GET/POST /api/materias · PUT/DELETE /api/materias/{id}
GET/POST /api/tarefas · PUT/DELETE /api/tarefas/{id}
PATCH /api/tarefas/{id}/concluir?concluida=true · GET /api/tarefas/progresso
(todas, exceto /auth, exigem `Authorization: Bearer <token>`)

## Pendente
Anotações e eventos: tabelas já existem na migration; faltam entity/repository/service/controller (mesmo padrão de matéria).
