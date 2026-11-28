# Front-TCC

Tela da Agenda de Bancas de TCC. React 19 + Vite + Chakra UI 3. As chamadas à API usam Axios.

## Rodar

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`. A porta é fixa porque o CORS do backend só libera essa origem.

O endereço da API vem de `VITE_API_URL` no `.env` (padrão `http://localhost:8080`).

## Pastas

| Pasta | O que tem |
|---|---|
| `src/api` | Uma função por rota da API |
| `src/auth` | Sessão no `localStorage` (e-mail, papel e senha para o HTTP Basic) |
| `src/pages` | Uma tela por rota |
| `src/components` | Peças das telas; `ui/` tem as peças comuns (cabeçalho, selo de status, ícones) |
| `src/constants/status.js` | Rótulos e cores de todos os status |
| `src/utils` | Datas e regras do formulário de banca |
