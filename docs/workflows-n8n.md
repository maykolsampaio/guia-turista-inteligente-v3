# Workflows n8n — Guia de implementação

Este documento descreve quatro blueprints para implementar no n8n. Os diagramas
e exemplos são documentação, não exports JSON importáveis. Credenciais, URLs de
produção e os próprios workflows devem ser configurados na instância n8n do
ambiente.

## Preparação

1. Configure o backend em `backend/.env` com valores estáveis para
   `SUPPORT_API_KEY` e `SISTEMA_API_KEY`. Gere-os localmente com
   `python -c "import secrets; print(secrets.token_urlsafe(32))"`.
2. Salve a mesma `SUPPORT_API_KEY` como credencial protegida no n8n para as
   chamadas autenticadas do ChatOps ao FastAPI. Não coloque chaves em nós Code,
   exemplos, exports ou mensagens.
3. Configure `N8N_DLQ_WEBHOOK_URL` e `N8N_ROTEIRO_WEBHOOK_URL` com as URLs de
   produção dos respectivos Webhook nodes. `N8N_WEBHOOK_URL` é reservado ao
   evento de cadastro de ponto turístico.
4. Defina no n8n a variável `API_BASE_URL` com a URL do FastAPI acessível a
   partir do n8n. Use as URLs de teste durante a validação e ative o workflow
   para usar a URL de produção. Restrinja o acesso aos webhooks de entrada por
   rede, gateway ou autenticação compatível com o serviço que os chama.

O FastAPI envia eventos ao n8n com `Content-Type: application/json`,
`X-Webhook-Source` e `X-Event-Type`. Esses dois últimos cabeçalhos identificam
o evento, mas **não são autenticação**. O serviço n8n usa timeout de 5 segundos;
responda rapidamente ao webhook e faça o trabalho demorado depois.

## 1. DLQ — alertar a equipe no Telegram

### Fluxo

```mermaid
flowchart TD
    A["FastAPI: erro não tratado ou simulação"] -->|"POST JSON: N8N_DLQ_WEBHOOK_URL"| B["Webhook: turismo-dlq"]
    B --> C["Validar e normalizar campos"]
    C --> D["Code: remover dados sensíveis e formatar alerta"]
    D --> E["Telegram: enviar mensagem ao chat de suporte"]
    E --> F["Registrar resultado da entrega"]
    C -->|"payload inválido"| G["Registrar erro sem criar outro alerta DLQ"]
    E -->|"falha no Telegram"| G
```

### Configuração dos nós

1. **Webhook**: método `POST`, path definido no n8n e usado como
   `N8N_DLQ_WEBHOOK_URL`. Configure a resposta imediata como HTTP `202` para
   que o FastAPI não espere o envio ao Telegram.
2. **Validar**: aceite `codigo_rastreio`, `timestamp`, `endpoint`, `metodo` e
   `status_code`; trate `servico`, `erro`, `stack_trace` e
   `acao_recomendada` como opcionais.
3. **Code**: leia o corpo como `$json.body ?? $json`; escape caracteres para o
   modo de formatação escolhido no Telegram. Masque tokens, chaves, cabeçalhos
   de autorização e dados pessoais antes de incluir detalhes no alerta.
4. **Telegram Send Message**: use credencial do bot guardada no n8n e envie ao
   chat técnico previamente definido. Limite o tamanho da mensagem; não envie
   segredos nem o traceback bruto.
5. **Erro**: registre a falha em log ou numa fila operacional separada. Não
   invoque o próprio webhook DLQ em caso de falha do Telegram, para evitar
   recursão.

O payload de `/api/v1/roteiros/telemetria/simular-falha` inclui campos
`servico`, `stack_trace` e `acao_recomendada`. Já o handler global de erro 500
envia atualmente `timestamp`, `codigo_rastreio`, `metodo`, `endpoint`,
`status_code`, `erro` e `ambiente`; ele **não envia `stack_trace`**. Portanto,
o fluxo deve tolerar campos ausentes. Para atender ao requisito de traceback
em incidentes reais, o backend precisará passar um resumo sanitizado em uma
alteração separada.

## 2. ChatOps — comandos Telegram para suporte

### Fluxo

