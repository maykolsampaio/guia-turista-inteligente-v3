import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { enviarMensagemChatRoteiro, despacharRoteiroN8N } from '../services/api';
import { useI18n } from '../i18n/I18nContext';
import {
  obterEtapasChat,
  comporPromptSintese,
  gerarSinteseFallback,
} from './chatSteps';

/**
 * Componente ChatRoteiro - Assistente Interativo de Roteiro com Gemini AI.
 * 
 * Interação inovadora e guiada passo a passo (uma pergunta de cada vez) com opções em botões
 * táteis. Nos botões onde o clique já é a informação, a conversa processa e avança imediatamente.
 * O campo de escrita é aberto estritamente quando a opção demandar texto personalizado.
 */
export default function ChatRoteiro({ dadosViagem, usuario, abaAtiva, onToast }) {
  const { idioma } = useI18n();

  const textosI18n = {
    'pt-BR': {
      titulo: 'Assistente Interativo de Roteiro',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'Converse com a IA para personalizar paradas, ritmo e experiências antes de viajar.',
      boasVindas:
        'Olá! Sou seu consultor de viagem inteligente. Vamos personalizar sua rota passo a passo! Para começar: qual é o perfil principal desta viagem?',
      placeholder: 'Digite sua mensagem ou preferência de viagem...',
      enviar: 'Enviar mensagem',
      exportarTitulo: 'Despachar Roteiro (n8n):',
      btnWhatsapp: 'Enviar por WhatsApp',
      btnEmail: 'Enviar por E-mail',
      promptWhatsapp: 'Informe seu número com DDD (ex: 86999998888):',
      promptEmail: 'Informe seu endereço de e-mail:',
      sucessoDespacho: 'Roteiro despachado com sucesso via n8n para ',
      erroDespacho: 'Erro ao despachar roteiro para n8n.',
      expandir: 'Expandir para tela cheia',
      minimizar: 'Reduzir janela',
      maisOpcoes: 'Mais opções',
      fechar: 'Recolher assistente',
      reabrir: '💬 Abrir Chat do AI agent',
      limparConversa: 'Reiniciar conversa',
      conversaReiniciada: 'Conversa e consultoria reiniciadas com sucesso.',
      pensando: 'AI agent está pensando na melhor recomendação...',
    },
    'en-US': {
      titulo: 'Interactive Itinerary Assistant',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'Chat with AI to customize stops, pace and local experiences before traveling.',
      boasVindas:
        'Hello! I am your AI Travel Consultant. Let us tailor your route step-by-step! First: what is the main focus of this trip?',
      placeholder: 'Type your message or travel preferences...',
      enviar: 'Send message',
      exportarTitulo: 'Dispatch Itinerary (n8n):',
      btnWhatsapp: 'Send via WhatsApp',
      btnEmail: 'Send via E-mail',
      promptWhatsapp: 'Enter your phone number with country/area code:',
      promptEmail: 'Enter your e-mail address:',
      sucessoDespacho: 'Itinerary dispatched successfully via n8n to ',
      erroDespacho: 'Failed to dispatch itinerary to n8n.',
      expandir: 'Expand to fullscreen',
      minimizar: 'Minimize window',
      maisOpcoes: 'More options',
      fechar: 'Collapse assistant',
      reabrir: '💬 Open AI agent chat',
      limparConversa: 'Reset conversation',
      conversaReiniciada: 'Conversation reset successfully.',
      pensando: 'AI agent is crafting the best recommendations...',
    },
    'es-ES': {
      titulo: 'Asistente Interactivo de Itinerario',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'Chatea con la IA para personalizar paradas, ritmo y experiencias antes de viajar.',
      boasVindas:
        '¡Hola! Soy tu asesor de viajes inteligente. ¡Vamos a personalizar tu ruta paso a paso! Para comenzar: ¿cuál es el perfil principal de este viaje?',
      placeholder: 'Escribe tu mensaje o preferencias de viaje...',
      enviar: 'Enviar mensaje',
      exportarTitulo: 'Despachar Itinerario (n8n):',
      btnWhatsapp: 'Enviar por WhatsApp',
      btnEmail: 'Enviar por E-mail',
      promptWhatsapp: 'Ingrese su número con código de área:',
      promptEmail: 'Ingrese su dirección de correo electrónico:',
      sucessoDespacho: 'Itinerario despachado con éxito vía n8n a ',
      erroDespacho: 'Error al despachar el itinerario a n8n.',
      expandir: 'Expandir a pantalla completa',
      minimizar: 'Reducir ventana',
      maisOpcoes: 'Más opciones',
      fechar: 'Colapsar asistente',
      reabrir: '💬 Abrir Chat de AI agent',
      limparConversa: 'Reiniciar conversación',
      conversaReiniciada: 'Conversación reiniciada con éxito.',
      pensando: 'AI agent está pensando la mejor recomendación...',
    },
    'fr-FR': {
      titulo: 'Assistant d’Itinéraire Interactif',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'Échangez avec l’IA pour personnaliser vos arrêts, votre rythme et vos expériences.',
      boasVindas:
        'Bonjour ! Je suis votre conseiller voyage intelligent. Personnalisons votre trajet étape par étape ! Pour commencer : quel est le profil principal de ce voyage ?',
      placeholder: 'Écrivez votre message ou vos préférences...',
      enviar: 'Envoyer le message',
      exportarTitulo: 'Expédier l’Itinéraire (n8n) :',
      btnWhatsapp: 'Envoyer par WhatsApp',
      btnEmail: 'Envoyer par E-mail',
      promptWhatsapp: 'Indiquez votre numéro avec indicatif pays :',
      promptEmail: 'Indiquez votre adresse e-mail :',
      sucessoDespacho: 'Itinéraire expédié avec succès via n8n vers ',
      erroDespacho: 'Erreur lors de l’expédition de l’itinéraire vers n8n.',
      expandir: 'Agrandir en plein écran',
      minimizar: 'Réduire la fenêtre',
      maisOpcoes: 'Plus d’options',
      fechar: 'Réduire l’assistant',
      reabrir: '💬 Ouvrir le Chat AI agent',
      limparConversa: 'Réinitialiser la conversation',
      conversaReiniciada: 'Conversation réinitialisée avec succès.',
      pensando: 'AI agent réfléchit aux meilleures recommandations...',
    },
    'zh-CN': {
      titulo: '智能路线互动助理',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: '与 AI 交流，在出发前定制经停点、行程节奏和地道体验。',
      boasVindas:
        '您好！我是您的智能旅行顾问。让我们一步步为您定制路线！首先：这次旅行的主要偏好是什么？',
      placeholder: '请输入您的要求或偏好...',
      enviar: '发送消息',
      exportarTitulo: '分发行程路线 (n8n)：',
      btnWhatsapp: '通过 WhatsApp 发送',
      btnEmail: '通过电子邮件发送',
      promptWhatsapp: '请输入带国际区号的手机号码：',
      promptEmail: '请输入您的电子邮箱地址：',
      sucessoDespacho: '行程路线已成功通过 n8n 发送至 ',
      erroDespacho: '通过 n8n 发送行程路线失败。',
      expandir: '全屏展开',
      minimizar: '最小化窗口',
      maisOpcoes: '更多选项',
      fechar: '折叠助手',
      reabrir: '💬 打开 AI agent 对话',
      limparConversa: '重新开始对话',
      conversaReiniciada: '对话已成功重置。',
      pensando: 'AI agent 正在为您规划最佳推荐...',
    },
    'hi-IN': {
      titulo: 'इंटरएक्टिव यात्रा सहायक',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'यात्रा से पहले ठहराव, गति और स्थानीय अनुभवों को अनुकूलित करने के लिए एआई से बातचीत करें।',
      boasVindas:
        'नमस्ते! मैं आपका स्मार्ट यात्रा सलाहकार हूँ। आइए चरण-दर-चरण आपका मार्ग तैयार करें! शुरुआत के लिए: इस यात्रा का मुख्य उद्देश्य क्या है?',
      placeholder: 'अपना संदेश या प्राथमिकताएं दर्ज करें...',
      enviar: 'संदेश भेजें',
      exportarTitulo: 'यात्रा कार्यक्रम भेजें (n8n):',
      btnWhatsapp: 'WhatsApp से भेजें',
      btnEmail: 'ईमेल से भेजें',
      promptWhatsapp: 'देश कोड के साथ अपना फ़ोन नंबर दर्ज करें:',
      promptEmail: 'अपना ईमेल पता दर्ज करें:',
      sucessoDespacho: 'यात्रा कार्यक्रम n8n द्वारा सफलतापूर्वक भेज दिया गया ',
      erroDespacho: 'n8n द्वारा यात्रा कार्यक्रम भेजने में त्रुटि हुई।',
      expandir: 'फुलस्क्रीन में देखें',
      minimizar: 'विंडो छोटी करें',
      maisOpcoes: 'अधिक विकल्प',
      fechar: 'सहायक बंद करें',
      reabrir: '💬 AI agent चैट खोलें',
      limparConversa: 'बातचीत रीसेट करें',
      conversaReiniciada: 'बातचीत सफलतापूर्वक रीसेट कर दी गई।',
      pensando: 'AI agent सर्वश्रेष्ठ सिफारिशें तैयार कर रहा है...',
    },
    'ar-SA': {
      titulo: 'مساعد مسار الرحلة التفاعلي',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'تحدث مع الذكاء الاصطناعي لتخصيص محطات التوقف ووتيرة الرحلة والأنشطة قبل السفر.',
      boasVindas:
        'مرحباً! أنا مستشارك الذكي للسفر. دعنا نخصص مسار رحلتك خطوة بخطوة! للبدء: ما هو النمط الرئيسي لهذه الرحلة؟',
      placeholder: 'اكتب رسالتك أو تفضيلات السفر...',
      enviar: 'إرسال الرسالة',
      exportarTitulo: 'إرسال المسار (n8n):',
      btnWhatsapp: 'إرسال عبر واتساب',
      btnEmail: 'إرسال عبر البريد الإلكتروني',
      promptWhatsapp: 'أدخل رقم هاتفك مع رمز الدولة:',
      promptEmail: 'أدخل عنوان بريدك الإلكتروني:',
      sucessoDespacho: 'تم إرسال المسار بنجاح عبر n8n إلى ',
      erroDespacho: 'فشل إرسال المسار عبر n8n.',
      expandir: 'توسيع إلى ملء الشاشة',
      minimizar: 'تصغير النافذة',
      maisOpcoes: 'خيارات إضافية',
      fechar: 'طي المساعد',
      reabrir: '💬 فتح محادثة AI agent',
      limparConversa: 'إعادة ضبط المحادثة',
      conversaReiniciada: 'تمت إعادة ضبط المحادثة بنجاح.',
      pensando: 'يقوم AI agent بصياغة أفضل التوصيات لك...',
    },
    'bn-BD': {
      titulo: 'ইন্টারেক্টিভ ভ্রমণ সহকারী',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'ভ্রমণের আগে স্টপ, গতি এবং অভিজ্ঞতা কাস্টমাইজ করতে এআই এর সাথে আলোচনা করুন।',
      boasVindas:
        'হ্যালো! আমি আপনার স্মার্ট ভ্রমণ পরামর্শক। আসুন ধাপে ধাপে আপনার রুট সাজাই! শুরু করতে: এই ভ্রমণের মূল ধরন কী?',
      placeholder: 'আপনার বার্তা বা ভ্রমণের পছন্দ লিখুন...',
      enviar: 'বার্তা পাঠান',
      exportarTitulo: 'পরিকল্পনা পাঠান (n8n):',
      btnWhatsapp: 'হোয়াটসঅ্যাপে পাঠান',
      btnEmail: 'ইমেইলে পাঠান',
      promptWhatsapp: 'কান্ট্রি কোড সহ আপনার নম্বর লিখুন:',
      promptEmail: 'আপনার ইমেল ঠিকানা লিখুন:',
      sucessoDespacho: 'n8n এর মাধ্যমে ভ্রমণ পরিকল্পনা সফলভাবে পাঠানো হয়েছে ',
      erroDespacho: 'n8n এ পরিকল্পনা পাঠাতে ত্রুটি হয়েছে।',
      expandir: 'পূর্ণ পর্দায় দেখুন',
      minimizar: 'উইন্ডো ছোট করুন',
      maisOpcoes: 'আরও বিকল্প',
      fechar: 'সহকারী বন্ধ করুন',
      reabrir: '💬 AI agent চ্যাট খুলুন',
      limparConversa: 'নতুন করে শুরু করুন',
      conversaReiniciada: 'কথোপকথন সফলভাবে রিসেট হয়েছে।',
      pensando: 'AI agent সেরা সুপারিশ তৈরি করছে...',
    },
    'ru-RU': {
      titulo: 'Интерактивный помощник по маршруту',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'Общайтесь с ИИ, чтобы настроить остановки, темп и впечатления перед поездкой.',
      boasVindas:
        'Здравствуйте! Я ваш умный консультант по путешествиям. Давайте шаг за шагом настроим ваш маршрут! Для начала: какой основной профиль этой поездки?',
      placeholder: 'Введите сообщение или пожелания к поездке...',
      enviar: 'Отправить сообщение',
      exportarTitulo: 'Отправить маршрут (n8n):',
      btnWhatsapp: 'Отправить в WhatsApp',
      btnEmail: 'Отправить по Email',
      promptWhatsapp: 'Введите номер с кодом страны:',
      promptEmail: 'Введите адрес электронной почты:',
      sucessoDespacho: 'Маршрут успешно отправлен через n8n на ',
      erroDespacho: 'Ошибка отправки маршрута через n8n.',
      expandir: 'Развернуть на весь экран',
      minimizar: 'Свернуть окно',
      maisOpcoes: 'Дополнительные действия',
      fechar: 'Скрыть помощника',
      reabrir: '💬 Открыть чат AI agent',
      limparConversa: 'Начать заново',
      conversaReiniciada: 'Диалог успешно сброшен.',
      pensando: 'AI agent подбирает наилучшие рекомендации...',
    },
    'ur-PK': {
      titulo: 'انٹرایکٹو ٹریول اسسٹنٹ',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'سفر سے پہلے اسٹاپس، رفتار اور تجربات کو حسب ضرورت بنانے کے لیے AI سے بات کریں۔',
      boasVindas:
        'ہیلو! میں آپ کا اسمارٹ سفری مشیر ہوں۔ آئیے مرحلہ وار آپ کا روٹ تیار کریں! آغاز کے لیے: اس سفر کا بنیادی مقصد کیا ہے؟',
      placeholder: 'اپنا پیغام یا ترجیحات درج کریں...',
      enviar: 'پیغام بھیجیں',
      exportarTitulo: 'منصوبہ روانہ کریں (n8n):',
      btnWhatsapp: 'واٹس ایپ پر بھیجیں',
      btnEmail: 'ای میل پر بھیجیں',
      promptWhatsapp: 'ملکی کوڈ کے ساتھ اپنا فون نمبر درج کریں:',
      promptEmail: 'اپنا ای میل ایڈریس درج کریں:',
      sucessoDespacho: 'n8n کے ذریعے سفری منصوبہ کامیابی سے بھیج دیا گیا ',
      erroDespacho: 'n8n پر منصوبہ بھیجنے میں خرابی پیش آگئی۔',
      expandir: 'پوری اسکرین پر پھیلائیں',
      minimizar: 'ونڈو چھوٹی کریں',
      maisOpcoes: 'مزید اختیارات',
      fechar: 'اسسٹنٹ سمیٹیں',
      reabrir: '💬 AI agent چیٹ کھولیں',
      limparConversa: 'گفتگو دوبارہ شروع کریں',
      conversaReiniciada: 'گفتگو کامیابی سے ری سیٹ کر دی گئی۔',
      pensando: 'AI agent بہترین تجاویز تیار کر رہا ہے...',
    },
    'id-ID': {
      titulo: 'Asisten Rencana Perjalanan Interaktif',
      aiAgent: 'AI agent',
      answeredByAi: 'Answered by AI',
      subtitulo: 'Bicara dengan AI untuk menyesuaikan perhentian, ritme, dan pengalaman sebelum bepergian.',
      boasVindas:
        'Halo! Saya konsultan perjalanan pintar Anda. Mari sesuaikan rute Anda langkah demi langkah! Untuk memulai: apa fokus utama perjalanan ini?',
      placeholder: 'Ketik pesan atau preferensi perjalanan Anda...',
      enviar: 'Kirim pesan',
      exportarTitulo: 'Kirim Rencana Perjalanan (n8n):',
      btnWhatsapp: 'Kirim via WhatsApp',
      btnEmail: 'Kirim via E-mail',
      promptWhatsapp: 'Masukkan nomor telepon dengan kode negara:',
      promptEmail: 'Masukkan alamat email Anda:',
      sucessoDespacho: 'Rencana perjalanan berhasil dikirim via n8n ke ',
      erroDespacho: 'Gagal mengirimkan rencana perjalanan via n8n.',
      expandir: 'Perbesar ke layar penuh',
      minimizar: 'Kecilkan jendela',
      maisOpcoes: 'Opsi lainnya',
      fechar: 'Tutup asisten',
      reabrir: '💬 Buka Chat AI agent',
      limparConversa: 'Mulai ulang percakapan',
      conversaReiniciada: 'Percakapan berhasil diatur ulang.',
      pensando: 'AI agent sedang menyusun rekomendasi terbaik...',
    },
  };

  const t = textosI18n[idioma] || textosI18n[idioma?.split('-')[0]] || textosI18n['pt-BR'];
  const etapasConfig = obterEtapasChat(idioma);

  const [etapaIndex, setEtapaIndex] = useState(0);
  const [respostasEtapas, setRespostasEtapas] = useState({});
  const [precisaEscrever, setPrecisaEscrever] = useState(false);
  const [placeholderAtivo, setPlaceholderAtivo] = useState(t.placeholder);

  const [mensagens, setMensagens] = useState(() => [
    { role: 'assistant', content: etapasConfig[0]?.pergunta || t.boasVindas },
  ]);
  const [inputTexto, setInputTexto] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [despachando, setDespachando] = useState(false);
  const [expandido, setExpandido] = useState(false);
  const [recolhido, setRecolhido] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);

  const mensagensEndRef = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const etapaAtual =
    etapasConfig[etapaIndex] || etapasConfig[etapasConfig.length - 1];

  // Rolagem suave automática ao receber novas mensagens
  useEffect(() => {
    if (!recolhido) {
      mensagensEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [mensagens, carregando, recolhido]);

  // Se a aba selecionada for 'chat', garante que o assistente esteja aberto
  useEffect(() => {
    if (abaAtiva === 'chat') {
      setRecolhido(false);
    }
  }, [abaAtiva]);

  // Fechamento do menu de opções ao clicar fora ou pressionar ESC
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuAberto(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuAberto(false);
      }
    };
    if (menuAberto) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuAberto]);

  // Disparo de despacho multicanal via webhook n8n
  const handleDespachoN8N = async (canal) => {
    let destinatario = '';

    if (canal === 'email') {
      // Prioriza estritamente o e-mail da conta Google conectada
      const emailGoogle = usuario?.email;
      if (emailGoogle && emailGoogle.trim() && !usuario?.e_visitante) {
        destinatario = emailGoogle.trim();
      } else {
        const inputPrompt = window.prompt(t.promptEmail, emailGoogle || '');
        if (!inputPrompt || !inputPrompt.trim()) return;
        destinatario = inputPrompt.trim();
      }
    } else if (canal === 'whatsapp') {
      // Prioriza telefone da conta Google conectada ou salvo na sessão
      const telGoogle =
        usuario?.telefone ||
        usuario?.phone ||
        localStorage.getItem('guia_turista_google_telefone') ||
        '';
      if (telGoogle && telGoogle.trim() && !usuario?.e_visitante) {
        destinatario = telGoogle.trim();
      } else {
        const inputPrompt = window.prompt(t.promptWhatsapp, telGoogle || '');
        if (!inputPrompt || !inputPrompt.trim()) return;
        destinatario = inputPrompt.trim();
        if (!usuario?.e_visitante) {
          localStorage.setItem('guia_turista_google_telefone', destinatario);
        }
      }
    }

    if (!destinatario) return;

    setDespachando(true);
    setMenuAberto(false);
    try {
      const resumo = mensagens
        .filter((m) => m.role === 'assistant')
        .slice(-2)
        .map((m) => m.content)
        .join('\n\n');

      await despacharRoteiroN8N({
        canal,
        destinatario,
        resumo_roteiro: resumo || 'Roteiro de viagem personalizado.',
        dados_viagem: dadosViagem || {},
        idioma,
      });

      onToast?.(`${t.sucessoDespacho}${destinatario}!`, 'success');
    } catch (err) {
      onToast?.(err.message || t.erroDespacho, 'error');
    } finally {
      setDespachando(false);
    }
  };

  // Reiniciar a conversa e a consultoria passo a passo do início
  const handleLimparConversa = () => {
    const etapasIniciais = obterEtapasChat(idioma);
    setEtapaIndex(0);
    setRespostasEtapas({});
    setPrecisaEscrever(false);
    setPlaceholderAtivo(t.placeholder);
    setMensagens([{ role: 'assistant', content: etapasIniciais[0]?.pergunta || t.boasVindas }]);
    setMenuAberto(false);
    onToast?.(t.conversaReiniciada, 'info');
  };

  /**
   * Clique em botão de opção:
   * - Se exigir texto: abre o input com foco e placeholder específico.
   * - Se for ação direta (WhatsApp, E-mail, Reiniciar): executa a ação.
   * - Se o clique já for a informação: registra a resposta e avança o passo a passo!
   */
  const handleSelecionarOpcao = async (opcao) => {
    if (carregando) return;

    if (opcao.exigeTexto) {
      setPrecisaEscrever(true);
      setPlaceholderAtivo(opcao.placeholder || t.placeholder);
      setTimeout(() => inputRef.current?.focus(), 80);
      return;
    }

    if (opcao.acao === 'whatsapp') {
      await handleDespachoN8N('whatsapp');
      return;
    }
    if (opcao.acao === 'email') {
      await handleDespachoN8N('email');
      return;
    }
    if (opcao.acao === 'reiniciar') {
      handleLimparConversa();
      return;
    }

    // O clique já é a informação: registra a mensagem do usuário e avança
    const respostaTexto = opcao.label;
    const novasMensagens = [...mensagens, { role: 'user', content: respostaTexto }];
    setMensagens(novasMensagens);
    setCarregando(true);
    setPrecisaEscrever(false);

    const novoHistorico = {
      ...respostasEtapas,
      [etapaAtual.id]: opcao.valor || opcao.label,
    };
    setRespostasEtapas(novoHistorico);

    const proximoIndex = etapaIndex + 1;
    setEtapaIndex(proximoIndex);

    try {
      if (proximoIndex < etapasConfig.length - 1) {
        // Pausa breve e natural para simular raciocínio da IA
        await new Promise((resolve) => setTimeout(resolve, 320));
        const proximaEtapa = etapasConfig[proximoIndex];
        setMensagens([
          ...novasMensagens,
          { role: 'assistant', content: proximaEtapa.pergunta },
        ]);
      } else {
        // Etapa de consolidação final via Gemini
        const promptConsolidado = comporPromptSintese(novoHistorico, dadosViagem, idioma);
        const contexto = {
          origem: dadosViagem?.origem || 'Origem',
          destino: dadosViagem?.destino || 'Destino',
          postos_parada: dadosViagem?.postos || [],
          clima: dadosViagem?.clima || {},
        };

        const res = await enviarMensagemChatRoteiro(
          [...novasMensagens, { role: 'user', content: promptConsolidado }],
          contexto,
          idioma
        );

        const etapaConclusao = etapasConfig[etapasConfig.length - 1];
        setMensagens([
          ...novasMensagens,
          {
            role: 'assistant',
            content: `${res.resposta}\n\n${etapaConclusao.pergunta}`,
          },
        ]);
      }
    } catch {
      // Fallback gracioso com síntese bem estruturada
      const fallbackResposta = gerarSinteseFallback(novoHistorico, dadosViagem, idioma);
      const etapaConclusao = etapasConfig[etapasConfig.length - 1];
      setMensagens([
        ...novasMensagens,
        {
          role: 'assistant',
          content: `${fallbackResposta}\n\n${etapaConclusao.pergunta}`,
        },
      ]);
    } finally {
      setCarregando(false);
    }
  };

  /**
   * Envio de mensagem digitada manualmente pelo usuário:
   * Usado estritamente quando a opção demandar texto personalizado ou em perguntas livres.
   */
  const handleEnviarTexto = async (textoCustom = null) => {
    const textoFinal = (textoCustom || inputTexto).trim();
    if (!textoFinal || carregando) return;

    const novasMensagens = [...mensagens, { role: 'user', content: textoFinal }];
    setMensagens(novasMensagens);
    setInputTexto('');
    setCarregando(true);

    try {
      const contexto = {
        origem: dadosViagem?.origem || 'Origem',
        destino: dadosViagem?.destino || 'Destino',
        postos_parada: dadosViagem?.postos || [],
        clima: dadosViagem?.clima || {},
      };

      const res = await enviarMensagemChatRoteiro(novasMensagens, contexto, idioma);
      setMensagens((prev) => [
        ...prev,
        { role: 'assistant', content: res.resposta },
      ]);

      // Se estiver em uma etapa guiada, registra a preferência personalizada e avança
      if (etapaIndex < etapasConfig.length - 1) {
        setRespostasEtapas((prev) => ({
          ...prev,
          [etapaAtual.id]: textoFinal,
        }));
        setEtapaIndex((prev) => prev + 1);
        setPrecisaEscrever(false);
      }
    } catch (err) {
      onToast?.(err.message || 'Falha ao comunicar com Gemini.', 'error');
      setMensagens((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Desculpe, tive uma instabilidade momentânea. Pode repetir a mensagem?',
        },
      ]);
    } finally {
      setCarregando(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  // Avatar do usuário: foto da conta Google ou avatar masculino estilizado
  const avatarUsuarioSrc =
    usuario?.foto ||
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80';

  if (recolhido) {
    return (
      <aside className="chat-recolhido-container" aria-label="Assistente de Roteiro recolhido">
        <button
          type="button"
          className="btn-chat-reabrir"
          onClick={() => setRecolhido(false)}
          aria-label={t.reabrir}
        >
          <div className="chat-pill-avatar-wrapper" aria-hidden="true">
            <div className="chat-pill-avatar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M20 12c0-4.418-3.582-8-8-8S4 7.582 4 12c0 2.062.784 3.94 2.078 5.372L5 21l3.856-1.014A7.95 7.95 0 0 0 12 20c4.418 0 8-3.582 8-8Z"
                  fill="#ffffff"
                />
                <path
                  d="M8.5 11.5a1 1 0 1 1 0-.01M15.5 11.5a1 1 0 1 1 0-.01M9 14.5c.8 1 2.2 1.5 3 1.5s2.2-.5 3-1.5"
                  stroke="#2563eb"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="chat-pill-status-dot" />
          </div>
          <span className="btn-chat-reabrir-label">{t.aiAgent} · {t.titulo}</span>
        </button>
      </aside>
    );
  }

  return (
    <article
      className={`chat-modern-card ${expandido ? 'chat-modern-card--expandido' : ''}`}
      aria-label="Assistente Interativo de Roteiro"
    >
      {/* ── Top Bar / Header moderno com AI agent ── */}
      <header className="chat-modern-header">
        {/* Botão de Expansão / Fullscreen à esquerda */}
        <button
          type="button"
          className="chat-header-btn chat-header-btn--expand"
          onClick={() => setExpandido((prev) => !prev)}
          title={expandido ? t.minimizar : t.expandir}
          aria-label={expandido ? t.minimizar : t.expandir}
        >
          {expandido ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          )}
        </button>

        {/* Pílula Central com Status Online e Nome 'AI agent' */}
        <div className="chat-header-pill" aria-label="Status do assistente: Online">
          <div className="chat-pill-avatar-wrapper" aria-hidden="true">
            <div className="chat-pill-avatar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M20 12c0-4.418-3.582-8-8-8S4 7.582 4 12c0 2.062.784 3.94 2.078 5.372L5 21l3.856-1.014A7.95 7.95 0 0 0 12 20c4.418 0 8-3.582 8-8Z"
                  fill="#ffffff"
                />
                <path
                  d="M8.5 11.5a1 1 0 1 1 0-.01M15.5 11.5a1 1 0 1 1 0-.01M9 14.5c.8 1 2.2 1.5 3 1.5s2.2-.5 3-1.5"
                  stroke="#2563eb"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="chat-pill-status-dot" />
          </div>
          <span className="chat-pill-name">{t.aiAgent}</span>
        </div>

        {/* Botões de Ações à Direita: Mais Opções (•••) e Fechar (✕) */}
        <div className="chat-header-actions-right" ref={dropdownRef}>
          <button
            type="button"
            className="chat-header-btn chat-header-btn--dots"
            onClick={() => setMenuAberto((prev) => !prev)}
            aria-expanded={menuAberto}
            aria-haspopup="menu"
            title={t.maisOpcoes}
            aria-label={t.maisOpcoes}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="2.2" />
              <circle cx="12" cy="12" r="2.2" />
              <circle cx="19" cy="12" r="2.2" />
            </svg>
          </button>

          {/* Menu Dropdown de Opções */}
          {menuAberto && (
            <div className="chat-options-dropdown" role="menu" aria-label="Ações do Roteiro e Chat">
              <button
                type="button"
                role="menuitem"
                className="chat-dropdown-item"
                onClick={() => handleDespachoN8N('whatsapp')}
                disabled={despachando}
              >
                📱 {t.btnWhatsapp}
              </button>
              <button
                type="button"
                role="menuitem"
                className="chat-dropdown-item"
                onClick={() => handleDespachoN8N('email')}
                disabled={despachando}
              >
                📧 {t.btnEmail}
              </button>
              <div className="chat-dropdown-divider" />
              <button
                type="button"
                role="menuitem"
                className="chat-dropdown-item chat-dropdown-item--danger"
                onClick={handleLimparConversa}
              >
                🗑️ {t.limparConversa}
              </button>
            </div>
          )}

          <button
            type="button"
            className="chat-header-btn chat-header-btn--close"
            onClick={() => setRecolhido(true)}
            title={t.fechar}
            aria-label={t.fechar}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </header>

      {/* ── Área de Fluxo de Mensagens ── */}
      <section className="chat-messages-viewport" aria-label="Histórico de mensagens">
        {mensagens.map((msg, idx) => {
          const isUser = msg.role === 'user';

          if (isUser) {
            return (
              <div key={idx} className="chat-row chat-row--user">
                <div className="chat-user-bubble-container">
                  <div className="chat-bubble chat-bubble--user">
                    <p className="chat-bubble-text">{msg.content}</p>
                  </div>
                  <div className="chat-avatar-user" aria-hidden="true">
                    <img
                      src={avatarUsuarioSrc}
                      alt={usuario?.nome || 'Viajante'}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80';
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          }

          // Mensagem da IA / Assistente
          return (
            <div key={idx} className="chat-row chat-row--assistant">
              <div className="chat-ai-bundle">
                {/* Estrelas decorativas à esquerda do avatar da IA */}
                <div className="chat-sparkles-decor" aria-hidden="true">
                  <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
                    <path
                      d="M10 2L11.5 6.5L16 8L11.5 9.5L10 14L8.5 9.5L4 8L8.5 6.5L10 2Z"
                      fill="#93c5fd"
                      opacity="0.95"
                    />
                    <path
                      d="M22 13L24 20L31 22L24 24L22 31L20 24L13 22L20 20L22 13Z"
                      fill="#3b82f6"
                    />
                  </svg>
                </div>

                {/* Avatar circular da IA */}
                <div className="chat-avatar-ai" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 12c0-4.418-3.582-8-8-8S4 7.582 4 12c0 2.062.784 3.94 2.078 5.372L5 21l3.856-1.014A7.95 7.95 0 0 0 12 20c4.418 0 8-3.582 8-8Z"
                      fill="#ffffff"
                    />
                    <path
                      d="M8.5 11.5a1 1 0 1 1 0-.01M15.5 11.5a1 1 0 1 1 0-.01M9 14.5c.8 1 2.2 1.5 3 1.5s2.2-.5 3-1.5"
                      stroke="#2563eb"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Bolha Vibrante Gradiente Azul-Púrpura + Tag 'Answered by AI' */}
                <div className="chat-ai-content-column">
                  <div className="chat-bubble chat-bubble--assistant">
                    <p className="chat-bubble-text" style={{ whiteSpace: 'pre-line' }}>
                      {msg.content}
                    </p>
                  </div>

                  {/* Selo centralizado 'Answered by AI' com ícone de brilho */}
                  <div className="chat-ai-attribution-wrapper">
                    <span className="chat-ai-attribution-pill">
                      <svg
                        className="chat-sparkle-pill-icon"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M12 2L14.4 8.6L21 11L14.4 13.4L12 20L9.6 13.4L3 11L9.6 8.6L12 2Z" />
                        <path d="M19 17L19.8 19.2L22 20L19.8 20.8L19 23L18.2 20.8L16 20L18.2 19.2L19 17Z" />
                      </svg>
                      <span>{t.answeredByAi}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Indicador de carregamento moderno da IA */}
        {carregando && (
          <div className="chat-row chat-row--assistant">
            <div className="chat-ai-bundle">
              <div className="chat-sparkles-decor" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
                  <path d="M22 13L24 20L31 22L24 24L22 31L20 24L13 22L20 20L22 13Z" fill="#3b82f6" />
                </svg>
              </div>
              <div className="chat-avatar-ai" aria-hidden="true">
                <span className="chat-ai-pulse-dot" />
              </div>
              <div className="chat-ai-content-column">
                <div className="chat-bubble chat-bubble--assistant chat-bubble--thinking" role="status">
                  <div className="chat-thinking-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="sr-only">{t.pensando}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={mensagensEndRef} />
      </section>

      {/* ── Painel de Interação Passo a Passo (Etapas & Botões Selecionáveis) ── */}
      <section className="chat-step-container" aria-label={`Etapa atual: ${etapaAtual.titulo}`}>
        <div className="chat-step-header">
          <span className="chat-step-badge">
            <span aria-hidden="true">🎯</span>
            <span>{etapaAtual.badge} · {etapaAtual.titulo}</span>
          </span>
          {precisaEscrever && (
            <button
              type="button"
              className="chat-step-cancel-write"
              onClick={() => {
                setPrecisaEscrever(false);
                setPlaceholderAtivo(t.placeholder);
              }}
              title="Voltar às opções de botões"
              aria-label="Voltar às opções de botões"
            >
              <span aria-hidden="true">✕</span> Opções
            </button>
          )}
        </div>

        {/* Grade de opções em botões táteis */}
        <div className="chat-step-options-grid" role="group" aria-label="Opções de resposta para esta etapa">
          {etapaAtual.opcoes.map((op, idx) => {
            let classeExtra = '';
            if (op.exigeTexto) classeExtra = 'chat-step-btn--custom';
            if (op.acao === 'whatsapp') classeExtra = 'chat-step-btn--whatsapp';
            if (op.acao === 'email') classeExtra = 'chat-step-btn--email';

            return (
              <button
                key={idx}
                type="button"
                className={`chat-step-btn ${classeExtra}`}
                onClick={() => handleSelecionarOpcao(op)}
                disabled={carregando}
                aria-label={op.label}
              >
                {op.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Formulário de Escrita em Pílula (Ativado estritamente quando a opção necessitar) ── */}
      <form
        className={`chat-pill-input-form ${precisaEscrever ? 'chat-pill-input-form--ativo' : 'chat-pill-input-form--recolhido'}`}
        onSubmit={(e) => {
          e.preventDefault();
          handleEnviarTexto();
        }}
      >
        <label htmlFor="chat-input-text" className="sr-only">
          {placeholderAtivo || t.placeholder}
        </label>
        <input
          ref={inputRef}
          id="chat-input-text"
          type="text"
          className="chat-pill-input-field"
          placeholder={placeholderAtivo || t.placeholder}
          value={inputTexto}
          onChange={(e) => setInputTexto(e.target.value)}
          disabled={carregando}
          autoComplete="off"
        />
        <button
          type="submit"
          className="chat-pill-send-btn"
          disabled={carregando || !inputTexto.trim()}
          aria-label={t.enviar}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" fill="currentColor" />
          </svg>
        </button>
      </form>

      {/* ── Barra de Despacho Rápido / Exportação ── */}
      <footer className="chat-quick-actions-bar">
        <span className="chat-quick-actions-title">{t.exportarTitulo}</span>
        <div className="chat-quick-actions-buttons">
          <button
            type="button"
            className="chat-quick-btn chat-quick-btn--whatsapp"
            onClick={() => handleDespachoN8N('whatsapp')}
            disabled={despachando}
            aria-label={t.btnWhatsapp}
          >
            📱 WhatsApp
          </button>
          <button
            type="button"
            className="chat-quick-btn chat-quick-btn--email"
            onClick={() => handleDespachoN8N('email')}
            disabled={despachando}
            aria-label={t.btnEmail}
          >
            📧 E-mail
          </button>
        </div>
      </footer>
    </article>
  );
}

ChatRoteiro.propTypes = {
  dadosViagem: PropTypes.shape({
    origem: PropTypes.string,
    destino: PropTypes.string,
    postos: PropTypes.array,
    clima: PropTypes.object,
  }),
  usuario: PropTypes.shape({
    id: PropTypes.string,
    nome: PropTypes.string,
    email: PropTypes.string,
    telefone: PropTypes.string,
    foto: PropTypes.string,
    e_visitante: PropTypes.bool,
  }),
  abaAtiva: PropTypes.string,
  onToast: PropTypes.func,
};
