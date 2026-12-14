/**
 * Definição estruturada do fluxo conversacional guiado por etapas (passo a passo) do Chatbot.
 * Permite interação intuitiva através de botões selecionáveis com avanço automático,
 * ativando o campo de escrita estritamente quando a opção demandar texto personalizado.
 */

export const ETAPAS_CHAT = {
  'pt-BR': [
    {
      id: 'perfil',
      titulo: 'Perfil da Viagem',
      badge: 'Passo 1 de 4',
      pergunta:
        'Olá! Sou seu consultor de viagem inteligente. Vamos personalizar sua rota passo a passo! Para começar: qual é o perfil principal desta viagem?',
      opcoes: [
        { label: '🏛️ Cultural & Histórico', valor: 'Foco em atrações culturais, patrimônio e centros históricos.' },
        { label: '🍲 Gastronomia Regional', valor: 'Foco em culinária típica, restaurantes locais e gastronomia de estrada.' },
        { label: '🌿 Ecoturismo & Natureza', valor: 'Foco em ecoturismo, paisagens naturais, parques e mirantes.' },
        { label: '👨‍👩‍👧 Viagem em Família', valor: 'Viagem em família com crianças e idosos, ritmo tranquilo e seguro.' },
        { label: '⚡ Viagem Direta & Rápida', valor: 'Viagem expressa e ágil com o menor número possível de paradas.' },
        {
          label: '✏️ Outro perfil (especificar...)',
          exigeTexto: true,
          placeholder: 'Digite o perfil ou objetivo da sua viagem...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'Ritmo das Paradas',
      badge: 'Passo 2 de 4',
      pergunta: 'Ótima escolha! E quanto ao ritmo do percurso: como prefere organizar as paradas na rodovia?',
      opcoes: [
        { label: '☕ A cada 2h (café e descanso)', valor: 'Paradas a cada 2 horas para café, descanso e esticar as pernas.' },
        { label: '⛽ Apenas reabastecer / recarregar', valor: 'Apenas paradas técnicas para abastecer combustível ou recarga elétrica.' },
        { label: '📸 Mirantes e pontos turísticos', valor: 'Paradas estratégicas em mirantes e atrativos turísticos da rodovia.' },
        {
          label: '✏️ Outro ritmo (especificar...)',
          exigeTexto: true,
          placeholder: 'Descreva como prefere o ritmo das paradas...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'Alimentação na Rota',
      badge: 'Passo 3 de 4',
      pergunta: 'Entendido! Para as refeições durante o percurso, qual é a sua preferência alimentar?',
      opcoes: [
        { label: '🥘 Restaurantes típicos regionais', valor: 'Preferência por restaurantes caseiros e pratos típicos da região.' },
        { label: '🥪 Lanches rápidos em postos', valor: 'Lanches rápidos e práticos em postos rodoviários de apoio.' },
        { label: '🥗 Refeições leves ou saudáveis', valor: 'Opções leves, saladas e alimentação balanceada.' },
        { label: '🧺 Levo lanche próprio / térmico', valor: 'Vou levar meu próprio lanche e garrafa térmica no veículo.' },
        {
          label: '✏️ Outra preferência (especificar...)',
          exigeTexto: true,
          placeholder: 'Descreva suas preferências alimentares...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'Orçamento e Estilo',
      badge: 'Passo 4 de 4',
      pergunta: 'Perfeito! E em relação ao orçamento e nível de investimento da viagem?',
      opcoes: [
        { label: '💰 Econômico (menor custo)', valor: 'Prioridade em economia e controle de gastos na rota.' },
        { label: '⚖️ Equilibrado (custo-benefício)', valor: 'Equilíbrio equilibrado entre conforto e custo-benefício.' },
        { label: '✨ Conforto & Experiência Premium', valor: 'Foco em conforto, experiências diferenciadas e paradas premium.' },
        {
          label: '✏️ Outro detalhe (especificar...)',
          exigeTexto: true,
          placeholder: 'Descreva seu padrão de orçamento...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'Plano Consolidado',
      badge: 'Conclusão',
      pergunta: 'Seu plano personalizado de viagem foi consolidado com sucesso! Como deseja prosseguir agora?',
      opcoes: [
        { label: '📱 Enviar para WhatsApp', acao: 'whatsapp' },
        { label: '📧 Enviar para E-mail', acao: 'email' },
        {
          label: '💬 Fazer pergunta livre',
          exigeTexto: true,
          placeholder: 'Digite sua dúvida livre sobre a viagem...',
        },
        { label: '🔄 Reiniciar passo a passo', acao: 'reiniciar' },
      ],
    },
  ],

  'en-US': [
    {
      id: 'perfil',
      titulo: 'Trip Profile',
      badge: 'Step 1 of 4',
      pergunta:
        'Hello! I am your AI Travel Consultant. Let us tailor your route step-by-step! First: what is the main focus of this trip?',
      opcoes: [
        { label: '🏛️ Cultural & Heritage', valor: 'Focus on historic landmarks, culture and museums.' },
        { label: '🍲 Local Gastronomy', valor: 'Focus on regional cuisine, typical eateries and food tasting.' },
        { label: '🌿 Ecotourism & Nature', valor: 'Focus on nature trails, national parks and scenic lookouts.' },
        { label: '👨‍👩‍👧 Family Trip', valor: 'Family friendly travel with kids or seniors, peaceful pace.' },
        { label: '⚡ Fast & Direct', valor: 'Express road trip with minimum possible stops.' },
        {
          label: '✏️ Custom profile (type...)',
          exigeTexto: true,
          placeholder: 'Type your custom travel style or goal...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'Stop Pace',
      badge: 'Step 2 of 4',
      pergunta: 'Great choice! How would you like to pace your stops along the highway?',
      opcoes: [
        { label: '☕ Every 2h (coffee & stretch)', valor: 'Stops every 2 hours for coffee, rest and stretching.' },
        { label: '⛽ Refuel / recharge only', valor: 'Only essential stops to refuel gas or recharge battery.' },
        { label: '📸 Scenic spots & viewpoints', valor: 'Strategic stops at panoramic viewpoints and roadside attractions.' },
        {
          label: '✏️ Custom pace (type...)',
          exigeTexto: true,
          placeholder: 'Describe your preferred stop pace...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'Dining Preferences',
      badge: 'Step 3 of 4',
      pergunta: 'Got it! What is your preference for meals during the journey?',
      opcoes: [
        { label: '🥘 Regional eateries', valor: 'Preference for local homestyle restaurants and regional cuisine.' },
        { label: '🥪 Quick highway snacks', valor: 'Quick snacks and convenient highway rest stops.' },
        { label: '🥗 Light or healthy food', valor: 'Light meals, fresh salads and healthy options.' },
        { label: '🧺 Bringing own snacks', valor: 'Carrying packed food and thermos in the vehicle.' },
        {
          label: '✏️ Custom food (type...)',
          exigeTexto: true,
          placeholder: 'Describe any food preferences or restrictions...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'Budget & Style',
      badge: 'Step 4 of 4',
      pergunta: 'Perfect! What is your budget and spending preference for this experience?',
      opcoes: [
        { label: '💰 Budget friendly', valor: 'Maximum focus on economy and saving costs along the road.' },
        { label: '⚖️ Balanced value', valor: 'Great balance between comfort and value for money.' },
        { label: '✨ Comfort & Premium', valor: 'Premium stops, high comfort and curated experiences.' },
        {
          label: '✏️ Custom budget (type...)',
          exigeTexto: true,
          placeholder: 'Describe your budget target...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'Plan Consolidated',
      badge: 'Wrap-up',
      pergunta: 'Your customized travel plan has been consolidated! How would you like to proceed?',
      opcoes: [
        { label: '📱 Send via WhatsApp', acao: 'whatsapp' },
        { label: '📧 Send via E-mail', acao: 'email' },
        {
          label: '💬 Ask free question',
          exigeTexto: true,
          placeholder: 'Ask any question about your route...',
        },
        { label: '🔄 Restart step-by-step', acao: 'reiniciar' },
      ],
    },
  ],

  'es-ES': [
    {
      id: 'perfil',
      titulo: 'Perfil del Viaje',
      badge: 'Paso 1 de 4',
      pergunta:
        '¡Hola! Soy tu asesor de viajes inteligente. ¡Vamos a personalizar tu ruta paso a paso! Para comenzar: ¿cuál es el perfil principal de este viaje?',
      opcoes: [
        { label: '🏛️ Cultural e Histórico', valor: 'Enfoque en patrimonio histórico, cultura y centros urbanos.' },
        { label: '🍲 Gastronomía Local', valor: 'Enfoque en platos típicos, cocina regional y restaurantes locales.' },
        { label: '🌿 Ecoturismo y Naturaleza', valor: 'Enfoque en ecoturismo, paisajes y miradores naturales.' },
        { label: '👨‍👩‍👧 Viaje en Familia', valor: 'Viaje familiar con niños o adultos mayores, ritmo tranquilo.' },
        { label: '⚡ Rápido y Directo', valor: 'Viaje exprés con el mínimo de paradas posible.' },
        {
          label: '✏️ Otro perfil (escribir...)',
          exigeTexto: true,
          placeholder: 'Describe el estilo o propósito de tu viaje...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'Ritmo de Paradas',
      badge: 'Paso 2 de 4',
      pergunta: '¡Excelente elección! En cuanto al ritmo del trayecto: ¿cómo prefieres organizar las paradas?',
      opcoes: [
        { label: '☕ Cada 2h (café y descanso)', valor: 'Paradas cada 2 horas para café, descanso y estirar las piernas.' },
        { label: '⛽ Solo repostar / recargar', valor: 'Solo paradas técnicas de combustible o recarga eléctrica.' },
        { label: '📸 Miradores y atractivos', valor: 'Paradas estratégicas en miradores y puntos turísticos de la ruta.' },
        {
          label: '✏️ Otro ritmo (escribir...)',
          exigeTexto: true,
          placeholder: 'Describe cómo prefieres el ritmo de paradas...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'Alimentación en Ruta',
      badge: 'Paso 3 de 4',
      pergunta: '¡Entendido! Para las comidas durante el viaje, ¿cuál es tu preferencia alimentaria?',
      opcoes: [
        { label: '🥘 Restaurantes típicos', valor: 'Preferencia por comida casera y platos típicos de la región.' },
        { label: '🥪 Bocadillos rápidos en ruta', valor: 'Comidas rápidas y prácticas en áreas de servicio.' },
        { label: '🥗 Comida ligera o saludable', valor: 'Opciones ligeras, ensaladas y alimentos saludables.' },
        { label: '🧺 Llevo comida propia / termo', valor: 'Comida propia y termo preparados antes de salir.' },
        {
          label: '✏️ Otra preferencia (escribir...)',
          exigeTexto: true,
          placeholder: 'Describe tus restricciones o preferencias...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'Presupuesto y Estilo',
      badge: 'Paso 4 de 4',
      pergunta: '¡Perfecto! ¿Y respecto al presupuesto y estándar de gastos del viaje?',
      opcoes: [
        { label: '💰 Económico (menor costo)', valor: 'Prioridad en ahorro y bajo costo en la ruta.' },
        { label: '⚖️ Equilibrado (coste-beneficio)', valor: 'Equilibrio entre confort y presupuesto.' },
        { label: '✨ Confort y Experiencia Premium', valor: 'Enfoque en confort, comodidades y paradas destacadas.' },
        {
          label: '✏️ Otro detalle (escribir...)',
          exigeTexto: true,
          placeholder: 'Describe tu objetivo de presupuesto...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'Plan Consolidado',
      badge: 'Conclusión',
      pergunta: '¡Tu plan de viaje personalizado ha sido consolidado! ¿Cómo deseas continuar?',
      opcoes: [
        { label: '📱 Enviar por WhatsApp', acao: 'whatsapp' },
        { label: '📧 Enviar por Correo', acao: 'email' },
        {
          label: '💬 Pregunta libre',
          exigeTexto: true,
          placeholder: 'Escribe cualquier duda sobre tu viaje...',
        },
        { label: '🔄 Reiniciar paso a paso', acao: 'reiniciar' },
      ],
    },
  ],

  'fr-FR': [
    {
      id: 'perfil',
      titulo: 'Profil du Voyage',
      badge: 'Étape 1 sur 4',
      pergunta:
        'Bonjour ! Je suis votre conseiller voyage intelligent. Personnalisons votre itinéraire pas à pas ! Pour commencer : quel est le profil principal de ce voyage ?',
      opcoes: [
        { label: '🏛️ Culture & Patrimoine', valor: 'Focalisation sur le patrimoine historique, la culture et les musées.' },
        { label: '🍲 Gastronomie Régionale', valor: 'Focalisation sur la cuisine locale, les spécialités régionales et les bonnes tables.' },
        { label: '🌿 Écotourisme & Nature', valor: 'Focalisation sur les paysages naturels, les parcs et les panoramas.' },
        { label: '👨‍👩‍👧 Voyage en Famille', valor: 'Voyage en famille avec enfants ou aînés, rythme paisible et sécurisé.' },
        { label: '⚡ Rapide & Direct', valor: 'Voyage express avec un minimum d’arrêts.' },
        {
          label: '✏️ Autre profil (préciser...)',
          exigeTexto: true,
          placeholder: 'Décrivez le profil ou l’objectif de votre voyage...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'Rythme des Arrêts',
      badge: 'Étape 2 sur 4',
      pergunta: 'Excellent choix ! Concernant le rythme du trajet : comment préférez-vous organiser les arrêts sur la route ?',
      opcoes: [
        { label: '☕ Toutes les 2h (café & repos)', valor: 'Arrêts toutes les 2 heures pour café, repos et détente.' },
        { label: '⛽ Ravitaillement uniquement', valor: 'Arrêts techniques uniquement pour le carburant ou la recharge électrique.' },
        { label: '📸 Panoramas & curiosités', valor: 'Arrêts stratégiques aux points de vue et attractions de la route.' },
        {
          label: '✏️ Autre rythme (préciser...)',
          exigeTexto: true,
          placeholder: 'Décrivez votre rythme d’arrêts préféré...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'Restauration sur la Route',
      badge: 'Étape 3 sur 4',
      pergunta: 'Compris ! Pour les repas au cours du voyage, quelle est votre préférence alimentaire ?',
      opcoes: [
        { label: '🥘 Restaurants typiques locaux', valor: 'Préférence pour la cuisine maison et les plats traditionnels.' },
        { label: '🥪 En-cas rapides sur les aires', valor: 'Restauration rapide et pratique sur les stations-services.' },
        { label: '🥗 Repas légers & équilibrés', valor: 'Options légères, salades fraîches et alimentation saine.' },
        { label: '🧺 Pique-nique / glacière', valor: 'J’emporte mes propres repas et une bouteille isotherme.' },
        {
          label: '✏️ Autre préférence (préciser...)',
          exigeTexto: true,
          placeholder: 'Décrivez vos préférences ou restrictions alimentaires...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'Budget & Confort',
      badge: 'Étape 4 sur 4',
      pergunta: 'Parfait ! Et concernant le budget et le niveau de dépenses pour ce voyage ?',
      opcoes: [
        { label: '💰 Économique (coût minimal)', valor: 'Priorité à l’économie et à la réduction des coûts sur la route.' },
        { label: '⚖️ Équilibré (rapport qualité/prix)', valor: 'Bon équilibre entre confort et maîtrise du budget.' },
        { label: '✨ Confort & Expérience Premium', valor: 'Accent sur le confort, les étapes haut de gamme et les expériences soignées.' },
        {
          label: '✏️ Autre détail (préciser...)',
          exigeTexto: true,
          placeholder: 'Décrivez vos critères de budget...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'Plan Consolidé',
      badge: 'Conclusion',
      pergunta: 'Votre plan de voyage personnalisé a été consolidé avec succès ! Comment souhaitez-vous poursuivre ?',
      opcoes: [
        { label: '📱 Envoyer par WhatsApp', acao: 'whatsapp' },
        { label: '📧 Envoyer par E-mail', acao: 'email' },
        {
          label: '💬 Poser une question libre',
          exigeTexto: true,
          placeholder: 'Posez votre question sur le trajet...',
        },
        { label: '🔄 Recommencer étape par étape', acao: 'reiniciar' },
      ],
    },
  ],

  'zh-CN': [
    {
      id: 'perfil',
      titulo: '旅行偏好',
      badge: '第 1 步，共 4 步',
      pergunta: '您好！我是您的智能旅行顾问。让我们一步步为您定制公路行程！首先：本次出行的主要偏好是什么？',
      opcoes: [
        { label: '🏛️ 人文历史与古迹', valor: '聚焦历史文化、名胜古迹与博物馆展陈。' },
        { label: '🍲 地道风味与美食', valor: '品尝地方特色风味佳肴与地道公路餐馆。' },
        { label: '🌿 生态探索与自然', valor: '欣赏自然风光、森林公园与全景眺望点。' },
        { label: '👨‍👩‍👧 亲子与家庭出行', valor: '适合老人与儿童的轻松家庭游，安全舒适平稳。' },
        { label: '⚡ 快速直达公路游', valor: '以最短耗时、最少经停点快速抵达目的地。' },
        {
          label: '✏️ 自定义偏好 (手动输入...)',
          exigeTexto: true,
          placeholder: '请输入您的旅行偏好或目标...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: '经停节奏',
      badge: '第 2 步，共 4 步',
      pergunta: '很好的选择！关于沿途经停节奏，您希望如何安排公路休息？',
      opcoes: [
        { label: '☕ 每 2 小时经停 (喝咖啡休息)', valor: '每驾驶约 2 小时停靠休息、放松舒展筋骨。' },
        { label: '⛽ 仅在需要补能/加油时停靠', valor: '仅作技术性停留：燃油补给或纯电快充。' },
        { label: '📸 沿途观景点与特色打卡', valor: '在公路沿线的全景打卡点与特色景区停靠。' },
        {
          label: '✏️ 自定义节奏 (手动输入...)',
          exigeTexto: true,
          placeholder: '描述您理想的停靠休息节奏...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: '沿途就餐偏好',
      badge: '第 3 步，共 4 步',
      pergunta: '明白了！关于旅途中的就餐安排，您的餐饮倾向是？',
      opcoes: [
        { label: '🥘 当地特色乡土餐馆', valor: '倾向于农家特色、地道传统菜肴。' },
        { label: '🥪 服务区快捷便餐', valor: '在公路服务区快速便捷用餐。' },
        { label: '🥗 清淡健康餐食', valor: '偏好清淡、蔬菜沙拉等健康少油餐饮。' },
        { label: '🧺 自备干粮与保温水壶', valor: '自备便当零食并在车上备好保温杯。' },
        {
          label: '✏️ 自定义餐饮要求 (手动输入...)',
          exigeTexto: true,
          placeholder: '描述您的饮食偏好或忌口禁忌...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: '预算与消费风格',
      badge: '第 4 步，共 4 步',
      pergunta: '太好了！关于此次公路旅行的预算与消费标准？',
      opcoes: [
        { label: '💰 经济实惠 (控制花销)', valor: '精打细算，注重性价比与支出控制。' },
        { label: '⚖️ 均衡适中 (质优价美)', valor: '兼顾旅途舒适度与合理预算开支。' },
        { label: '✨ 品质舒适 (尊享体验)', valor: '追求高品质舒适体验与精品服务设施。' },
        {
          label: '✏️ 自定义预算 (手动输入...)',
          exigeTexto: true,
          placeholder: '描述您的预算消费标准...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: '方案生成完毕',
      badge: '总结',
      pergunta: '您的个性化公路旅行方案已成功生成！接下来您希望如何操作？',
      opcoes: [
        { label: '📱 通过 WhatsApp 发送', acao: 'whatsapp' },
        { label: '📧 通过电子邮件发送', acao: 'email' },
        {
          label: '💬 自由提问咨询',
          exigeTexto: true,
          placeholder: '输入您对路线的任何疑问...',
        },
        { label: '🔄 重新开始向导', acao: 'reiniciar' },
      ],
    },
  ],

  'hi-IN': [
    {
      id: 'perfil',
      titulo: 'यात्रा प्रोफ़ाइल',
      badge: 'चरण 1/4',
      pergunta: 'नमस्ते! मैं आपका स्मार्ट यात्रा सलाहकार हूँ। आइए चरण-दर-चरण आपका मार्ग तैयार करें! शुरुआत के लिए: इस यात्रा का मुख्य उद्देश्य क्या है?',
      opcoes: [
        { label: '🏛️ सांस्कृतिक एवं ऐतिहासिक', valor: 'ऐतिहासिक धरोहर, संस्कृति और संग्रहालयों पर ध्यान।' },
        { label: '🍲 क्षेत्रीय खान-पान', valor: 'स्थानीय व्यंजनों और सड़क किनारे प्रामाणिक ढाबों का अनुभव।' },
        { label: '🌿 पर्यावरण एवं प्रकृति', valor: 'प्राकृतिक दृश्य, राष्ट्रीय उद्यान और सुंदर दृश्यावलोकन।' },
        { label: '👨‍👩‍👧 पारिवारिक यात्रा', valor: 'बच्चों और बुजुर्गों के साथ शांत और सुरक्षित पारिवारिक यात्रा।' },
        { label: '⚡ त्वरित एवं सीधा सफर', valor: 'न्यूनतम पड़ावों के साथ तेज़ और सुगम एक्सप्रेस यात्रा।' },
        {
          label: '✏️ अन्य प्रोफ़ाइल (टाइप करें...)',
          exigeTexto: true,
          placeholder: 'अपनी यात्रा का उद्देश्य या शैली दर्ज करें...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'ठहराव की गति',
      badge: 'चरण 2/4',
      pergunta: 'उत्कृष्ट विकल्प! हाईवे पर आप किस गति से ठहराव पसंद करेंगे?',
      opcoes: [
        { label: '☕ हर 2 घंटे पर (चाय और आराम)', valor: 'हर 2 घंटे में चाय, आराम और हाथ-पैर फैलाने के लिए ठहराव।' },
        { label: '⛽ केवल ईंधन / चार्जिंग स्टॉप', valor: 'केवल ईंधन भरने या इलेक्ट्रिक चार्जिंग के लिए तकनीकी ठहराव।' },
        { label: '📸 सुंदर स्थल एवं दर्शनीय बिंदु', valor: 'हाईवे के मनोरम दृश्यों और प्रमुख आकर्षणों पर ठहराव।' },
        {
          label: '✏️ अन्य गति (टाइप करें...)',
          exigeTexto: true,
          placeholder: 'अपनी पसंदीदा ठहराव गति का वर्णन करें...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'मार्ग में भोजन',
      badge: 'चरण 3/4',
      pergunta: 'समझ गया! यात्रा के दौरान भोजन के लिए आपकी क्या पसंद है?',
      opcoes: [
        { label: '🥘 क्षेत्रीय व पारंपरिक भोजन', valor: 'घर जैसा स्थानीय भोजन और पारंपरिक क्षेत्रीय व्यंजन।' },
        { label: '🥪 हाईवे स्टॉप पर त्वरित नाश्ता', valor: 'सर्विस एरिया में त्वरित और सुविधाजनक अल्पाहार।' },
        { label: '🥗 हल्का एवं पौष्टिक आहार', valor: 'हल्के भोजन, ताज़े सलाद और संतुलित आहार के विकल्प।' },
        { label: '🧺 स्वयं का नाश्ता व थर्मस', valor: 'घर से पैक किया हुआ भोजन और थर्मस साथ ले जाना।' },
        {
          label: '✏️ अन्य प्राथमिकता (टाइप करें...)',
          exigeTexto: true,
          placeholder: 'अपनी खान-पान संबंधी प्राथमिकताएं दर्ज करें...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'बजट एवं शैली',
      badge: 'चरण 4/4',
      pergunta: 'बहुत बढ़िया! यात्रा के बजट और खर्च के स्तर के बारे में आपका क्या विचार है?',
      opcoes: [
        { label: '💰 किफायती (कम लागत)', valor: 'रास्ते में बचत और खर्च नियंत्रण पर मुख्य प्राथमिकता।' },
        { label: '⚖️ संतुलित (उत्कृष्ट मूल्य)', valor: 'आराम और बजट के बीच उचित संतुलन।' },
        { label: '✨ प्रीमियम एवं आरामदायक अनुभव', valor: 'उत्कृष्ट आराम, प्रीमियम ठहराव और विशेष अनुभव।' },
        {
          label: '✏️ अन्य बजट विवरण (टाइप करें...)',
          exigeTexto: true,
          placeholder: 'अपने बजट लक्ष्य का वर्णन करें...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'योजना तैयार',
      badge: 'निष्कर्ष',
      pergunta: 'आपकी व्यक्तिगत यात्रा योजना सफलतापूर्वक तैयार कर ली गई है! अब आप कैसे आगे बढ़ना चाहते हैं?',
      opcoes: [
        { label: '📱 WhatsApp पर भेजें', acao: 'whatsapp' },
        { label: '📧 ईमेल पर भेजें', acao: 'email' },
        {
          label: '💬 कोई सवाल पूछें',
          exigeTexto: true,
          placeholder: 'मार्ग के बारे में कोई भी प्रश्न पूछें...',
        },
        { label: '🔄 चरण-दर-चरण पुनः शुरू करें', acao: 'reiniciar' },
      ],
    },
  ],

  'ar-SA': [
    {
      id: 'perfil',
      titulo: 'نمط الرحلة',
      badge: 'الخطوة 1 من 4',
      pergunta: 'مرحباً! أنا مستشارك الذكي للسفر. دعنا نخصص مسار رحلتك خطوة بخطوة! للبدء: ما هو النمط الرئيسي لهذه الرحلة؟',
      opcoes: [
        { label: '🏛️ ثقافي وتاريخي', valor: 'التركيز على المعالم التاريخية والتراث والمتاحف.' },
        { label: '🍲 مأكولات وتذوق محلي', valor: 'التركيز على الأطباق الإقليمية والمطاعم الأصيلة.' },
        { label: '🌿 سياحة بيئية وطبيعة', valor: 'التركيز على المناظر الطبيعية والمتنزهات والإطلالات.' },
        { label: '👨‍👩‍👧 رحلة عائلية', valor: 'رحلة عائلية مريحة وآمنة تناسب الأطفال وكبار السن.' },
        { label: '⚡ رحلة سريعة ومباشرة', valor: 'رحلة سريعة بأقل عدد ممكن من محطات التوقف.' },
        {
          label: '✏️ نمط مخصص (كتابة...)',
          exigeTexto: true,
          placeholder: 'اكتب نمط أو هدف رحلتك...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'وتيرة التوقف',
      badge: 'الخطوة 2 من 4',
      pergunta: 'اختيار رائع! وبالنسبة لوتيرة التوقف على الطريق السريع: كيف تفضل ترتيب محطات الاستراحة؟',
      opcoes: [
        { label: '☕ كل ساعتين (قهوة واستراحة)', valor: 'توقف كل ساعتين لتناول القهوة والاستراحة وتمديد الساقين.' },
        { label: '⛽ للتزود بالوقود/الشحن فقط', valor: 'توقف ضروري للتزود بالوقود أو شحن البطارية فقط.' },
        { label: '📸 معالم وإطلالات بانورامية', valor: 'توقف في الإطلالات البانورامية ونقاط الجذب السياحية.' },
        {
          label: '✏️ وتيرة أخرى (كتابة...)',
          exigeTexto: true,
          placeholder: 'صف وتيرة التوقف التي تفضلها...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'الوجبات أثناء الرحلة',
      badge: 'الخطوة 3 من 4',
      pergunta: 'مفهوم! بالنسبة للوجبات خلال الرحلة، ما هو تفضيلك الغذائي؟',
      opcoes: [
        { label: '🥘 مطاعم شعبية ومحلية', valor: 'تفضيل المطاعم المنزلية والأكلات الشعبية التقليدية.' },
        { label: '🥪 وجبات سريعة في المحطات', valor: 'وجبات خفيفة وعملية في استراحات الطرق السريعة.' },
        { label: '🥗 وجبات خفيفة وصحية', valor: 'خيارات خفيفة وسلطات طازجة وطعام متوازن.' },
        { label: '🧺 إحضار طعام خاص ومشروبات', valor: 'حمل وجبات منزلية وقارورة حرارية في المركبة.' },
        {
          label: '✏️ تفضيل آخر (كتابة...)',
          exigeTexto: true,
          placeholder: 'اكتب تفضيلاتك أو قيودك الغذائية...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'الميزانية والمستوى',
      badge: 'الخطوة 4 من 4',
      pergunta: 'ممتاز! وماذا عن الميزانية ومستوى الإنفاق المتوقع لهذه التجربة؟',
      opcoes: [
        { label: '💰 اقتصادي (تكلفة أقل)', valor: 'الأولوية للتوفير والتحكم في النفقات على الطريق.' },
        { label: '⚖️ متوازن (قيمة مثالية)', valor: 'توازن جيد بين الراحة والقيمة مقابل السعر.' },
        { label: '✨ راحة وتجربة فاخرة', valor: 'التركيز على الراحة الفائقة والتوقفات المتميزة.' },
        {
          label: '✏️ تفاصيل الميزانية (كتابة...)',
          exigeTexto: true,
          placeholder: 'صف معايير ميزانيتك...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'اكتمل المخطط',
      badge: 'الخلاصة',
      pergunta: 'تم تجهيز خطة سفرك المخصصة بنجاح! كيف ترغب في المتابعة الآن؟',
      opcoes: [
        { label: '📱 إرسال عبر واتساب', acao: 'whatsapp' },
        { label: '📧 إرسال عبر البريد الإلكتروني', acao: 'email' },
        {
          label: '💬 طرح سؤال حر',
          exigeTexto: true,
          placeholder: 'اطرح أي سؤال بخصوص مسار الرحلة...',
        },
        { label: '🔄 إعادة البدء خطوة بخطوة', acao: 'reiniciar' },
      ],
    },
  ],

  'bn-BD': [
    {
      id: 'perfil',
      titulo: 'ভ্রমণের ধরন',
      badge: 'ধাপ ১/৪',
      pergunta: 'হ্যালো! আমি আপনার স্মার্ট ভ্রমণ পরামর্শক। আসুন ধাপে ধাপে আপনার রুট সাজাই! শুরু করতে: এই ভ্রমণের মূল ধরন কী?',
      opcoes: [
        { label: '🏛️ ঐতিহ্য ও সংস্কৃতি', valor: 'ঐতিহাসিক নিদর্শন, সংস্কৃতি এবং জাদুঘরের ওপর জোর।' },
        { label: '🍲 স্থানীয় রন্ধনশৈলী', valor: 'স্থানীয় ঐতিহ্যবাহী খাবার ও রাস্তার ধারের সুস্বাদু খাবারের স্বাদ নেওয়া।' },
        { label: '🌿 ইকো-ট্যুরিজম ও প্রকৃতি', valor: 'প্রাকৃতিক দৃশ্য, জাতীয় উদ্যান এবং মনোরম দর্শনীয় স্থান।' },
        { label: '👨‍👩‍👧 পারিবারিক ভ্রমণ', valor: 'শিশু ও প্রবীণদের নিয়ে শান্ত ও নিরাপদ পারিবারিক যাত্রা।' },
        { label: '⚡ দ্রুত ও সরাসরি ভ্রমণ', valor: 'কম স্টপ সহ দ্রুততম সময়ে গন্তব্যে পৌঁছানো।' },
        {
          label: '✏️ অন্যান্য প্রোফাইল (টাইপ করুন...)',
          exigeTexto: true,
          placeholder: 'আপনার ভ্রমণের উদ্দেশ্য লিখুন...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'বিরতির ব্যবধান',
      badge: 'ধাপ ২/৪',
      pergunta: 'চমৎকার পছন্দ! মহাসড়কে আপনি কীভাবে বিরতি নিতে পছন্দ করবেন?',
      opcoes: [
        { label: '☕ প্রতি ২ ঘণ্টায় (চা ও বিশ্রাম)', valor: 'প্রতি ২ ঘণ্টায় চা, বিশ্রাম এবং হাত-পা টানটান করার বিরতি।' },
        { label: '⛽ শুধু রিফুয়েলিং বা চার্জিং', valor: 'শুধুমাত্র জ্বালানি বা ব্যাটারি চার্জিংয়ের জন্য প্রয়োজনীয় বিরতি।' },
        { label: '📸 সুন্দর ভিউপয়েন্ট ও দর্শনীয় স্থান', valor: 'হাইওয়ের আকর্ষণীয় ভিউপয়েন্ট ও দর্শনীয় স্থানে বিরতি।' },
        {
          label: '✏️ অন্য কোনো গতি (টাইপ করুন...)',
          exigeTexto: true,
          placeholder: 'আপনার পছন্দের বিরতির ব্যবধান লিখুন...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'যাত্রাপথে খাবার',
      badge: 'ধাপ ৩/৪',
      pergunta: 'বুঝতে পেরেছি! ভ্রমণের সময় খাবারের জন্য আপনার পছন্দ কোনটি?',
      opcoes: [
        { label: '🥘 স্থানীয় ঐতিহ্যবাহী রেস্তোরাঁ', valor: 'ঘরোয়া স্থানীয় খাবার ও আঞ্চলিক খাবারের পছন্দ।' },
        { label: '🥪 হাইওয়ে স্টপে চটজলদি খাবার', valor: 'সার্ভিস এরিয়ায় দ্রুত ও সুবিধাজনক স্ন্যাকস।' },
        { label: '🥗 হালকা ও স্বাস্থ্যকর খাবার', valor: 'হালকা খাবার, তাজা সালাদ ও সুষম খাবার।' },
        { label: '🧺 নিজের খাবার ও থার্মাস', valor: 'নিজের প্যাক করা খাবার এবং ফ্লাস্ক সঙ্গে রাখা।' },
        {
          label: '✏️ অন্য কোনো পছন্দ (টাইপ করুন...)',
          exigeTexto: true,
          placeholder: 'খাবারের পছন্দ বা বাধানিষেধ লিখুন...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'বাজেট ও মান',
      badge: 'ধাপ ৪/৪',
      pergunta: 'দারুণ! ভ্রমণের বাজেট ও খরচের ধরন সম্পর্কে আপনার ভাবনা কী?',
      opcoes: [
        { label: '💰 সাশ্রয়ী (কম খরচের)', valor: 'যাত্রাপথে মিতব্যয়িতা এবং খরচের ওপর পূর্ণ নিয়ন্ত্রণ।' },
        { label: '⚖️ ভারসাম্যপূর্ণ (সঠিক মূল্য)', valor: 'আরাম ও খরচের চমৎকার ভারসাম্য।' },
        { label: '✨ প্রিমিয়াম ও বিলাসবহুল অভিজ্ঞতা', valor: 'উচ্চমানের আরাম, সেরা স্টপ এবং চমৎকার অভিজ্ঞতা।' },
        {
          label: '✏️ বাজেটের বিবরণ (টাইপ করুন...)',
          exigeTexto: true,
          placeholder: 'আপনার বাজেটের লক্ষ্য বর্ণনা করুন...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'পরিকল্পনা প্রস্তুত',
      badge: 'উপসংহার',
      pergunta: 'আপনার ব্যক্তিগত ভ্রমণ পরিকল্পনা সফলভাবে প্রস্তুত হয়েছে! এখন আপনি কীভাবে এগোতে চান?',
      opcoes: [
        { label: '📱 হোয়াটসঅ্যাপে পাঠান', acao: 'whatsapp' },
        { label: '📧 ইমেইলে পাঠান', acao: 'email' },
        {
          label: '💬 মুক্ত প্রশ্ন করুন',
          exigeTexto: true,
          placeholder: 'রুট সম্পর্কিত যেকোনো প্রশ্ন জিজ্ঞাসা করুন...',
        },
        { label: '🔄 আবার নতুন করে শুরু করুন', acao: 'reiniciar' },
      ],
    },
  ],

  'ru-RU': [
    {
      id: 'perfil',
      titulo: 'Профиль поездки',
      badge: 'Шаг 1 из 4',
      pergunta: 'Здравствуйте! Я ваш умный консультант по путешествиям. Давайте настроим маршрут шаг за шагом! Для начала: какой основной фокус этой поездки?',
      opcoes: [
        { label: '🏛️ Культура и история', valor: 'Исторические достопримечательности, культура и музеи.' },
        { label: '🍲 Местная гастрономия', valor: 'Региональная кухня, традиционные блюда и дорожные рестораны.' },
        { label: '🌿 Экотуризм и природа', valor: 'Природные ландшафты, национальные парки и смотровые площадки.' },
        { label: '👨‍👩‍👧 Семейная поездка', valor: 'Путешествие с детьми и пожилыми людьми, спокойный темп.' },
        { label: '⚡ Быстро и прямо', valor: 'Экспресс-поездка с минимальным количеством остановок.' },
        {
          label: '✏️ Другой профиль (ввести...)',
          exigeTexto: true,
          placeholder: 'Укажите цель или стиль вашей поездки...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'Ритм остановок',
      badge: 'Шаг 2 из 4',
      pergunta: 'Отличный выбор! А что касается ритма в пути: как вы предпочитаете делать остановки?',
      opcoes: [
        { label: '☕ Каждые 2 часа (кофе и отдых)', valor: 'Остановки каждые 2 часа, чтобы выпить кофе и размяться.' },
        { label: '⛽ Только заправка / зарядка', valor: 'Только технические остановки для топлива или зарядки батареи.' },
        { label: '📸 Смотровые площадки и виды', valor: 'Остановки на панорамных смотровых площадках вдоль трассы.' },
        {
          label: '✏️ Другой ритм (ввести...)',
          exigeTexto: true,
          placeholder: 'Опишите предпочтительный ритм остановок...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'Питание в дороге',
      badge: 'Шаг 3 из 4',
      pergunta: 'Понял! Каковы ваши предпочтения по питанию во время поездки?',
      opcoes: [
        { label: '🥘 Местные домашние рестораны', valor: 'Традиционная кухня и домашние региональные заведения.' },
        { label: '🥪 Быстрый перекус на АЗС', valor: 'Быстрые и удобные закуски в дорожных сервисных зонах.' },
        { label: '🥗 Легкая и здоровая еда', valor: 'Легкие блюда, свежие салаты и сбалансированное питание.' },
        { label: '🧺 Своя еда и термос', valor: 'Домашняя еда и термос с собой в автомобиле.' },
        {
          label: '✏️ Другие пожелания (ввести...)',
          exigeTexto: true,
          placeholder: 'Опишите пищевые предпочтения или ограничения...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'Бюджет и комфорт',
      badge: 'Шаг 4 из 4',
      pergunta: 'Замечательно! А что насчет бюджета и уровня расходов в этой поездке?',
      opcoes: [
        { label: '💰 Эконом (минимальные траты)', valor: 'Приоритет экономии и разумному контролю расходов.' },
        { label: '⚖️ Баланс (цена/качество)', valor: 'Оптимальное соотношение комфорта и затрат.' },
        { label: '✨ Комфорт и премиум-опыт', valor: 'Высокий комфорт, первоклассные остановки и впечатления.' },
        {
          label: '✏️ Свой бюджет (ввести...)',
          exigeTexto: true,
          placeholder: 'Опишите ваши бюджетные рамки...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'План сформирован',
      badge: 'Итог',
      pergunta: 'Ваш персонализированный план поездки успешно составлен! Что делаем дальше?',
      opcoes: [
        { label: '📱 Отправить в WhatsApp', acao: 'whatsapp' },
        { label: '📧 Отправить по Email', acao: 'email' },
        {
          label: '💬 Задать свободный вопрос',
          exigeTexto: true,
          placeholder: 'Спросите что угодно о вашем маршруте...',
        },
        { label: '🔄 Начать пошаговый опрос заново', acao: 'reiniciar' },
      ],
    },
  ],

  'ur-PK': [
    {
      id: 'perfil',
      titulo: 'سفری پروفائل',
      badge: 'مرحلہ 1 از 4',
      pergunta: 'ہیلو! میں آپ کا اسمارٹ سفری مشیر ہوں۔ آئیے مرحلہ وار آپ کا روٹ تیار کریں! آغاز کے لیے: اس سفر کا بنیادی مقصد کیا ہے؟',
      opcoes: [
        { label: '🏛️ ثقافتی و تاریخی', valor: 'تاریخی مقامات، ورثہ اور عجائب گھروں پر توجہ۔' },
        { label: '🍲 مقامی روایتی کھانے', valor: 'علاقائی کھانوں اور ہائی وے کے مستند ڈھیبوں کا تجربہ۔' },
        { label: '🌿 قدرتی مناظر و ماحولیات', valor: 'قدرتی مناظر، قومی پارک اور دلکش نظارے۔' },
        { label: '👨‍👩‍👧 خاندانی سفر', valor: 'بچوں اور بزرگوں کے ساتھ پرامن اور محفوظ خاندانی سفر۔' },
        { label: '⚡ تیز رفتار اور براہ راست', valor: 'کم سے کم اسٹاپس کے ساتھ تیز اور آرام دہ سفر۔' },
        {
          label: '✏️ دیگر پروفائل (درج کریں...)',
          exigeTexto: true,
          placeholder: 'اپنے سفر کا انداز یا مقصد لکھیں...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'اسٹاپس کی رفتار',
      badge: 'مرحلہ 2 از 4',
      pergunta: 'بہترین انتخاب! ہائی وے پر آپ کس رفتار سے وقفہ لینا پسند کریں گے؟',
      opcoes: [
        { label: '☕ ہر 2 گھنٹے بعد (چائے اور آرام)', valor: 'ہر 2 گھنٹے بعد چائے، سستانے اور آرام کا وقفہ۔' },
        { label: '⛽ صرف فیول یا چارجنگ اسٹاپ', valor: 'صرف ایندھن یا بیٹری چارجنگ کے لیے تکنیکی اسٹاپ۔' },
        { label: '📸 قدرتی مناظر اور سیاحتی مقامات', valor: 'شاہراہ کے دلکش ویوپوائنٹس پر رکنا۔' },
        {
          label: '✏️ دیگر رفتار (درج کریں...)',
          exigeTexto: true,
          placeholder: 'اپنی پسندیدہ رفتار کی تفصیل لکھیں...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'سفر کے دوران کھانا',
      badge: 'مرحلہ 3 از 4',
      pergunta: 'سمجھ گیا! سفر کے دوران کھانے پینے کے لیے آپ کی کیا ترجیح ہے؟',
      opcoes: [
        { label: '🥘 روایتی مقامی ریستوراں', valor: 'گھریلو مقامی کھانا اور علاقائی پکوان۔' },
        { label: '🥪 ہائی وے سروس ایریا میں اسنیکس', valor: 'سروس ایریاز میں فوری اور آسان اسنیکس۔' },
        { label: '🥗 ہلکا اور متوازن کھانا', valor: 'ہلکا کھانا، تازہ سلاد اور صحت بخش غذائیں۔' },
        { label: '🧺 اپنا کھانا اور تھرماس', valor: 'گاڑی میں اپنا کھانا اور تھرماس ساتھ رکھنا۔' },
        {
          label: '✏️ دیگر ترجیح (درج کریں...)',
          exigeTexto: true,
          placeholder: 'کھانے سے متعلق ترجیحات یا پابندیاں لکھیں...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'بجٹ اور معیار',
      badge: 'مرحلہ 4 از 4',
      pergunta: 'شاندار! سفر کے بجٹ اور اخراجات کے معیار کے بارے میں آپ کی کیا ترجیح ہے؟',
      opcoes: [
        { label: '💰 کم خرچ (بجٹ فرینڈلی)', valor: 'شاہراہ پر بچت اور اخراجات پر مکمل کنٹرول۔' },
        { label: '⚖️ متوازن (مناسب قیمت)', valor: 'آرام اور بجٹ کے درمیان بہترین توازن۔' },
        { label: '✨ پریمیم اور اعلیٰ معیار', valor: 'اعلیٰ درجے کا آرام اور شاندار تجربات۔' },
        {
          label: '✏️ دیگر بجٹ تفصیل (درج کریں...)',
          exigeTexto: true,
          placeholder: 'اپنے بجٹ کے ہدف کی وضاحت کریں...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'منصوبہ مکمل',
      badge: 'اختتام',
      pergunta: 'آپ کا ذاتی سفری منصوبہ کامیابی سے تیار کر لیا گیا ہے! اب آپ کیسے آگے بڑھنا چاہیں گے؟',
      opcoes: [
        { label: '📱 واٹس ایپ پر بھیجیں', acao: 'whatsapp' },
        { label: '📧 ای میل پر بھیجیں', acao: 'email' },
        {
          label: '💬 کوئی سوال پوچھیں',
          exigeTexto: true,
          placeholder: 'راستے کے بارے میں کوئی بھی سوال پوچھیں...',
        },
        { label: '🔄 دوبارہ مرحلہ وار شروع کریں', acao: 'reiniciar' },
      ],
    },
  ],

  'id-ID': [
    {
      id: 'perfil',
      titulo: 'Profil Perjalanan',
      badge: 'Langkah 1 dari 4',
      pergunta: 'Halo! Saya konsultan perjalanan pintar Anda. Mari sesuaikan rute Anda langkah demi langkah! Untuk memulai: apa fokus utama perjalanan ini?',
      opcoes: [
        { label: '🏛️ Budaya & Sejarah', valor: 'Fokus pada warisan sejarah, budaya, dan museum.' },
        { label: '🍲 Gastronomi Daerah', valor: 'Fokus pada kuliner khas, hidangan lokal, dan tempat makan pinggir jalan.' },
        { label: '🌿 Ekowisata & Alam', valor: 'Fokus pada keindahan alam, taman nasional, dan pemandangan indah.' },
        { label: '👨‍👩‍👧 Perjalanan Keluarga', valor: 'Perjalanan keluarga dengan anak-anak dan lansia, ritme tenang dan aman.' },
        { label: '⚡ Cepat & Langsung', valor: 'Perjalanan ekspres dengan perhentian sesedikit mungkin.' },
        {
          label: '✏️ Profil lain (ketik...)',
          exigeTexto: true,
          placeholder: 'Ketik profil atau tujuan perjalanan Anda...',
        },
      ],
    },
    {
      id: 'ritmo',
      titulo: 'Ritme Perhentian',
      badge: 'Langkah 2 dari 4',
      pergunta: 'Pilihan bagus! Mengenai ritme perjalanan di jalan raya: bagaimana Anda ingin mengatur perhentian?',
      opcoes: [
        { label: '☕ Setiap 2 jam (kopi & istirahat)', valor: 'Berhenti setiap 2 jam untuk kopi, istirahat, dan meregangkan badan.' },
        { label: '⛽ Hanya untuk isi bahan bakar/listrik', valor: 'Hanya perhentian teknis untuk mengisi bensin atau baterai.' },
        { label: '📸 Tempat pemandangan & wisata', valor: 'Perhentian strategis di spot panorama dan tempat wisata jalan raya.' },
        {
          label: '✏️ Ritme lain (ketik...)',
          exigeTexto: true,
          placeholder: 'Jelaskan ritme perhentian yang Anda inginkan...',
        },
      ],
    },
    {
      id: 'alimentacao',
      titulo: 'Makan Selama Perjalanan',
      badge: 'Langkah 3 dari 4',
      pergunta: 'Dimengerti! Untuk makanan selama perjalanan, apa preferensi kuliner Anda?',
      opcoes: [
        { label: '🥘 Restoran khas daerah', valor: 'Pilihan masakan rumahan dan makanan khas tradisional.' },
        { label: '🥪 Camilan cepat di rest area', valor: 'Makanan cepat saji dan praktis di rest area jalan raya.' },
        { label: '🥗 Makanan ringan & sehat', valor: 'Pilihan makanan ringan, salad segar, dan pola makan sehat.' },
        { label: '🧺 Membawa bekal & termos sendiri', valor: 'Membawa bekal makanan dan termos di dalam kendaraan.' },
        {
          label: '✏️ Preferensi lain (ketik...)',
          exigeTexto: true,
          placeholder: 'Jelaskan preferensi atau pantangan makanan Anda...',
        },
      ],
    },
    {
      id: 'orcamento',
      titulo: 'Anggaran & Gaya',
      badge: 'Langkah 4 dari 4',
      pergunta: 'Sempurna! Dan bagaimana dengan anggaran dan standar pengeluaran perjalanan ini?',
      opcoes: [
        { label: '💰 Hemat (biaya minimal)', valor: 'Prioritas pada penghematan dan kontrol pengeluaran di jalan.' },
        { label: '⚖️ Seimbang (nilai optimal)', valor: 'Keseimbangan yang baik antara kenyamanan dan anggaran.' },
        { label: '✨ Kenyamanan & Pengalaman Premium', valor: 'Fokus pada kenyamanan tinggi dan perhentian berkualitas.' },
        {
          label: '✏️ Detail anggaran lain (ketik...)',
          exigeTexto: true,
          placeholder: 'Jelaskan target anggaran Anda...',
        },
      ],
    },
    {
      id: 'conclusao',
      titulo: 'Rencana Disusun',
      badge: 'Selesai',
      pergunta: 'Rencana perjalanan khusus Anda telah berhasil disusun! Bagaimana Anda ingin melanjutkan?',
      opcoes: [
        { label: '📱 Kirim via WhatsApp', acao: 'whatsapp' },
        { label: '📧 Kirim via E-mail', acao: 'email' },
        {
          label: '💬 Ajukan pertanyaan bebas',
          exigeTexto: true,
          placeholder: 'Ajukan pertanyaan apa pun tentang rute Anda...',
        },
        { label: '🔄 Mulai ulang langkah demi langkah', acao: 'reiniciar' },
      ],
    },
  ],
};

export function obterEtapasChat(idioma = 'pt-BR') {
  return ETAPAS_CHAT[idioma] || ETAPAS_CHAT[idioma?.split('-')[0]] || ETAPAS_CHAT['pt-BR'];
}

export function comporPromptSintese(respostas = {}, dadosViagem = {}, idioma = 'pt-BR') {
  const origem = dadosViagem?.origem || 'Origem';
  const destino = dadosViagem?.destino || 'Destino';
  const clima = dadosViagem?.clima?.temperatura ? `${dadosViagem.clima.temperatura} (${dadosViagem.clima.condicao || ''})` : 'agradável';
  const code = (idioma || 'pt-BR').toLowerCase();

  if (code.startsWith('en')) {
    return (
      `Please synthesize a complete personalized travel recommendation from ${origem} to ${destino} ` +
      `based on these preferences: 1. Trip profile: ${respostas.perfil || 'Balanced'}; ` +
      `2. Stop pace: ${respostas.ritmo || 'Standard'}; 3. Food: ${respostas.alimentacao || 'Regional'}; ` +
      `4. Budget: ${respostas.orcamento || 'Balanced'}. Weather at destination: ${clima}. ` +
      `Provide strategic stop recommendations, highway safety tips and dining suggestions.`
    );
  }

  if (code.startsWith('es')) {
    return (
      `Por favor consolida las recomendaciones personalizadas para la ruta de ${origem} a ${destino} ` +
      `según estas elecciones: 1. Perfil: ${respostas.perfil || 'Equilibrado'}; ` +
      `2. Ritmo de paradas: ${respostas.ritmo || 'Estándar'}; 3. Alimentación: ${respostas.alimentacao || 'Regional'}; ` +
      `4. Presupuesto: ${respostas.orcamento || 'Equilibrado'}. Clima en destino: ${clima}. ` +
      `Brinda consejos de paradas clave, sugerencias gastronómicas y horarios recomendados.`
    );
  }

  if (code.startsWith('fr')) {
    return (
      `Veuillez synthétiser une recommandation de voyage personnalisée de ${origem} à ${destino} ` +
      `selon ces critères: 1. Profil: ${respostas.perfil || 'Équilibré'}; ` +
      `2. Rythme des arrêts: ${respostas.ritmo || 'Standard'}; 3. Gastronomie: ${respostas.alimentacao || 'Régionale'}; ` +
      `4. Budget: ${respostas.orcamento || 'Équilibré'}. Météo à destination: ${clima}. ` +
      `Fournissez des arrêts stratégiques, des conseils de conduite et des spécialités locales.`
    );
  }

  if (code.startsWith('zh')) {
    return (
      `请为从 ${origem} 到 ${destino} 的公路旅行制定个性化综合推荐方案：` +
      `1. 旅行偏好: ${respostas.perfil || '均衡'}; 2. 经停节奏: ${respostas.ritmo || '标准'}; ` +
      `3. 餐饮选择: ${respostas.alimentacao || '地道特色'}; 4. 预算标准: ${respostas.orcamento || '高性价比'}. ` +
      `目的地天气: ${clima}。请提供精选经停点、公路行车安全建议及特色美食推荐。`
    );
  }

  if (code.startsWith('hi')) {
    return (
      `कृपया ${origem} से ${destino} की सड़क यात्रा के लिए एक विस्तृत व्यक्तिगत यात्रा योजना तैयार करें: ` +
      `1. प्रोफ़ाइल: ${respostas.perfil || 'संतुलित'}; 2. ठहराव: ${respostas.ritmo || 'मानक'}; ` +
      `3. खान-पान: ${respostas.alimentacao || 'क्षेत्रीय व्यंजन'}; 4. बजट: ${respostas.orcamento || 'किफायती'}। ` +
      `गंतव्य पर मौसम: ${clima}। मुख्य ठहराव, सुरक्षा सुझाव और भोजन की सिफारिशें शामिल करें।`
    );
  }

  if (code.startsWith('ar')) {
    return (
      `يرجى تلخيص خطة سفر مخصصة ومتكاملة من ${origem} إلى ${destino} بناءً على التفضيلات التالية: ` +
      `1. نمط الرحلة: ${respostas.perfil || 'متوازن'}؛ 2. وتيرة التوقف: ${respostas.ritmo || 'قياسية'}؛ ` +
      `3. التغذية: ${respostas.alimentacao || 'مأكولات محلية'}؛ 4. الميزانية: ${respostas.orcamento || 'اقتصادية'}. ` +
      `حالة الطقس في الوجهة: ${clima}. يرجى تقديم توصيات بمحطات التوقف وإرشادات القيادة والمطاعم المقترحة.`
    );
  }

  if (code.startsWith('bn')) {
    return (
      `অনুগ্রহ করে ${origem} থেকে ${destino} পর্যন্ত ব্যক্তিগত রোড ট্রিপের একটি সামগ্রিক পরিকল্পনা তৈরি করুন: ` +
      `১. ভ্রমণের ধরন: ${respostas.perfil || 'ভারসাম্যপূর্ণ'}; ২. বিরতির ব্যবধান: ${respostas.ritmo || 'সাধারণ'}; ` +
      `৩. খাবার: ${respostas.alimentacao || 'স্থানীয় রান্না'}; ৪. বাজেট: ${respostas.orcamento || 'সাশ্রয়ী'}। ` +
      `গন্তব্যে আবহাওয়া: ${clima}। প্রয়োজনীয় বিরতি, নিরাপদ ড্রাইভিং পরামর্শ এবং খাবারের সুপারিশ প্রদান করুন।`
    );
  }

  if (code.startsWith('ru')) {
    return (
      `Пожалуйста, составьте подробный персонализированный маршрут поездки из ${origem} в ${destino} ` +
      `на основе предпочтений: 1. Профиль: ${respostas.perfil || 'Сбалансированный'}; ` +
      `2. Темп остановок: ${respostas.ritmo || 'Каждые 2 часа'}; 3. Питание: ${respostas.alimentacao || 'Местная кухня'}; ` +
      `4. Бюджет: ${respostas.orcamento || 'Оптимальный'}. Погода в пункте назначения: ${clima}. ` +
      `Укажите стратегические остановки, советы по безопасности и гастрономические рекомендации.`
    );
  }

  if (code.startsWith('ur')) {
    return (
      `براہ کرم ${origem} سے ${destino} کے لیے ذاتی روڈ ٹرپ کی تفصیلی سفارشات مرتب کریں: ` +
      `1. سفر کی نوعیت: ${respostas.perfil || 'متوازن'}؛ 2. اسٹاپس کی رفتار: ${respostas.ritmo || 'معیاری'}؛ ` +
      `3. خوراک: ${respostas.alimentacao || 'روایتی کھانے'}؛ 4. بجٹ: ${respostas.orcamento || 'مناسب'}۔ ` +
      `منزل پر موسم: ${clima}۔ اہم اسٹاپس، محفوظ ڈرائیونگ کی تجاویز اور تجویز کردہ کھانے شامل کریں۔`
    );
  }

  if (code.startsWith('id')) {
    return (
      `Mohon susun rekomendasi perjalanan darat terpersonalisasi dari ${origem} ke ${destino} ` +
      `berdasarkan preferensi ini: 1. Profil: ${respostas.perfil || 'Seimbang'}; ` +
      `2. Ritme perhentian: ${respostas.ritmo || 'Standar'}; 3. Makanan: ${respostas.alimentacao || 'Khas Daerah'}; ` +
      `4. Anggaran: ${respostas.orcamento || 'Optimal'}. Cuaca di tujuan: ${clima}. ` +
      `Berikan rekomendasi perhentian strategis, tips keselamatan berkendara, dan saran kuliner.`
    );
  }

  return (
    `Por favor, elabore uma síntese detalhada e personalizada para a viagem rodoviária de ${origem} até ${destino} ` +
    `com base nas escolhas estruturadas do viajante:\n` +
    `• Perfil principal: ${respostas.perfil || 'Equilibrado'}\n` +
    `• Ritmo de paradas: ${respostas.ritmo || 'A cada 2 horas'}\n` +
    `• Preferência alimentar: ${respostas.alimentacao || 'Gastronomia regional'}\n` +
    `• Orçamento e padrão: ${respostas.orcamento || 'Custo-benefício'}\n` +
    `• Condição climática: ${clima}\n\n` +
    `Destaque as melhores paradas estratégicas, dicas gastronômicas na rodovia e orientações práticas de direção e descanso.`
  );
}

export function gerarSinteseFallback(respostas = {}, dadosViagem = {}, idioma = 'pt-BR') {
  const origem = dadosViagem?.origem || 'Origem';
  const destino = dadosViagem?.destino || 'Destino';
  const code = (idioma || 'pt-BR').toLowerCase();

  if (code.startsWith('en')) {
    return (
      `Here is your consolidated travel plan from ${origem} to ${destino}:\n` +
      `• Profile: ${respostas.perfil || 'Balanced'}\n` +
      `• Stop Pace: ${respostas.ritmo || 'Every 2 hours'}\n` +
      `• Food: ${respostas.alimentacao || 'Regional'}\n` +
      `• Budget: ${respostas.orcamento || 'Balanced'}\n\n` +
      `💡 Key tips: stay hydrated, inspect vehicle tire pressure and use our multi-channel dispatch below to send this plan to your phone or e-mail!`
    );
  }

  if (code.startsWith('es')) {
    return (
      `Plan personalizado consolidado de ${origem} a ${destino}:\n` +
      `• Perfil: ${respostas.perfil || 'Equilibrado'}\n` +
      `• Ritmo de paradas: ${respostas.ritmo || 'Cada 2 horas'}\n` +
      `• Alimentación: ${respostas.alimentacao || 'Regional'}\n` +
      `• Presupuesto: ${respostas.orcamento || 'Equilibrado'}\n\n` +
      `💡 Consejos prácticos: mantén agua fresca en el vehículo, revisa el clima antes de salir y despacha este itinerario a tu WhatsApp o correo.`
    );
  }

  if (code.startsWith('fr')) {
    return (
      `Plan de voyage personnalisé consolidé de ${origem} à ${destino} :\n` +
      `• Profil : ${respostas.perfil || 'Équilibré'}\n` +
      `• Rythme des arrêts : ${respostas.ritmo || 'Toutes les 2 heures'}\n` +
      `• Alimentation : ${respostas.alimentacao || 'Gastronomie régionale'}\n` +
      `• Budget : ${respostas.orcamento || 'Équilibré'}\n\n` +
      `💡 Conseils pratiques : restez hydraté, vérifiez la pression des pneus et utilisez les options ci-dessous pour recevoir cet itinéraire par WhatsApp ou e-mail !`
    );
  }

  if (code.startsWith('zh')) {
    return (
      `从 ${origem} 到 ${destino} 的个性化综合旅行方案：\n` +
      `• 旅行偏好: ${respostas.perfil || '均衡探索'}\n` +
      `• 经停节奏: ${respostas.ritmo || '每2小时休息一次'}\n` +
      `• 餐饮偏好: ${respostas.alimentacao || '地道特色美食'}\n` +
      `• 预算标准: ${respostas.orcamento || '高性价比'}\n\n` +
      `💡 出行贴士: 保持水分充足，出行前检查车况与天气，并可使用下方按钮直接将行程发送至 WhatsApp 或电子邮件！`
    );
  }

  if (code.startsWith('hi')) {
    return (
      `${origem} से ${destino} के लिए समेकित यात्रा योजना:\n` +
      `• प्रोफ़ाइल: ${respostas.perfil || 'संतुलित'}\n` +
      `• ठहराव की गति: ${respostas.ritmo || 'प्रत्येक 2 घंटे में'}\n` +
      `• भोजन: ${respostas.alimentacao || 'पारंपरिक स्थानीय व्यंजन'}\n` +
      `• बजट: ${respostas.orcamento || 'किफायती'}\n\n` +
      `💡 व्यावहारिक सुझाव: पर्याप्त पानी पिएं, यात्रा से पहले वाहन की जांच करें और नीचे दिए गए विकल्पों से यह योजना सीधे अपने फोन या ईमेल पर प्राप्त करें!`
    );
  }

  if (code.startsWith('ar')) {
    return (
      `خطة السفر المجمعة والمخصصة من ${origem} إلى ${destino}:\n` +
      `• نمط السفر: ${respostas.perfil || 'متوازن'}\n` +
      `• وتيرة التوقف: ${respostas.ritmo || 'كل ساعتين للاستراحة'}\n` +
      `• خيارات الأكل: ${respostas.alimentacao || 'أطباق ومطاعم محلية'}\n` +
      `• الميزانية: ${respostas.orcamento || 'قيمة ممتازة'}\n\n` +
      `💡 نصائح عملية: حافظ على شرب الماء، وتحقق من ضغط إطارات السيارة قبل الانطلاق، واستخدم الإجراءات أدناه لإرسال هذا المسار عبر واتساب أو البريد الإلكتروني!`
    );
  }

  if (code.startsWith('bn')) {
    return (
      `${origem} থেকে ${destino} পর্যন্ত সমন্বিত ভ্রমণ পরিকল্পনা:\n` +
      `• ভ্রমণের ধরন: ${respostas.perfil || 'ভারসাম্যপূর্ণ'}\n` +
      `• বিরতির গতি: ${respostas.ritmo || 'প্রতি ২ ঘণ্টা পরপর'}\n` +
      `• খাবার: ${respostas.alimentacao || 'স্থানীয় ঐতিহ্যবাহী খাবার'}\n` +
      `• বাজেট: ${respostas.orcamento || 'সাশ্রয়ী'}\n\n` +
      `💡 প্রয়োজনীয় পরামর্শ: প্রচুর পানি পান করুন, গাড়ির টায়ার পরীক্ষা করুন এবং নীচের বিকল্পগুলো ব্যবহার করে এই পরিকল্পনাটি আপনার হোয়াটসঅ্যাপ বা ইমেলে পাঠান!`
    );
  }

  if (code.startsWith('ru')) {
    return (
      `Сводный персональный план поездки из ${origem} в ${destino}:\n` +
      `• Профиль: ${respostas.perfil || 'Сбалансированный'}\n` +
      `• Темп остановок: ${respostas.ritmo || 'Каждые 2 часа для отдыха'}\n` +
      `• Питание: ${respostas.alimentacao || 'Региональная кухня'}\n` +
      `• Бюджет: ${respostas.orcamento || 'Оптимальное соотношение'}\n\n` +
      `💡 Практические советы: пейте достаточно воды, проверьте давление в шинах перед поездкой и воспользуйтесь отправкой этого маршрута в WhatsApp или на Email!`
    );
  }

  if (code.startsWith('ur')) {
    return (
      `${origem} سے ${destino} کے لیے مجموعی سفری منصوبہ:\n` +
      `• سفر کا انداز: ${respostas.perfil || 'متوازن'}\n` +
      `• اسٹاپس کی رفتار: ${respostas.ritmo || 'ہر 2 گھنٹے بعد آرام'}\n` +
      `• کھانا: ${respostas.alimentacao || 'روایتی پکوان'}\n` +
      `• بجٹ: ${respostas.orcamento || 'بہترین کفایت'}\n\n` +
      `💡 مفید مشورے: سفر کے دوران پانی پیتے رہیں، روانگی سے قبل گاڑی کی جانچ کریں اور نیچے دیے گئے بٹنوں سے یہ خاکہ واٹس ایپ یا ای میل پر حاصل کریں!`
    );
  }

  if (code.startsWith('id')) {
    return (
      `Rencana Perjalanan Terkonsolidasi dari ${origem} ke ${destino}:\n` +
      `• Profil: ${respostas.perfil || 'Seimbang dan Budaya'}\n` +
      `• Ritme Perhentian: ${respostas.ritmo || 'Setiap 2 jam untuk istirahat'}\n` +
      `• Makanan: ${respostas.alimentacao || 'Kuliner khas daerah'}\n` +
      `• Anggaran: ${respostas.orcamento || 'Ekonomis dan optimal'}\n\n` +
      `💡 Tips Praktis: jaga hidrasi tubuh, periksa kondisi kendaraan sebelum berangkat, dan gunakan tombol di bawah untuk mengirim rencana ini langsung ke WhatsApp atau E-mail!`
    );
  }

  return (
    `Plano Personalizado Consolidado de ${origem} para ${destino}:\n` +
    `• Perfil do Viajante: ${respostas.perfil || 'Cultural e Regional'}\n` +
    `• Ritmo de Paradas: ${respostas.ritmo || 'A cada 2 horas para descanso'}\n` +
    `• Alimentação: ${respostas.alimentacao || 'Pratos típicos e gastronomia regional'}\n` +
    `• Orçamento: ${respostas.orcamento || 'Equilibrado com ótimo custo-benefício'}\n\n` +
    `💡 Recomendações Práticas: programe suas paradas nos postos recomendados do mapa, mantenha hidratação no veículo e confira o clima antes de partir. Você pode despachar este roteiro completo diretamente para seu WhatsApp ou E-mail!`
  );
}
