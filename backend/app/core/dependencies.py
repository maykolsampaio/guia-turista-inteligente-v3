"""Injeção de dependências compartilhadas, segurança e autenticação do FastAPI."""

import base64
import hashlib
import hmac
import json
import logging
import re
import secrets
import time
from typing import Annotated, Any

import httpx
from app.core.config import SECRET_KEY, SISTEMA_API_KEY, SUPPORT_API_KEY
from app.services.admin_service import SUPER_ADMIN, e_administrador
from fastapi import Header, HTTPException, Query, Request, Security, status
from fastapi.security import APIKeyHeader, HTTPAuthorizationCredentials, HTTPBearer

logger = logging.getLogger(__name__)

CHAVE_SECRETA_SISTEMA = SISTEMA_API_KEY

api_key_header = APIKeyHeader(
    name="X-API-Key",
    auto_error=False,
    description="Chave de segurança administrativa para automações e webhooks",
)

http_bearer = HTTPBearer(
    auto_error=False,
    description="Token de sessão assinado com HMAC-SHA256 (Bearer)",
)


async def obter_http_client(request: Request) -> httpx.AsyncClient:
    """Retorna o cliente HTTP compartilhado com pool de conexões gerenciado no ciclo de vida (lifespan)."""
    cliente = getattr(request.app.state, "http_client", None)
    if cliente is None or cliente.is_closed:
        # Fallback defensivo para contextos de teste ou execuções sem lifespan ativo
        cliente = httpx.AsyncClient(
            timeout=httpx.Timeout(15.0, connect=5.0),
            limits=httpx.Limits(max_keepalive_connections=50, max_connections=200),
        )
        request.app.state.http_client = cliente
    return cliente


async def verificar_api_key(
    x_api_key: Annotated[
        str | None,
        Security(api_key_header),
    ] = None,
) -> str:
    """Valida a chave administrativa X-API-Key com comparação em tempo constante contra timing attacks."""
    if not x_api_key or not secrets.compare_digest(x_api_key, CHAVE_SECRETA_SISTEMA):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Acesso não autorizado: Cabeçalho 'X-API-Key' ausente ou inválido.",
        )
    return x_api_key


support_key_header = APIKeyHeader(
    name="X-Support-Key",
    auto_error=False,
    description="Chave de segurança exclusiva para automações do n8n e ChatOps Telegram",
)


def sanitizar_user_id(user_id: str | None) -> str:
    """Higieniza identificadores de usuário contra Path Traversal, caracteres de controle e injeções."""
    if not user_id:
        return "visitante-demo"
    u = str(user_id).strip()
    # Permite alfanuméricos, hífens, pontos e underscores (1 a 80 caracteres)
    if not re.match(r"^[A-Za-z0-9_.-]{1,80}$", u):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Identificador de usuário inválido. Formato alfanumérico esperado.",
        )
    return u


def gerar_token_sessao(
    user_id: str,
    e_visitante: bool = False,
    ttl_segundos: int = 7200,
    exp_epoch: float | None = None,
    email: str | None = None,
) -> str:
    """Gera um token de sessão com assinatura HMAC-SHA256 para blindagem contra spoofing de sessão."""
    expira_em = exp_epoch if exp_epoch is not None else (time.time() + ttl_segundos)
    payload = {
        "sub": user_id,
        "vis": e_visitante,
        "email": email or "",
        "exp": expira_em,
        "iat": time.time(),
    }
    dados_json = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    b64_payload = base64.urlsafe_b64encode(dados_json).decode("utf-8").rstrip("=")
    assinatura = hmac.new(
        SECRET_KEY.encode("utf-8"), b64_payload.encode("utf-8"), hashlib.sha256
    ).hexdigest()
    return f"{b64_payload}.{assinatura}"


