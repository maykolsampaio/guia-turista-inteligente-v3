"""Serviço de Inteligência Artificial Generativa com Google Gemini.

Suporta:
- Orquestração assíncrona concorrente e streaming de Server-Sent Events (SSE)
- Síntese sensível ao clima real (temperatura, precipitação e vento)
- Síntese focada em identidade cultural, gastronomia e orientações práticas de clima
- Perfis de viajante (Cultural, Gastronômico, Ecoturismo, Família, Econômico)
- Fallback determinístico rico para execução offline ou sem chave de API
"""

import asyncio
import logging
from collections.abc import AsyncGenerator
from typing import Any

from app.core.config import GEMINI_KEY
from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

# Catálogo Curado de Perfis de Viajante
ESTILOS_VIAGEM: dict[str, dict[str, str]] = {
    "cultural": {
        "label": "Cultural & Histórico",
        "foco": "Patrimônio arquitetônico, centros históricos, museus e manifestações artísticas locais.",
        "icone": "🏛️",
    },
    "gastronomico": {
        "label": "Gastronômico & Boêmio",
        "foco": "Culinária típica regional, botecos autênticos, feiras gastronômicas e restaurantes tradicionais.",
        "icone": "🍲",
    },
    "ecoturismo": {
        "label": "Ecoturismo & Aventura",
        "foco": "Trilhas ecológicas, cachoeiras, mirantes naturais, praias e contato imersivo com a natureza.",
        "icone": "🌿",
    },
    "familia": {
        "label": "Família & Conforto",
        "foco": "Passeios tranquilos, acessibilidade para todas as idades, segurança e lazer com ritmo leve.",
        "icone": "👨‍👩‍👧‍👦",
    },
    "economico": {
        "label": "Econômico & Mochileiro",
        "foco": "Atrações gratuitas ou de baixo custo, transporte público e refeições com excelente custo-benefício.",
        "icone": "🎒",
    },
}

MODELOS_GEMINI_PREFERENCIAIS = [
    "gemini-flash-lite-latest",
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-3.8-flash",
    "gemini-flash-latest",
]


def _obter_dados_perfis(estilo_viagem: str) -> tuple[str, str]:
    """Extrai rótulos e focos combinados para um ou mais perfis de viajante."""
    chaves = [
        e.strip().lower()
        for e in str(estilo_viagem).split(",")
        if e.strip().lower() in ESTILOS_VIAGEM
    ]
    if not chaves:
        chaves = ["cultural"]
    perfis = [ESTILOS_VIAGEM[k] for k in chaves]
    label_combinado = " + ".join(p["label"] for p in perfis)
    foco_combinado = " | ".join(f"{p['label']}: {p['foco']}" for p in perfis)
    return label_combinado, foco_combinado


