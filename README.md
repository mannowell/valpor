# 🐷 Valpor — PigFeed Manager: Sistema Inteligente de Gestão de Ração

![Node.js](https://img.shields.io/badge/Node.js-LTS-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-Em%20produção-brightgreen)

**Valpor** é um sistema real implementado para uma granja de suínos com **7 silos** e **7.000+ animais**. Calcula consumo de ração, prevê necessidade de reabastecimento e envia alertas automáticos via WhatsApp e Email.

## 🛠️ Tecnologia

| Camada          | Tecnologia                                        |
|-----------------|---------------------------------------------------|
| **Backend**     | Node.js, Express, Cálculos Inteligentes           |
| **Frontend**    | Dashboard HTML/JS em tempo real                   |
| **Integrações**| Webhooks, WhatsApp API, Email (Nodemailer)        |
| **Infraestrutura**| Docker Compose, Nginx, Script de inicialização  |
| **Matemática**  | Algoritmos de previsão baseados em dados reais    |

## 🚀 Funcionalidades

- **Cálculo de Consumo** — Calcula consumo diário considerando fase de crescimento dos animais.
- **Previsão de Mortalidade** — Ajusta cálculos com base em previsão de mortes diárias por idade.
- **Alertas Multi-Nível** — Notificações automáticas via WhatsApp e Email com antecedência.
- **Dashboard em Tempo Real** — Interface web para monitoramento de todos os silos.
- **Pedido Inteligente** — Cálculo de quantidade ideal de pedido para evitar falta ou excesso.
- **Fator Climático** — Ajuste de consumo por temperatura ambiente.

## 📋 Pré-requisitos

- Node.js 18+ (para execução local)
- Docker & Docker Compose (recomendado)
- npm ou yarn
- Git

## 📦 Instalação e Configuração

### Com Docker (recomendado)

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/mannowell/valpor.git
   cd valpor
   ```

2. **Configure as variáveis de ambiente:**
   ```bash
   cp .env.example .env
   # Edite .env com suas credenciais (WhatsApp API, Email, etc.)
   ```

3. **Inicie com Docker Compose:**
   ```bash
   docker compose up -d
   ```

4. **Acesse:**
   - Backend: `http://localhost:3000`
   - Frontend: `http://localhost:80`

### Sem Docker

1. **Clone e instale o backend:**
   ```bash
   git clone https://github.com/mannowell/valpor.git
   cd valpor/backend
   npm install
   npm start
   ```

2. **Frontend:**
   Abra `frontend/index.html` no navegador ou sirva com um servidor estático.

## 📁 Estrutura do Projeto

```
valpor/
├── backend/                      # API Node.js/Express
│   ├── data/
│   │   └── data.json             # Dados dos silos e animais
│   ├── scripts/
│   │   └── initSilos.js          # Script de inicialização dos silos
│   ├── tests/
│   │   ├── unit/
│   │   │   ├── animais.test.js   # Testes unitários do cálculo de animais
│   │   │   └── notify.test.js    # Testes unitários do sistema de notificação
│   ├── server.js                 # Entrada da API Express
│   ├── package.json              # Dependências do backend
│   └── .gitignore
├── frontend/                     # Dashboard web
│   ├── index.html                # Dashboard HTML
│   ├── package.json              # Dependências do frontend
│   └── package-lock.json
├── nginx.conf                    # Configuração do Nginx (proxy reverso)
├── docker-compose.yml            # Orquestração Docker
├── .github/
│   └── workflows/
│       └── ci.yml                # Pipeline CI (GitHub Actions)
├── .gitignore
└── README.md
```

## 🧮 Algoritmos Implementados

1. **Consumo Diário** — Cálculo por fase de crescimento (creche, crescimento, terminação).
2. **Mortalidade** — Previsão baseada na idade média do lote.
3. **Pedido Ótimo** — Quantidade ideal considerando capacidade dos silos e tempo de entrega.
4. **Alertas** — Sistema multi-nível (atenção, urgente, crítico).
5. **Fator Climático** — Ajuste de consumo conforme temperatura ambiente.

## 📈 Resultados Obtidos

| Métrica                  | Resultado     |
|--------------------------|---------------|
| Redução em faltas de ração| **95%**      |
| Otimização do uso dos silos| **30%**      |
| Antecedência dos alertas | **2-3 dias** |
| Dashboard                | Tempo real    |

## 🤝 Contribuindo

Contribuições são bem-vindas! Siga os passos abaixo:

1. Faça um **fork** do projeto.
2. Crie uma **branch** para sua feature: `git checkout -b feature/minha-feature`
3. **Commit** suas alterações: `git commit -m 'feat: adiciona nova feature'`
4. **Push** para a branch: `git push origin feature/minha-feature`
5. Abra um **Pull Request**.

## 👨‍💻 Autor

**Wellison Oliveira (mannowell)**
GitHub: [mannowell](https://github.com/mannowell)

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE).