def verificar_token_sessao(token: str) -> dict | None:
    """Valida a integridade criptográfica e a expiração do token de sessão."""
    try:
        partes = token.strip().split(".")
        if len(partes) != 2:
            return None
        b64_payload, assinatura_recebida = partes
        assinatura_esperada = hmac.new(
            SECRET_KEY.encode("utf-8"), b64_payload.encode("utf-8"), hashlib.sha256
        ).hexdigest()
        if not secrets.compare_digest(assinatura_recebida, assinatura_esperada):
            return None

        # Padding base64 defensivo
        rem = len(b64_payload) % 4
        b64_corrigido = b64_payload + ("=" * (4 - rem) if rem else "")
        dados = json.loads(base64.urlsafe_b64decode(b64_corrigido).decode("utf-8"))
        if time.time() > dados.get("exp", 0):
            return None
        return dados
    except Exception as exc:
        logger.debug("Falha na validação do token assinado: %s", exc)
        return None


# Aliases semânticos para clareza em auditoria de segurança e testes
gerar_token_sessao_hmac = gerar_token_sessao
verificar_token_sessao_hmac = verificar_token_sessao


async def obter_usuario_ativo(
    x_user_id: Annotated[
        str | None,
        Header(description="Identificador do usuário ou visitante"),
    ] = None,
    auth_cred: Annotated[
        HTTPAuthorizationCredentials | None,
        Security(http_bearer),
    ] = None,
) -> str:
    """Identifica e valida o usuário ativo via token Bearer assinado ou cabeçalho sanitizado."""
    if auth_cred and auth_cred.credentials:
        token_dados = verificar_token_sessao(auth_cred.credentials)
        if token_dados and "sub" in token_dados:
            return sanitizar_user_id(token_dados["sub"])

    return sanitizar_user_id(x_user_id)


async def verificar_admin_ou_suporte(
    x_support_key: Annotated[str | None, Security(support_key_header)] = None,
    x_api_key: Annotated[str | None, Security(api_key_header)] = None,
    auth_cred: Annotated[HTTPAuthorizationCredentials | None, Security(http_bearer)] = None,
) -> dict[str, Any]:
    """Valida se a requisição possui privilégios de suporte (n8n via X-Support-Key) ou admin autenticado."""
    # 1. Autenticação via Chave de Suporte n8n (ChatOps e DLQ)
    if x_support_key and secrets.compare_digest(x_support_key.strip(), SUPPORT_API_KEY):
        return {
            "tipo": "servico_n8n",
            "identificador": "n8n-bot",
            "email": "suporte@n8n.local",
            "e_super_admin": True,
        }

    # 2. Autenticação via Chave Mestra do Sistema
    if x_api_key and secrets.compare_digest(x_api_key.strip(), CHAVE_SECRETA_SISTEMA):
        return {
            "tipo": "sistema_interno",
            "identificador": "sistema",
            "email": "sistema@interno.local",
            "e_super_admin": True,
        }

    # 3. Autenticação via Token de Sessão Google (HMAC Bearer)
    if auth_cred and auth_cred.credentials:
        dados_token = verificar_token_sessao(auth_cred.credentials)
        if dados_token:
            email_usuario = (dados_token.get("email") or "").lower().strip()
            if email_usuario and e_administrador(email_usuario):
                return {
                    "tipo": "usuario_admin",
                    "identificador": email_usuario,
                    "email": email_usuario,
                    "user_id": dados_token.get("sub"),
                    "e_super_admin": email_usuario == SUPER_ADMIN,
                }

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=(
            "Acesso restrito à equipe de suporte (n8n via X-Support-Key) "
            "ou administradores autorizados (admin@example.com)."
        ),
    )


class ParametrosPaginacao:
    """Dependência reutilizável para controle de limites e offset em listagens."""

    def __init__(
        self,
        pagina: Annotated[int, Query(ge=1, description="Número da página desejada")] = 1,
        limite: Annotated[
            int, Query(ge=1, le=50, description="Quantidade máxima de registros por página")
        ] = 10,
    ):
        self.pagina = pagina
        self.limite = limite
        self.offset = (pagina - 1) * limite
