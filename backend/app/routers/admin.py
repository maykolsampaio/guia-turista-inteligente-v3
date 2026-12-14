"""Roteador Administrativo para Gestão de Operadores e RBAC."""

from __future__ import annotations

from app.core.dependencies import verificar_admin_ou_suporte
from app.services.admin_service import (
    SUPER_ADMIN,
    adicionar_administrador,
    obter_administradores,
    remover_administrador,
)
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/v1/admin", tags=["Administração & Operações"])


class NovoAdminRequest(BaseModel):
    """Payload para concessão de perfil administrativo."""

    email: str = Field(
        min_length=5,
        max_length=120,
        description="E-mail do novo administrador",
    )


@router.get("/usuarios", summary="Listar administradores autorizados")
async def listar_administradores(operador: dict = Depends(verificar_admin_ou_suporte)):
    """Retorna todos os e-mails com permissões administrativas e de suporte."""
    admins = sorted(list(obter_administradores()))
    return {
        "sucesso": True,
        "super_admin": SUPER_ADMIN,
        "total": len(admins),
        "administradores": admins,
        "solicitante": operador.get("identificador"),
    }


@router.post("/usuarios", summary="Adicionar novo administrador (exclusivo Super Admin)")
async def delegar_administrador(
    payload: NovoAdminRequest,
    operador: dict = Depends(verificar_admin_ou_suporte),
):
    """Permite que apenas admin@example.com adicione novos administradores."""
    solicitante = operador.get("email") or operador.get("identificador", "")
    if not operador.get("e_super_admin") and solicitante.lower() != SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Apenas o Super Admin canônico ({SUPER_ADMIN}) pode delegar acessos administrativos.",
        )

    sucesso = adicionar_administrador(payload.email, solicitante_email=solicitante)
    if not sucesso:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Não foi possível adicionar o administrador. Verifique o formato do e-mail.",
        )

    return {
        "sucesso": True,
        "mensagem": f"Usuário {payload.email} adicionado à lista de administradores autorizados.",
        "administradores": sorted(list(obter_administradores())),
    }


@router.delete("/usuarios/{email:path}", summary="Remover administrador (exclusivo Super Admin)")
async def revogar_administrador(
    email: str,
    operador: dict = Depends(verificar_admin_ou_suporte),
):
    """Remove um administrador delegado (o Super Admin nunca pode ser removido)."""
    solicitante = operador.get("email") or operador.get("identificador", "")
    if not operador.get("e_super_admin") and solicitante.lower() != SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Apenas o Super Admin canônico ({SUPER_ADMIN}) pode revogar acessos.",
        )

    sucesso = remover_administrador(email, solicitante_email=solicitante)
    if not sucesso:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Não foi possível remover '{email}'. O Super Admin não pode ser removido.",
        )

    return {
        "sucesso": True,
        "mensagem": f"Acesso administrativo revogado com sucesso para {email}.",
        "administradores": sorted(list(obter_administradores())),
    }