def montar_prompt_guia(
    destino: str,
    dias_estadia: int = 1,
    estilo_viagem: str = "cultural",
    clima_info: dict[str, Any] | None = None,
    atrativos: list[str] | None = None,
    gastronomia: list[str] | None = None,
    idioma: str = "pt-BR",
) -> str:
    """Constrói o prompt estruturado incorporando clima real, dias, estilos de viagem e idioma."""
    nome_alvo = destino.strip() if destino and destino.strip() else "Brasil"
    _ = max(1, min(5, dias_estadia))
    label_perfil, foco_perfil = _obter_dados_perfis(estilo_viagem)

    # Extrai telemetria climática
    clima = clima_info or {}
    temperatura = clima.get("temperatura", "Agradável")
    condicao = clima.get("condicao", "Tempo estável")
    sensacao = clima.get("sensacao", temperatura)
    vento = clima.get("vento", "Brisa leve")

    atrativos_txt = (
        ", ".join(atrativos[:6])
        if atrativos
        else "Principais marcos históricos e naturais da cidade"
    )
    gastronomia_txt = (
        ", ".join(gastronomia[:5])
        if gastronomia
        else "Pratos típicos regionais e culinária popular"
    )

    instrucoes_idioma_map = {
        "en-US": "Respond strictly in English (en-US). Keep proper Brazilian place names original.",
        "zh-CN": "请严格使用中文普通话（简体中文 zh-CN）回答。保留巴西地名和专有名词原文。",
        "hi-IN": "कृपया पूरी तरह से हिंदी (Hindi - hi-IN) में उत्तर दें। ब्राज़ीलियाई मूल स्थानों के नाम सुरक्षित रखें।",
        "es-ES": "Responde estrictamente en Español (es-ES). Mantén los nombres propios brasileños originales.",
        "fr-FR": "Répondez strictement en Français (fr-FR). Conservez les noms propres brésiliens originaux.",
        "ar-SA": "يرجى الإجابة بدقة باللغة العربية (ar-SA). حافظ على الأسماء الأصلية للأماكن البرازيلية.",
        "bn-BD": "অনুগ্রহ করে কঠোরভাবে বাংলা (Bengali - bn-BD) ভাষায় উত্তর দিন। মূল ব্রাজিলীয় স্থাননাম অপরিবর্তিত রাখুন।",
        "ru-RU": "Отвечайте строго на русском языке (ru-RU). Сохраняйте оригинальные бразильские топонимы.",
        "pt-BR": "Responda estritamente em Português do Brasil (pt-BR).",
        "ur-PK": "براہ کرم مکمل طور پر اردو (Urdu - ur-PK) میں جواب دیں۔ برازیلی مقامات کے اصل نام برقرار رکھیں۔",
        "id-ID": "Jawablah dengan tegas dalam Bahasa Indonesia (id-ID). Pertahankan nama tempat asli Brasil.",
    }
    instrucao_idioma = instrucoes_idioma_map.get(
        idioma,
        instrucoes_idioma_map.get(
            idioma.split("-")[0] if "-" in idioma else "pt-BR",
            "Responda estritamente em Português do Brasil (pt-BR).",
        ),
    )

    return (
        f"Você é um assistente de viagens prático, ágil e ultra-objetivo. Seu objetivo é gerar um guia de bordo minimalista, claro e direto ao ponto, otimizado para leitura rápida no celular (leitura em menos de 30 segundos).\n"
        f"Gere um guia conciso para o destino '{nome_alvo}'.\n\n"
        f"IDIOMA OBRIGATÓRIO: {instrucao_idioma}\n\n"
        f"--- CONTEXTO E PARÂMETROS DO VIAJANTE ---\n"
        f"• Perfil do Viajante: {label_perfil} ({foco_perfil})\n"
        f"• Clima Atual no Destino: {temperatura} ({condicao}), Sensação térmica: {sensacao}, Ventos: {vento}\n"
        f"• Pontos Turísticos Catalogados: {atrativos_txt}\n"
        f"• Referências Gastronômicas: {gastronomia_txt}\n\n"
        f"--- REGRAS DE CONCISÃO ABSOLUTA E ESTILO (MANDATÓRIO) ---\n"
        f"1. SIMPLICIDADE E OBJETIVIDADE: Seja telegráfico, direto e funcional. Cada seção deve conter estritamente 1 frase curta (teto de 15 a 20 palavras por item). PROIBIDO produzir parágrafos longos, introduções narrativas ('A jornada começa...', 'pulsa no coração...'), adjetivos floreados ou digressões poéticas.\n"
        f"2. SEM EMOJIS: Não utilize emojis em nenhuma parte do texto (títulos ou parágrafos).\n"
        f"3. INTEGRAÇÃO CLIMÁTICA PRÁTICA: Em 'Orientações Práticas e Clima', cite a temperatura ({temperatura}) e a condicao ({condicao}) de forma prática em 1 frase curta.\n"
        f"4. SINTONIA COM O PERFIL '{label_perfil}': Selecione apenas as recomendações essenciais alinhadas a esse perfil.\n"
        f"5. VERACIDADE FACTUAL E SALVAGUARDA ANTI-ALUCINAÇÃO (MANDATÓRIO):\n"
        f"   - Jamais invente nomes de restaurantes, quiosques, bares, pousadas ou atrações comerciais inexistentes.\n"
        f"   - Recomende apenas estabelecimentos e atrações reais consolidadas do município '{nome_alvo}'.\n"
        f"   - Caso não tenha certeza factual absoluta sobre estabelecimentos comerciais específicos no destino, apresente os pratos típicos e indique onde saborear de forma genérica (ex: nos mercados municipais, nos restaurantes tradicionais do centro histórico, nos quiosques da orla), NUNCA crie marcas ou nomes fictícios.\n"
        f"   - Não atribua atrações de cidades vizinhas ou de outros estados ao destino '{nome_alvo}'.\n\n"
        f"ESTRUTURA OBRIGATÓRIA (siga estritamente os títulos e limites de tamanho):\n\n"
        f"Identidade e Atmosfera Local\n"
        f"[Apenas 1 frase curta de até 20 palavras resumindo a essência de {nome_alvo}]\n\n"
        f"Tradições Gastronômicas\n"
        f"[Apenas 1 frase curta de até 20 palavras citando 2 a 3 sabores típicos e onde encontrá-los]\n\n"
        f"Orientações Práticas e Clima\n"
        f"[Apenas 1 frase curta de até 20 palavras com dica prática de horário/vestuário para o clima atual]"
    )


