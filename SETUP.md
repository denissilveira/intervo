# Setup do Intervo

## 1. Criar projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) → New project
2. Escolha um nome (ex: `intervo`) e uma senha forte para o banco
3. Aguarde o projeto inicializar (~2 min)

## 2. Executar a migration SQL

1. No painel do Supabase, vá em **SQL Editor**
2. Abra o arquivo `supabase/migrations/001_initial.sql` deste projeto
3. Cole o conteúdo e clique em **Run**

## 3. Configurar Google OAuth

1. No Supabase → **Authentication** → **Providers** → **Google**
2. Ative o Google provider
3. Você precisará de um **Client ID** e **Client Secret** do Google:
   - Acesse [console.cloud.google.com](https://console.cloud.google.com)
   - Crie um projeto (ou use um existente)
   - Vá em **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth client ID**
   - Application type: **Web application**
   - Authorized redirect URIs: adicione `https://<seu-projeto>.supabase.co/auth/v1/callback`
   - Copie o Client ID e Client Secret para o Supabase

## 4. Configurar variáveis de ambiente

```bash
cp .env.local.example .env.local
```

Preencha o `.env.local` com os valores do seu projeto Supabase:
- **Project URL**: Supabase → Settings → API → Project URL
- **Anon key**: Supabase → Settings → API → Project API keys → anon public

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

## 5. Rodar localmente

```bash
npm install
npm run dev
```

Acesse: http://localhost:3000

## 6. Deploy no Vercel (opcional)

```bash
npm install -g vercel
vercel
```

Adicione as variáveis de ambiente `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` no painel do Vercel.

No Supabase → Authentication → URL Configuration, adicione a URL do Vercel como **Site URL** e em **Redirect URLs** adicione `https://seu-dominio.vercel.app/**`.
