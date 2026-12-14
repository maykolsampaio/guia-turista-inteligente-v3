"""Serviço de Gestão de Administradores e Controle de Acesso (RBAC)."""

from __future__ import annotations

import json
import logging

from app.core.config import DATA_DIR, SUPER_ADMIN_EMAIL

logger = logging.getLogger(__name__)

SUPER_ADMIN = SUPER_ADMIN_EMAIL.lower().strip()
ADMINS_FILE = DATA_DIR / "administradores.json"


def obter_administradores() -> set[str]:
    """Retorna o conjunto de e-mails autorizados com perfil administrativo."""
    admins: set[str] = {SUPER_ADMIN}
    if ADMINS_FILE.exists():
        try:
            with open(ADMINS_FILE, encoding="utf-8") as f:
                dados = json.load(f)
                if isinstance(dados, dict) and "admins" in dados:
                    for email in dados["admins"]:
                        if isinstance(email, str) and email.strip():
                            admins.add(email.lower().strip())
        except Exception as exc:
            logger.warning("Falha ao ler arquivo de administradores (%s): %s", ADMINS_FILE, exc)
    return admins


def salvar_administradores(admins: set[str]) -> bool:
    """Persiste a lista atualizada de administradores no disco."""
    try:
        ADMINS_FILE.parent.mkdir(parents=True, exist_ok=True)
        with open(ADMINS_FILE, "w", encoding="utf-8") as f:
            json.dump({"admins": sorted(list(admins))}, f, indent=2, ensure_ascii=False)
        return True
    except Exception as exc:
        logger.error("Falha ao salvar arquivo de administradores: %s", exc)
        return False


def e_administrador(email: str | None) -> bool:
    """Verifica se um endereço de e-mail possui privilégios de administrador."""
    if not email or not isinstance(email, str):
        return False
    email_limpo = email.lower().strip()
    return email_limpo in obter_administradores()


def adicionar_administrador(novo_email: str, solicitante_email: str) -> bool:
    """Adiciona um novo e-mail à lista de administradores autorizados.

    Apenas o Super Admin canônico (admin@example.com) tem permissão de delegação.
    """
    if solicitante_email.lower().strip() != SUPER_ADMIN:
        logger.warning(
            "Tentativa não autorizada de inclusão de admin por %s (requer %s)",
            solicitante_email,
            SUPER_ADMIN,
        )
        return False

    email_formatado = novo_email.lower().strip()
    if "@" not in email_formatado or len(email_formatado) < 5:
        return False

    admins = obter_administradores()
    admins.add(email_formatado)
    return salvar_administradores(admins)


def remover_administrador(email_remover: str, solicitante_email: str) -> bool:
    """Remove um e-mail da lista de administradores delegados.

    O Super Admin nunca pode ser removido da lista.
    """
    if solicitante_email.lower().strip() != SUPER_ADMIN:
        return False

    email_formatado = email_remover.lower().strip()
    if email_formatado == SUPER_ADMIN:
        return False  # Proibido remover o Super Admin canônico

    admins = obter_administradores()
    if email_formatado in admins:
        admins.remove(email_formatado)
        return salvar_administradores(admins)
    return False