async def _executar_gemini_async(prompt: str) -> str | None:
    """Executa a chamada assíncrona nativa com timeout defensivo e Google Search Grounding via client.aio."""
    if not GEMINI_KEY:
        return None
    try:
        client_ai = genai.Client(api_key=GEMINI_KEY)
        for modelo in MODELOS_GEMINI_PREFERENCIAIS:
            try:
                # 1. Tenta com Google Search Grounding e baixa temperatura para eliminar alucinações
                try:
                    config_grounding = types.GenerateContentConfig(
                        temperature=0.2,
                        max_output_tokens=600,
                        tools=[types.Tool(google_search=types.GoogleSearch())],
                    )
                    res = await asyncio.wait_for(
                        client_ai.aio.models.generate_content(
                            model=modelo,
                            contents=prompt,
                            config=config_grounding,
                        ),
                        timeout=9.0,
                    )
                except Exception as exc_grounding:
                    logger.debug(
                        "Grounding com Google Search indisponível no modelo %s: %s. Tentando chamada direta com temperatura 0.2.",
                        modelo,
                        exc_grounding,
                    )
                    config_direto = types.GenerateContentConfig(
                        temperature=0.2,
                        max_output_tokens=600,
                    )
                    res = await asyncio.wait_for(
                        client_ai.aio.models.generate_content(
                            model=modelo,
                            contents=prompt,
                            config=config_direto,
                        ),
                        timeout=7.5,
                    )
                if res and res.text:
                    return str(res.text).strip()
            except Exception as exc_mod:
                logger.debug("Modelo Gemini %s indisponível: %s", modelo, exc_mod)
                continue
    except Exception as exc:
        logger.warning("Falha na chamada Gemini assíncrona nativa: %s", exc)
    return None


async def gerar_guia_ia_async(
    destino: str,
    dias_estadia: int = 1,
    estilo_viagem: str = "cultural",
    clima_info: dict[str, Any] | None = None,
    atrativos: list[str] | None = None,
    gastronomia: list[str] | None = None,
    idioma: str = "pt-BR",
) -> tuple[str, dict[str, Any]]:
    """Gera a síntese completa adaptada a clima, dias, perfil e idioma via corrotinas assíncronas nativas."""
    nome_alvo = destino.strip() if destino and destino.strip() else "Brasil"
    prompt = montar_prompt_guia(
        destino=nome_alvo,
        dias_estadia=dias_estadia,
        estilo_viagem=estilo_viagem,
        clima_info=clima_info,
        atrativos=atrativos,
        gastronomia=gastronomia,
        idioma=idioma,
    )

    try:
        texto = await _executar_gemini_async(prompt)
        if texto:
            return texto, {
                "status": "sucesso",
                "modelo": "Google Gemini AI",
                "mensagem": "Guia gerado por IA com sucesso",
                "dias_estadia": dias_estadia,
                "estilo_viagem": estilo_viagem,
                "idioma": idioma,
            }
    except Exception as exc:
        logger.warning("Erro na orquestração assíncrona de IA: %s", exc)
        return (
            _gerar_guia_fallback(nome_alvo, dias_estadia, estilo_viagem, clima_info, idioma=idioma),
            {"status": "erro_ia", "mensagem": str(exc)},
        )

    return (
        _gerar_guia_fallback(nome_alvo, dias_estadia, estilo_viagem, clima_info, idioma=idioma),
        {
            "status": "aviso_fallback",
            "mensagem": "Chave Gemini ausente ou cota excedida.",
            "dias_estadia": dias_estadia,
            "estilo_viagem": estilo_viagem,
            "idioma": idioma,
        },
    )


