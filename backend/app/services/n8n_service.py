"""
n8n_service.py
==============
Serviço de orquestração e mensageria assíncrona com instâncias do n8n.

Implementa:
  1. Despacho orientado a eventos para cadastro e enriquecimento de pontos turísticos.
  2. Despacho multicanal de roteiros personalizados (E-mail e WhatsApp via n8n).
  3. Dead Letter Queue (DLQ) para telemetria de falhas e alertas imediatos no Telegram de suporte.
"""

from __future__ import annotations

import logging
from typing import Any

import httpx
from app.core.config import (
    N8N_DLQ_WEBHOOK_URL,
    N8N_ROTEIRO_WEBHOOK_URL,
    N8N_WEBHOOK_URL,
)

logger = logging.getLogger(__name__)


class N8NService:
    """Serviço de mensageria assíncrona e orquestração orientada a eventos com o n8n."""

    def __init__(
        self,
        webhook_url: str = N8N_WEBHOOK_URL,
        roteiro_webhook_url: str = N8N_ROTEIRO_WEBHOOK_URL,
        dlq_webhook_url: str = N8N_DLQ_WEBHOOK_URL,
        timeout: float = 5.0,
    ) -> None:
        """Inicializa o serviço configurando endpoints de webhook e timeout padrão."""
        self.webhook_url = webhook_url
        self.roteiro_webhook_url = roteiro_webhook_url
        self.dlq_webhook_url = dlq_webhook_url
        self.timeout = timeout

    async def disparar_webhook_ponto(
        self,
        ponto_payload: dict[str, Any],
        client: httpx.AsyncClient | None = None,
    ) -> bool:
        """Envia o payload de um ponto turístico cadastrado para a URL de produção do n8n.

        Usa httpx.AsyncClient para garantir execução assíncrona e não-bloqueante via BackgroundTasks.
        """
        headers = {
            "Content-Type": "application/json",
            "X-Webhook-Source": "FastAPI-Turismo-v2",
            "X-Event-Type": "turismo.ponto.cadastrado",
        }

        try:
            if client and not client.is_closed:
                response = await client.post(
                    self.webhook_url, json=ponto_payload, headers=headers, timeout=self.timeout
                )
                response.raise_for_status()
            else:
                async with httpx.AsyncClient(timeout=self.timeout) as local_client:
                    response = await local_client.post(
                        self.webhook_url, json=ponto_payload, headers=headers
                    )
                    response.raise_for_status()

            logger.info(
                "✓ [n8n Webhook] Evento entregue com sucesso! HTTP %d para '%s'",
                response.status_code,
                self.webhook_url,
            )
            return True
        except httpx.HTTPError as exc:
            logger.warning("✗ [n8n Webhook] Falha de comunicação com n8n: %s", exc)
            return False
        except Exception as exc:
            logger.error("✗ [n8n Webhook] Erro inesperado ao despachar webhook: %s", exc)
            return False

    async def despachar_roteiro(
        self,
        dados_roteiro: dict[str, Any],
        client: httpx.AsyncClient | None = None,
    ) -> bool:
        """Despacha o roteiro aprovado no chat para o n8n para envio multicanal (E-mail / WhatsApp)."""
        headers = {
            "Content-Type": "application/json",
            "X-Webhook-Source": "FastAPI-Turismo-v2",
            "X-Event-Type": "turismo.roteiro.despachar",
        }

        try:
            if client and not client.is_closed:
                response = await client.post(
                    self.roteiro_webhook_url,
                    json=dados_roteiro,
                    headers=headers,
                    timeout=self.timeout,
                )
                response.raise_for_status()
            else:
                async with httpx.AsyncClient(timeout=self.timeout) as local_client:
                    response = await local_client.post(
                        self.roteiro_webhook_url, json=dados_roteiro, headers=headers
                    )
                    response.raise_for_status()

            logger.info(
                "✓ [n8n Roteiro] Roteiro entregue para orquestração multicanal! HTTP %d",
                response.status_code,
            )
            return True
        except httpx.HTTPError as exc:
            logger.warning("✗ [n8n Roteiro] Falha ao despachar roteiro para n8n: %s", exc)
            return False
        except Exception as exc:
            logger.error("✗ [n8n Roteiro] Erro inesperado ao despachar roteiro: %s", exc)
            return False

    async def notificar_falha_dlq(
        self,
        detalhes_falha: dict[str, Any],
        client: httpx.AsyncClient | None = None,
    ) -> bool:
        """Envia telemetria de erro para a Dead Letter Queue (DLQ) no n8n.

        O n8n processa a mensagem e emite um alerta em tempo real no canal do Telegram
        da equipe de suporte técnico / DevOps.
        """
        headers = {
            "Content-Type": "application/json",
            "X-Webhook-Source": "FastAPI-Turismo-v2-DLQ",
            "X-Event-Type": "sistema.incidente.dlq",
        }

        try:
            if client and not client.is_closed:
                response = await client.post(
                    self.dlq_webhook_url, json=detalhes_falha, headers=headers, timeout=self.timeout
                )
                response.raise_for_status()
            else:
                async with httpx.AsyncClient(timeout=self.timeout) as local_client:
                    response = await local_client.post(
                        self.dlq_webhook_url, json=detalhes_falha, headers=headers
                    )
                    response.raise_for_status()

            logger.info(
                "✓ [DLQ n8n] Notificação de incidente entregue para o Telegram de suporte! HTTP %d",
                response.status_code,
            )
            return True
        except Exception as exc:
            logger.error("✗ [DLQ n8n] Não foi possível despachar incidente para n8n: %s", exc)
            return False


# Instância padrão e funções utilitárias para compatibilidade direta
default_n8n_service = N8NService()


async def disparar_webhook_n8n(
    ponto_payload: dict[str, Any],
    client: httpx.AsyncClient | None = None,
) -> bool:
    """Função utilitária delegando para a instância padrão de N8NService."""
    return await default_n8n_service.disparar_webhook_ponto(ponto_payload, client)


async def despachar_roteiro_n8n(
    dados_roteiro: dict[str, Any],
    client: httpx.AsyncClient | None = None,
) -> bool:
    """Função utilitária delegando para a instância padrão de N8NService."""
    return await default_n8n_service.despachar_roteiro(dados_roteiro, client)


async def notificar_falha_dlq(
    detalhes_falha: dict[str, Any],
    client: httpx.AsyncClient | None = None,
) -> bool:
    """Função utilitária delegando para a instância padrão de N8NService."""
    return await default_n8n_service.notificar_falha_dlq(detalhes_falha, client)