```mermaid
flowchart TD
    A["Telegram Trigger"] --> B["Extrair chat.id e texto"]
    B --> C{"chat.id está na allowlist?"}
    C -->|"não"| D["Responder: acesso não autorizado"]
    C -->|"sim"| E["Normalizar comando"]
    E --> F{"Switch"}
    F -->|"/status"| G["HTTP GET /api/v1/roteiros/telemetria"]
    F -->|"/uptime"| G
    F -->|"/telemetria"| G
    F -->|"/testardlq"| H["HTTP POST /api/v1/roteiros/telemetria/simular-falha"]
    G --> I["Formatar resposta"]
    H --> I
    I --> J["Telegram Send Message"]
    F -->|"outro"| K["Responder com ajuda dos comandos"]
```

### Configuração dos nós

1. **Telegram Trigger**: conecte a credencial do bot e aceite mensagens
   privadas. Extraia `message.chat.id` e `message.text`.
2. **Allowlist**: compare o ID numérico do chat com uma lista configurada no
   n8n antes de qualquer chamada ao backend. Recuse os demais chats.
3. **Normalizar**: remova argumentos e o sufixo `@nome_do_bot`; converta o
   comando para minúsculas.
4. **Switch**: implemente `/status`, `/uptime`, `/telemetria` e `/testardlq`.
   `/status`, `/uptime` e `/telemetria` usam o endpoint GET indicado no
   diagrama; o n8n pode apresentar um resumo diferente para cada comando.
5. **HTTP Request**:
   - GET `<API_BASE_URL>/api/v1/roteiros/telemetria`
   - POST `<API_BASE_URL>/api/v1/roteiros/telemetria/simular-falha?servico=OSRM-Proxy`
   - Em ambos, envie `X-Support-Key` por uma credencial protegida do tipo
     Header Auth, com o mesmo valor de `SUPPORT_API_KEY` configurado no backend.
6. **Resposta**: formate apenas os campos necessários e envie pelo Telegram.
   Trate HTTP 403 como erro de configuração/credencial, sem revelar o valor da
   chave no chat ou nos logs.

`/testardlq` dispara um alerta simulado para o workflow DLQ. Valide primeiro em
ambiente de teste para não gerar alertas operacionais reais.

## 3. Despacho multicanal de roteiro

### Fluxo

```mermaid
flowchart TD
    A["FastAPI: POST /api/v1/roteiros/despachar-n8n"] -->|"BackgroundTasks; POST webhook"| B["Webhook: turismo-despachar-roteiro"]
    B --> R["Responder 202 imediatamente"]
    B --> C["Validar payload e destinatário"]
    C --> D{"canal"}
    D -->|"email"| E["Montar HTML transacional"]
    E --> F["Gmail ou Resend"]
    D -->|"whatsapp"| G["API oficial/provedor WhatsApp"]
    F --> H["Registrar resultado"]
    G --> H
    C -->|"inválido"| I["Rejeitar e registrar"]
    F -->|"falha"| J["Retry limitado / fila de falhas"]
    G -->|"falha"| J
```

O endpoint do backend é `POST /api/v1/roteiros/despachar-n8n`. O corpo esperado:

```json
{
  "roteiro_id": "roteiro-123",
  "canal": "email",
  "destinatario": "viajante@example.com",
  "resumo_roteiro": "Roteiro resumido para envio.",
  "dados_viagem": {
    "origem": "Teresina",
    "destino": "Parnaíba",
    "distancia_km": 340
  },
  "idioma": "pt-BR"
}
```

`roteiro_id` é opcional; `dados_viagem` e `idioma` também têm valores padrão.
`canal` deve ser `email` ou `whatsapp`; `destinatario` deve corresponder ao
canal escolhido.

### Configuração dos nós

1. **Webhook**: path configurado em `N8N_ROTEIRO_WEBHOOK_URL`. Responda com
   HTTP `202` imediatamente (por exemplo, usando a resposta imediata do
   Webhook node); o FastAPI tem timeout de 5 segundos para a chamada.
2. **Validar e Switch**: confira os campos obrigatórios e aceite somente
   `email` ou `whatsapp`. Rejeite canal desconhecido sem tentar enviar.
3. **E-mail**: monte HTML transacional no idioma solicitado. Escape
   `resumo_roteiro` e demais dados antes de inseri-los no HTML; use credencial
   Gmail/Resend do n8n.