async def gerar_resposta_chat_roteiro_async(
    mensagens: list[dict[str, str]],
    contexto_viagem: dict[str, Any] | None = None,
    idioma: str = "pt-BR",
) -> str:
    """Processa mensagem no chat interativo do roteiro do viajante via Gemini.

    Permite que o usuário forneça detalhes específicos (preferências, ritmo,
    crianças/idosos, paradas) e receba recomendações dinâmicas e personalizadas.
    """
    ctx = contexto_viagem or {}
    origem = ctx.get("origem", "Origem")
    destino = ctx.get("destino", "Destino")
    postos = ctx.get("postos_parada", [])
    clima = ctx.get("clima", {})

    instrucoes_chat_map = {
        "en-US": "Respond in English (en-US).",
        "zh-CN": "请使用中文普通话（简体中文）回答。",
        "hi-IN": "कृपया हिंदी (Hindi) में उत्तर दें।",
        "es-ES": "Responde en Español (es-ES).",
        "fr-FR": "Répondez en Français (fr-FR).",
        "ar-SA": "يرجى الرد باللغة العربية.",
        "bn-BD": "অনুগ্রহ করে বাংলায় উত্তর দিন।",
        "ru-RU": "Отвечайте на русском языке.",
        "pt-BR": "Responda em Português do Brasil (pt-BR).",
        "ur-PK": "براہ کرم اردو میں جواب دیں۔",
        "id-ID": "Jawablah dalam Bahasa Indonesia.",
    }
    instrucao_idioma = instrucoes_chat_map.get(
        idioma,
        instrucoes_chat_map.get(
            idioma.split("-")[0] if "-" in idioma else "pt-BR",
            "Responda em Português do Brasil (pt-BR).",
        ),
    )

    instrucoes_sistema = (
        f"Você é o Guia Virtual Inteligente especializado em viagens rodoviárias no Brasil.\n"
        f"{instrucao_idioma}\n"
        f"Contexto Atual da Viagem:\n"
        f"- Trajeto: {origem} até {destino}\n"
        f"- Clima no destino: {clima.get('temperatura', 'agradável')} ({clima.get('condicao', 'estável')})\n"
        f"- Paradas sugeridas / postos: {', '.join([str(p.get('nome', 'Posto')) for p in postos[:3]]) if postos else 'Não definidas'}\n\n"
        f"Diretrizes:\n"
        f"1. Seja cordial, direto, objetivo e prestativo.\n"
        f"2. Ajude o viajante a definir o melhor roteiro com base em suas preferências (ritmo, quem viaja junto, alimentação, horários).\n"
        f"3. Se o viajante pedir para fechar o roteiro ou confirmar, monte um resumo estruturado por turnos ou paradas pronto para ser enviado por WhatsApp ou E-mail.\n"
        f"4. Evite poluição de emojis e parágrafos extensos."
    )

    # Monta histórico de conversa
    historico_texto = []
    for msg in mensagens:
        role = "Viajante" if msg.get("role") in ("user", "usuario") else "Assistente"
        historico_texto.append(f"{role}: {msg.get('content', '')}")

    prompt_chat = (
        f"{instrucoes_sistema}\n\nHistórico da Conversa:\n"
        + "\n".join(historico_texto)
        + "\n\nAssistente:"
    )

    texto = await _executar_gemini_async(prompt_chat)
    if texto:
        return texto

    # Fallback conversacional determinístico
    mensagens_texto = (
        " ".join([m.get("content", "").lower() for m in mensagens[-3:]]) if mensagens else ""
    )
    palavras_finalizar = [
        "finalizar",
        "whatsapp",
        "email",
        "e-mail",
        "fechar",
        "concluir",
        "enviar",
        "itinerary",
        "send",
        "finish",
        "finalize",
        "receive",
        "roteiro",
        "itinerario",
        "terminer",
        "envoyer",
        "completo",
        "готово",
        "отправить",
        "भेजें",
        "समाप्त",
        "ارسال",
        "إنهاء",
        "发送",
        "完成",
        "পাঠান",
        "সমাপ্ত",
        "kirim",
        "selesai",
    ]
    is_finalizacao = any(k in mensagens_texto for k in palavras_finalizar)

    respostas_finalizar = {
        "en-US": f"Your customized itinerary for {destino} has been synthesized! You can now send it via E-mail or WhatsApp using the actions below.",
        "zh-CN": f"您前往 {destino} 的专属行程路线已规划完成！您可以使用下方的快捷操作通过电子邮件或 WhatsApp 发送该方案。",
        "hi-IN": f"{destino} के लिए आपका व्यक्तिगत यात्रा कार्यक्रम तैयार कर दिया गया है! अब आप नीचे दिए गए विकल्पों से इसे व्हाट्सएप या ईमेल द्वारा भेज सकते हैं।",
        "es-ES": f"¡Tu itinerario personalizado para {destino} ha sido finalizado! Ahora puedes enviarlo por correo electrónico o WhatsApp con los botones a continuación.",
        "fr-FR": f"Votre itinéraire personnalisé pour {destino} a été synthétisé avec succès ! Vous pouvez l'envoyer par E-mail ou WhatsApp via les boutons ci-dessous.",
        "ar-SA": f"تم إعداد مسار رحلتك المخصص إلى {destino} بنجاح! يمكنك الآن إرساله عبر البريد الإلكتروني أو واتساب باستخدام الأزرار أدناه.",
        "bn-BD": f"{destino}-এর জন্য আপনার ব্যক্তিগত ভ্রমণ পরিকল্পনা সফলভাবে প্রস্তুত করা হয়েছে! আপনি নীচের বোতামগুলি ব্যবহার করে এটি হোয়াটসঅ্যাপ বা ইমেলের মাধ্যমে পাঠাতে পারেন।",
        "ru-RU": f"Ваш индивидуальный маршрут в {destino} успешно сформирован! Вы можете отправить его по электронной почте или в WhatsApp с помощью кнопок ниже.",
        "ur-PK": f"{destino} کے لیے آپ کا ذاتی سفری منصوبہ کامیابی سے تیار کر لیا گیا ہے! اب آپ نیچے دیے گئے بٹنوں کے ذریعے اسے ای میل یا واٹس ایپ پر بھیج سکتے ہیں۔",
        "id-ID": f"Rencana perjalanan khusus Anda ke {destino} telah berhasil disusun! Anda dapat mengirimkannya melalui E-mail atau WhatsApp menggunakan tombol di bawah ini.",
        "pt-BR": f"Seu roteiro personalizado para {destino} foi consolidado com sucesso! Você pode disparar o envio multicanal (E-mail ou WhatsApp) pelos botões abaixo.",
    }

    respostas_conversa = {
        "en-US": f"Great! Considering your journey from {origem} to {destino}, what travel pace do you prefer (fast stops or leisurely exploration) and are there any dietary or accessibility preferences?",
        "zh-CN": f"太好了！关于您从 {origem} 到 {destino} 的行程，您更倾向于哪种节奏（快速直达还是休闲文化与美食探索），是否与家人同行？",
        "hi-IN": f"बहुत बढ़िया! {origem} से {destino} तक की यात्रा के लिए, आप किस तरह की गति पसंद करते हैं (त्वरित ठहराव या दर्शनीय स्थलों की सैर) और क्या आप परिवार के साथ यात्रा कर रहे हैं?",
        "es-ES": f"¡Excelente! Para tu viaje de {origem} a {destino}, ¿qué ritmo prefieres (paradas rápidas o turismo tranquilo) y viajas con niños o personas mayores?",
        "fr-FR": f"Parfait ! Pour votre voyage de {origem} à {destino}, quel rythme préférez-vous (trajet direct ou arrêts culturels et gastronomiques) et voyagez-vous en famille ?",
        "ar-SA": f"رائع! بالنسبة لرحلتك من {origem} إلى {destino}، ما هو الإيقاع المفضل لديك (توقفات سريعة أم استكشاف هادئ) وهل تسافر بصحبة العائلة؟",
        "bn-BD": f"চমৎকার! {origem} থেকে {destino} পর্যন্ত ভ্রমণের জন্য আপনার পছন্দের গতি কেমন (দ্রুত ভ্রমণ নাকি দর্শনীয় স্থানে বিরতি) এবং আপনি কি পরিবারের সাথে ভ্রমণ করছেন?",
        "ru-RU": f"Отлично! Планируя поездку из {origem} в {destino}, какой темп вы предпочитаете (быстрые остановки или неторопливый туризм) и путешествуете ли вы с семьей?",
        "ur-PK": f"بہترین! {origem} سے {destino} کے سفر کے لیے آپ کس رفتار کو ترجیح دیتے ہیں (تیز رفتار اسٹاپس یا پرسکون سیاحت) اور کیا آپ فیملی کے ساتھ سفر کر رہے ہیں؟",
        "id-ID": f"Bagus sekali! Mempertimbangkan perjalanan Anda dari {origem} ke {destino}, ritme apa yang Anda sukai (perjalanan langsung atau eksplorasi budaya dan kuliner) dan apakah Anda bepergian bersama keluarga?",
        "pt-BR": f"Perfeito! Pensando no seu trajeto de {origem} para {destino}, qual é o ritmo ideal para você (viagem direta com foco em chegada ou com paradas culturais e gastronômicas) e você viaja com família, crianças ou idosos?",
    }

    tabela = respostas_finalizar if is_finalizacao else respostas_conversa
    return tabela.get(
        idioma, tabela.get(idioma.split("-")[0] if "-" in idioma else "pt-BR", tabela["pt-BR"])
    )


