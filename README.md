# Guia do Turista Inteligente — V3

Versão didática da Unidade III: uma aplicação de planejamento de viagens com
FastAPI, React e integrações externas. O projeto demonstra geração de roteiros
com IA, informações de clima e rota, autenticação e suporte a múltiplos idiomas.

## Estrutura

- `backend/`: API FastAPI, integrações e testes automatizados.
- `frontend/`: aplicação React + Vite.

## Executar localmente

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8001
```

Documentação da API: <http://localhost:8001/docs>.

### Frontend

Em outro terminal:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Abra <http://localhost:5173>. Configure as credenciais das integrações apenas
em arquivos `.env` locais ou no gerenciador de segredos do ambiente de deploy.
Não publique esses arquivos.

## Integrações e configuração

As chamadas a serviços externos podem exigir chaves próprias. Webhooks n8n não
vêm configurados neste repositório; os workflows e seus segredos devem ser
criados e configurados separadamente. Para usar ChatOps ou notificações, defina
as chaves de suporte e os endpoints do seu próprio ambiente, sem reutilizar
credenciais de terceiros.

Os fluxogramas, payloads e passos de configuração dos quatro workflows estão
em [docs/workflows-n8n.md](docs/workflows-n8n.md). O documento é um blueprint;
os exports JSON e as credenciais n8n não fazem parte deste repositório.

As chaves de assinatura/autenticação devem ser configuradas de forma estável no
ambiente de deploy. Sem configuração explícita, o backend gera chaves aleatórias
para uso local, que mudam ao reiniciar o processo.

## Testes

No backend, com o ambiente virtual ativado:

```bash
pytest
```

No frontend:

```bash
npm test -- --run
npm run build
```
