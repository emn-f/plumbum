# Guia de Deploy e Infraestrutura — Plumbum

Este documento descreve as variáveis de ambiente, o deploy tradicional (Apache/Nginx + PHP + MySQL) e o deploy containerizado com Docker Compose.

---

## 1. Variáveis de Ambiente

### Frontend (Vite)

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:80/plumbum-api` | URL base da API PHP (`plumbum-api`). Em Docker Compose com proxy Nginx, utilize `/plumbum-api`. |
| `VITE_USE_MOCK_API` | `true` (`.env.example`) | Quando `true`, utiliza armazenamento local simulado (`mockStore`). Defina como `false` para conectar à API PHP real. |
| `VITE_GOOGLE_CLIENT_ID` | _(vazio)_ | Client ID OAuth 2.0 do Google Sign-In (opcional em modo mock). |
| `VITE_AI_API_URL` | _(vazio)_ | Endpoint opcional para assistente de IA externo; se vazio, utiliza o assistente pedagógico local. |

### Backend (PHP + MySQL)

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000,http://localhost:5173` | Lista separada por vírgulas das origens permitidas pelo CORS (`Cors.php`). Nunca use wildcard `*` em produção. |
| `DB_HOST` | `127.0.0.1` | Host do servidor MySQL. |
| `DB_PORT` | `3306` | Porta do MySQL. |
| `DB_NAME` | `plumbum` | Nome do banco de dados. |
| `DB_USER` | `root` | Usuário do banco de dados. |
| `DB_PASS` | _(vazio)_ | Senha do banco de dados. |
| `JWT_SECRET` | _(chave dev)_ | Segredo HMAC-SHA256 usado pelo `JwtHelper.php`. **Obrigatório alterar em produção.** |

---

## 2. Deploy com Docker Compose (Recomendado)

O arquivo `docker-compose.yml` provisiona três serviços:
1. **`db`** (`mysql:8.0` com `utf8mb4` / `utf8mb4_unicode_ci`) — inicializa automaticamente o schema em `backend/sql/schema.sql`.
2. **`backend`** (`php:8.2-apache` com extensão `pdo_mysql` e `mod_rewrite`) — exposto na porta `8080`.
3. **`frontend`** (build multi-stage Node 20 → Nginx servindo `dist/` com fallback SPA e proxy reverso `/plumbum-api/`) — exposto na porta `3000`.

### Passo a passo

```bash
# 1. Subir os containers (build + start)
docker compose up -d --build

# 2. Acompanhar logs (opcional)
docker compose logs -f
```

- Aplicação web: `http://localhost:3000`
- API PHP direta: `http://localhost:8080`
- Proxy reverso via Nginx: `http://localhost:3000/plumbum-api`

Para personalizar segredos em produção, crie um arquivo `.env` na raiz ou exporte as variáveis `DB_PASS`, `DB_ROOT_PASSWORD`, `JWT_SECRET` e `CORS_ALLOWED_ORIGINS` antes de executar `docker compose up`.

---

## 3. Deploy Tradicional (Nginx/Apache + PHP + MySQL)

### 3.1. Banco de Dados MySQL 8.0+

Importe o schema completo (14 tabelas + trigger `usuarios_AFTER_INSERT` + seeds de `generos_config`):

```bash
mysql -u root -p < backend/sql/schema.sql
```

### 3.2. Backend PHP (`backend/php/`)

Requisitos: **PHP 8.1+** com extensões `pdo`, `pdo_mysql`, `json` e `mbstring`.

1. Copie os arquivos de `backend/php/` para o diretório do servidor web (ex.: `/var/www/plumbum-api`).
2. **Apache:** habilite `mod_rewrite` (`sudo a2enmod rewrite`). O arquivo `backend/php/.htaccess` já redireciona todas as rotas para `index.php` e preserva o header `Authorization`.
3. **Nginx + PHP-FPM:** configure `try_files $uri $uri/ /index.php?$query_string;` no bloco da API.
4. Configure as variáveis de ambiente (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`) no VirtualHost, pool do PHP-FPM ou systemd.

### 3.3. Frontend (Build Estático + Nginx)

1. Gere o bundle de produção:
   ```bash
   VITE_API_URL=https://api.seudominio.com/plumbum-api \
   VITE_USE_MOCK_API=false \
   npm ci && npm run build
   ```
2. Publique o conteúdo de `dist/` no diretório servido pelo Nginx (ex.: `/usr/share/nginx/html`).
3. Utilize a configuração de referência em `nginx.conf` para garantir o fallback SPA (`try_files $uri /index.html;`) das rotas do `react-router-dom` e, se desejar, o proxy reverso `/plumbum-api/`.