async def gerar_guia_ia_stream_async(
    destino: str,
    dias_estadia: int = 1,
    estilo_viagem: str = "cultural",
    clima_info: dict[str, Any] | None = None,
    atrativos: list[str] | None = None,
    gastronomia: list[str] | None = None,
) -> AsyncGenerator[str, None]:
    """Transmite os fragmentos do guia gerado via Server-Sent Events (SSE).

    Caso a chave do Gemini esteja indisponível ou ocorra falha de rede, transmite
    o roteiro fallback estruturado progressivamente para manter a experiência
    fluida de digitação na interface.
    """
    nome_alvo = destino.strip() if destino and destino.strip() else "Brasil"
    prompt = montar_prompt_guia(
        destino=nome_alvo,
        dias_estadia=dias_estadia,
        estilo_viagem=estilo_viagem,
        clima_info=clima_info,
        atrativos=atrativos,
        gastronomia=gastronomia,
    )

    if GEMINI_KEY:
        try:
            client_ai = genai.Client(api_key=GEMINI_KEY)
            for modelo in MODELOS_GEMINI_PREFERENCIAIS:
                try:
                    stream = await client_ai.aio.models.generate_content_stream(
                        model=modelo,
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            temperature=0.2,
                            max_output_tokens=600,
                        ),
                    )
                    tem_conteudo = False
                    async for chunk in stream:
                        if chunk.text:
                            tem_conteudo = True
                            yield chunk.text
                    if tem_conteudo:
                        return
                except Exception as exc_modelo:
                    logger.debug(
                        "Tentativa no modelo %s falhou no streaming: %s", modelo, exc_modelo
                    )
                    continue
        except Exception as exc:
            logger.warning(
                "Falha geral no streaming do Gemini: %s. Utilizando fallback progressivo.", exc
            )

    # Fallback progressivo com cadência natural de digitação
    fallback_texto = _gerar_guia_fallback(nome_alvo, dias_estadia, estilo_viagem, clima_info)
    palavras = fallback_texto.split(" ")
    buffer_chunk = []
    for p in palavras:
        buffer_chunk.append(p)
        if len(buffer_chunk) >= 4:
            yield " ".join(buffer_chunk) + " "
            buffer_chunk = []
            await asyncio.sleep(0.02)
    if buffer_chunk:
        yield " ".join(buffer_chunk)


