# 🐷 Valpor — API de gestão de ração para suínos

![Node.js](https://img.shields.io/badge/Node.js-LTS-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

API que calcula o consumo diário de ração por lote, prevê quantos dias a
ração de cada silo dura, recomenda quantidades de pedido e gera alertas por
nível de urgência. Os cálculos foram desenhados a partir de experiência real
de maneio em engorda suína e validados em contexto de granja; os valores de
consumo/mortalidade por fase são **estimativas ajustáveis**
(`backend/lib/racaoCalculos.js`), não medições.

> **Estado e fusão:** os cálculos do Valpor foram fundidos no monorepo
> **suinos** (módulo de ração no backend + previsão no painel web de silos).
> Este repositório fica como a API autónoma de referência. Não há dashboard
> web aqui — a página em `frontend/` é apenas uma página de estado da API.

## Funcionalidades

- **Consumo diário** por fase de crescimento, com ajuste climático por temperatura.
- **Previsão de reabastecimento**: dias restantes por silo e pedido recomendado em sacas de 50 kg.
- **Alertas multi-nível** (NORMAL → CRÍTICO) e notificações opcionais por email/SMS/WhatsApp.
- **Simulação de 1 dia** sem alterar dados (`POST /api/simular-dia` é pura).
- **Módulo de cálculo puro e testável** em `backend/lib/racaoCalculos.js`.

## Como correr

### Sem Docker

```bash
cd backend
npm ci
cp ../.env.example .env   # preencher o que for necessário
npm start                  # API em http://localhost:3000
npm test                   # testes (Jest)
```

### Com Docker Compose

```bash
cp .env.example .env
docker compose up -d
# API:    http://localhost:3000
# Estado: http://localhost:8081
```

## Dados

Os silos/lotes incluídos são **dados de exemplo** (seed ilustrativo), não
dados reais de operação. O estado é guardado em `backend/data/data.json`
(fora do Git); `backend/data/data.example.json` mostra o formato. Sem
`data.json`, a API arranca com o seed de exemplo assinalado no código.

## Notificações e segurança

- Email (SMTP/Nodemailer) e SMS/WhatsApp (Twilio) só enviam se as variáveis
  de ambiente estiverem definidas; sem configuração, os alertas são apenas
  registados em log (degradação honesta, sem fingir envio).
- Contactos de notificação vêm **só** de variáveis de ambiente
  (`ADMIN_EMAIL`, `ADMIN_PHONE_SMS`, `ADMIN_WHATSAPP`) — sem defaults no código.
- `API_TOKEN`: se definido, os POST exigem `Authorization: Bearer <token>`.
  `POST /api/notify/test` fica desativado (503) sem token configurado.
- CORS restrito às origens de `CORS_ORIGIN` (por omissão, origens locais).

## Endpoints principais

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/dashboard` | Silos com consumo, dias restantes, alertas e pedido recomendado |
| GET | `/api/silos/:id` | Detalhe de um silo e dos seus lotes |
| GET | `/api/lotes` | Lotes com consumo estimado |
| POST | `/api/consumo` | Registar consumo (kg) e mortes |
| POST | `/api/recarga` | Registar recarga de um silo |
| POST | `/api/simular-dia` | Simular 1 dia **sem alterar dados** |
| POST | `/api/recalcular-alertas` | Recalcular níveis de alerta |
| POST | `/api/notify/test` | Testar notificação (exige `API_TOKEN`) |

## Autor

**Wellison Oliveira (mannowell)** — GitHub: [mannowell](https://github.com/mannowell)

## Licença

[MIT](LICENSE)