4. **WhatsApp**: normalize e valide o número conforme o provedor; envie pela
   API oficial/provedor configurado como credencial no n8n. Respeite as regras
   de opt-in do canal.
5. **Falhas**: configure tentativas limitadas e uma fila de falhas própria.
   Registre `roteiro_id`, canal e código de erro, sem guardar conteúdo pessoal
   além do necessário.

A resposta da API é agendada em `BackgroundTasks`; o campo
`entregue_n8n: true` significa que o despacho foi agendado, não confirma a
entrega final ao destinatário. O webhook deve acusar recebimento rapidamente;
acompanhe o resultado real no workflow.

## 4. Clima e orientações com Gemini

### Fluxo

```mermaid
flowchart TD
    A["Webhook: turismo-clima"] --> B["Validar cidade, UF, idioma e preferências"]
    B --> C{"Tem latitude/longitude?"}
    C -->|"não"| D["Open-Meteo Geocoding"]
    C -->|"sim"| E["Preparar coordenadas"]
    D --> F["Validar resultado de geocodificação"]
    F --> G["Open-Meteo Forecast"]
    E --> G
    G --> H["Code: resumir chuva e temperatura"]
    H --> I["Gemini: recomendações contextualizadas"]
    I --> J["Respond to Webhook com clima e orientação"]
    D -->|"sem resultado"| K["Responder erro explícito"]
    G -->|"falha"| K
    I -->|"falha"| K
```

### Payload sugerido

```json
{
  "cidade": "Piripiri",
  "uf": "PI",
  "latitude": -4.2733,
  "longitude": -41.7769,
  "idioma": "pt-BR",
  "ritmo_viagem": "tranquilo",
  "acompanhantes": ["crianças"],
  "preferencias_gastronomia": ["comida regional"]
}
```

### Configuração dos nós

1. **Webhook**: crie um path de entrada, por exemplo `turismo-clima`. Este
   workflow é uma extensão documentada; o backend V3 **não o chama atualmente**.
   O próprio endpoint `/api/v1/roteiros/planejar` já consulta clima e Gemini.
2. **Validar coordenadas**: aceite latitude/longitude válidas; se faltarem,
   chame `https://geocoding-api.open-meteo.com/v1/search` com cidade, país
   `BR` e idioma `pt`. Se não houver resultado, encerre com erro explícito.
3. **Open-Meteo Forecast**: faça GET em `https://api.open-meteo.com/v1/forecast`
   com latitude, longitude, `current=temperature_2m,precipitation,weather_code,wind_speed_10m`,
   `hourly=precipitation_probability,temperature_2m` e `timezone=auto`.
4. **Code / avaliação**: selecione o horizonte relevante da viagem, calcule
   resumo de precipitação e temperatura e aplique limites configuráveis no
   workflow. Não trate esses limites como alerta oficial; ajuste-os ao contexto
   local e à duração do passeio.
5. **Gemini**: use uma credencial Google Gemini protegida no n8n. Envie somente
   o resumo meteorológico necessário, idioma, ritmo, acompanhantes e
   preferências. Instrua o modelo a preservar nomes próprios de patrimônios
   locais e a distinguir previsão de recomendação.
6. **Resposta**: retorne JSON com local, horário da previsão, dados resumidos,
   recomendações e idioma. Em falha do provedor, responda com erro/indisponibilidade;
   não invente uma previsão.

## Testes de ponta a ponta

1. Ative os workflows com URLs de teste e use credenciais de sandbox.
2. Teste a DLQ com `/testardlq` apenas em ambiente de teste; confirme o
   `codigo_rastreio` na mensagem do Telegram.
3. Teste cada canal de despacho com um destinatário controlado e confirme o
   resultado do provedor, não apenas o HTTP `202` do webhook.
4. Teste a previsão com coordenadas conhecidas e sem coordenadas; valide o
   tratamento de cidade inexistente e de falha nos provedores.
5. Depois da validação, ative os workflows e configure no backend as URLs
   `N8N_DLQ_WEBHOOK_URL` e `N8N_ROTEIRO_WEBHOOK_URL`. Configure
   `N8N_WEBHOOK_URL` somente se também for ativado o evento de cadastro de
   pontos. O workflow `turismo-clima` ainda não tem integração com o backend.
   Nunca versione `.env` ou credenciais exportadas.