def _gerar_guia_fallback(
    destino: str,
    dias_estadia: int = 1,
    estilo_viagem: str = "cultural",
    clima_info: dict[str, Any] | None = None,
    idioma: str = "pt-BR",
) -> str:
    """Fallback didático offline humanizado, sóbrio, resumido e adaptado ao idioma."""
    label_perfil, _ = _obter_dados_perfis(estilo_viagem)
    clima = clima_info or {}
    temperatura = clima.get("temperatura", "28°C")
    condicao = clima.get("condicao", "Ensolarado")

    if idioma == "en-US":
        dica_clima = f"With {condicao.lower()} conditions ({temperatura}), enjoy outdoor walks in the morning."
        return (
            f"Identity and Local Atmosphere\n"
            f"{destino} stands out for its unique cultural heritage, warm hospitality and experiences tailored for {label_perfil.lower()}.\n\n"
            f"Gastronomic Highlights\n"
            f"Enjoy traditional local dishes prepared with fresh ingredients at traditional restaurants.\n\n"
            f"Practical Advice and Weather\n"
            f"{dica_clima} Wear comfortable walking shoes and stay hydrated."
        )

    if idioma == "es-ES":
        dica_clima = f"Con tiempo de {condicao.lower()} ({temperatura}), aproveche los paseos al aire libre por la mañana."
        return (
            f"Identidad y Atmósfera Local\n"
            f"{destino} se distingue por su riqueza cultural, hospitalidad única y experiencias ideales para {label_perfil.lower()}.\n\n"
            f"Tradiciones Gastronómicas\n"
            f"Deguste platos típicos locales preparados con ingredientes frescos en mercados y restaurantes tradicionales.\n\n"
            f"Consejos Prácticos y Clima\n"
            f"{dica_clima} Lleve calzado cómodo para caminar y manténgase hidratado."
        )

    if idioma == "fr-FR":
        dica_clima = f"Par temps {condicao.lower()} ({temperatura}), privilégiez les promenades en plein air en matinée."
        return (
            f"Identité et Atmosphère Locale\n"
            f"{destino} se distingue par sa richesse culturelle, son hospitalité unique et ses expériences adaptées pour {label_perfil.lower()}.\n\n"
            f"Traditions Gastronomiques\n"
            f"Dégustez des plats typiques préparés avec des ingrédients frais dans les marchés et restaurants traditionnels.\n\n"
            f"Conseils Pratiques et Météo\n"
            f"{dica_clima} Portez des chaussures de marche confortables et hydratez-vous régulièrement."
        )

    if idioma == "zh-CN":
        return (
            f"城市特色与当地风情\n"
            f"{destino} 拥有独特的文化底蕴与热情好客的人文氛围，为偏好 {label_perfil} 的旅行者提供理想的探索体验。\n\n"
            f"美食传统与地道风味\n"
            f"品尝采用当地新鲜食材精心烹制的传统地道风味，可在市政市场及传统餐馆中尽情探索。\n\n"
            f"实用建议与实时天气\n"
            f"当前气温 {temperatura}（{condicao}），建议穿着舒适的徒步鞋并在出行途中保持水分充足。"
        )

    if idioma == "hi-IN":
        return (
            f"स्थानीय पहचान और माहौल\n"
            f"{destino} अपनी सांस्कृतिक विरासत, आतिथ्य और {label_perfil} के अनुरूप अनुभवों के लिए जाना जाता है।\n\n"
            f"पारंपरिक खान-पान और व्यंजन\n"
            f"स्थानीय बाजारों और पारंपरिक भोजनालयों में ताजी सामग्री से बने स्वादिष्ट पारंपरिक व्यंजनों का आनंद लें।\n\n"
            f"व्यावहारिक सलाह और मौसम\n"
            f"वर्तमान मौसम {temperatura} ({condicao}) है। आरामदायक जूते पहनें और पर्याप्त पानी पीते रहें।"
        )

    if idioma == "ar-SA":
        return (
            f"الهوية والأجواء المحلية\n"
            f"تتميز {destino} بهويتها الثقافية الغنية وحسن الضيافة وتجاربها المثالية لعشاق {label_perfil}.\n\n"
            f"التقاليد الذواقة والأطباق\n"
            f"استمتع بتذوق الأطباق التقليدية المحضرة بمكونات طازجة في الأسواق المحلية والمطاعم العريقة.\n\n"
            f"نصائح عملية وحالة الطقس\n"
            f"الطقس الحالي {temperatura} ({condicao}). ارتدِ أحذية مريحة للمشي وحافظ على شرب الماء بانتظام."
        )

    if idioma == "bn-BD":
        return (
            f"স্থানীয় পরিচয় ও পরিবেশ\n"
            f"{destino} তার সাংস্কৃতিক ঐতিহ্য, আতিথেয়তা এবং {label_perfil} এর উপযোগী চমৎকার অভিজ্ঞতার জন্য সুপরিচিত।\n\n"
            f"ঐতিহ্যবাহী খাবার ও স্বাদ\n"
            f"স্থানীয় বাজার ও ঐতিহ্যবাহী রেস্তোরাঁয় তাজা উপাদানে তৈরি জনপ্রিয় খাবারের স্বাদ নিন।\n\n"
            f"ব্যবহারিক পরামর্শ ও আবহাওয়া\n"
            f"বর্তমান তাপমাত্রা {temperatura} ({condicao})। আরামদায়ক জুতো ব্যবহার করুন এবং পর্যাপ্ত পানি পান করুন।"
        )

    if idioma == "ru-RU":
        return (
            f"Атмосфера и колорит города\n"
            f"{destino} отличается богатым культурным наследием, гостеприимством и маршрутами для профиля {label_perfil.lower()}.\n\n"
            f"Гастрономические традиции\n"
            f"Попробуйте аутентичные региональные блюда из свежих продуктов на городских рынках и в колоритных ресторанах.\n\n"
            f"Практические советы и погода\n"
            f"Погода: {condicao.lower()} ({temperatura}). Надевайте удобную обувь для прогулок и пейте больше воды."
        )

    if idioma == "ur-PK":
        return (
            f"مقامی شناخت اور ماحول\n"
            f"{destino} اپنے شاندار ثقافتی ورثے، روایتی مہمان نوازی اور {label_perfil} کے لیے یادگار تجربات کی بدولت نمایاں ہے۔\n\n"
            f"روایتی کھانے اور ذائقے\n"
            f"مقامی بازاروں اور روایتی کھانوں کے مراکز میں تازہ اجزاء سے تیار کردہ روایتی کھانوں سے لطف اندوز ہوں۔\n\n"
            f"عملی مشورے اور موسم\n"
            f"موجودہ موسم {temperatura} ({condicao}) ہے۔ آرام دہ جوتے پہنیں اور سفر کے دوران پانی پیتے رہیں۔"
        )

    if idioma == "id-ID":
        return (
            f"Identitas dan Suasana Lokal\n"
            f"{destino} menonjol dengan warisan budaya yang kaya, keramahan hangat, dan pengalaman terbaik untuk {label_perfil.lower()}.\n\n"
            f"Tradisi Kuliner Khas\n"
            f"Nikmati hidangan khas setempat yang disiapkan dari bahan-bahan segar di pasar dan restoran tradisional.\n\n"
            f"Saran Praktis dan Cuaca\n"
            f"Kondisi cuaca {condicao.lower()} ({temperatura}). Kenakan sepatu berjalan yang nyaman dan jaga hidrasi tubuh."
        )

    # Orientação adaptada ao clima em pt-BR
    cond_lower = condicao.lower()
    if any(c in cond_lower for c in ["chuva", "chuvoso", "tempestade", "nublado"]):
        dica_clima = f"Com {condicao.lower()} ({temperatura}), priorize visitas a museus e centros culturais cobertos."
    else:
        dica_clima = f"Com tempo de {condicao.lower()} ({temperatura}), prefira passeios ao ar livre nas primeiras horas da manhã."

    return (
        f"Identidade e Atmosfera Local\n"
        f"{destino} destaca-se pela rica identidade cultural, acolhimento genuíno e experiências ideais para quem busca {label_perfil.lower()}.\n\n"
        f"Tradições Gastronômicas\n"
        f"Destaque para pratos típicos artesanais preparados com ingredientes frescos da região, facilmente encontrados nos mercados municipais e restaurantes tradicionais.\n\n"
        f"Orientações Práticas e Clima\n"
        f"{dica_clima} Use calçados confortáveis para caminhada e mantenha hidratação constante."
    )
