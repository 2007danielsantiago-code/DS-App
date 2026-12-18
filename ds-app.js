const commandForm = document.querySelector("#ds-command-form");
const commandInput = document.querySelector("#ds-command-input");
const characterCount = document.querySelector("#ds-character-count");
const micButton = document.querySelector("#ds-mic-button");
const stopRecordingButton = document.querySelector("#ds-stop-recording");
const recordingStatus = document.querySelector("#ds-recording-status");
const recordingLabel = document.querySelector("#ds-recording-label");
const resultCard = document.querySelector("#ds-result-card");
const resultMessage = document.querySelector("#ds-result-message");
const usageLabel = document.querySelector("#ds-usage");

const DAILY_LIMIT = 5;
const MAX_AUDIO_SECONDS = 30;
const COMMAND_COLLECTION = "ds.commands";

let mediaRecorder = null;
let recordedChunks = [];
let recordingStartedAt = 0;
let recordingTimer = null;

const getOwner = () => localStorage.getItem("ds.study.owner") || "local";
const commandKey = () => `${COMMAND_COLLECTION}.${getOwner()}`;

const greeting = () => {
  return "Olá";
};

const firstName = () => {
  const name = localStorage.getItem("ds.nickname");
  if (!name) return "";
  return name.trim().split(/\s+/)[0];
};

const animateText = (element, text) => {
  let index = 0;
  element.textContent = "";
  const interval = window.setInterval(() => {
    element.textContent += text[index] || "";
    index += 1;
    if (index > text.length) window.clearInterval(interval);
  }, 45);
};

const greetingElement = document.querySelector("#ds-greeting");
if (greetingElement) {
  const name = firstName();
  const greetingText = `${greeting()}${name ? `, ${name}` : ""}.`;
  const fitGreeting = () => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;
    const width = greetingElement.clientWidth || innerWidth - 54;
    let size = Math.min(50, Math.max(24, width * 0.17));
    context.font = `${size}px Aubrey`;
    const textWidth = context.measureText(greetingText).width;
    const availableWidth = Math.max(120, width);
    if (textWidth > availableWidth) {
      size = Math.max(20, size * (availableWidth / textWidth));
    }
    greetingElement.style.fontSize = `${size}px`;
  };
  fitGreeting();
  document.fonts?.ready.then(fitGreeting);
  window.addEventListener("resize", fitGreeting);
  animateText(greetingElement, greetingText);
}

const dateElement = document.querySelector("#ds-date");
if (dateElement) {
  const now = new Date();
  const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const months = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];
  dateElement.textContent = `${weekdays[now.getDay()]} ${now.getDate()} de ${months[now.getMonth()]}`;
}

const accountName = document.querySelector("#ds-account-name");
if (accountName) {
  accountName.textContent = firstName() || "Minha conta";
}

const profilePicture = sessionStorage.getItem("ds.profilePicture");
if (profilePicture) {
  const pictureElement = document.querySelector("#ds-profile-picture");
  if (pictureElement) pictureElement.src = profilePicture;
}

const getUsage = () => {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(`${commandKey()}.usage`) || "null");
  } catch (error) {
    console.error("Não foi possível ler o uso diário de pesquisas:", error);
    return { date: today, count: 0 };
  }
  if (!stored || stored.date !== today) return { date: today, count: 0 };
  return stored;
};

const saveUsage = (usage) =>
  localStorage.setItem(`${commandKey()}.usage`, JSON.stringify(usage));

const getCommands = () => {
  try {
    const value = JSON.parse(localStorage.getItem(commandKey()) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const saveCommand = (command) => {
  const commands = getCommands();
  commands.unshift(command);
  localStorage.setItem(commandKey(), JSON.stringify(commands.slice(0, 100)));
};

const renderUsage = () => {
  const usage = getUsage();
  if (usageLabel) {
    usageLabel.textContent = `Free · ${usage.count}/${DAILY_LIMIT} pesquisas hoje`;
  }
};

renderUsage();

const researchByArea = {
  tecnologia: {
    name: "Tecnologia",
    summary: "IA aplicada, automação e segurança seguem como temas de maior movimento. Empresas valorizam profissionais que unem conhecimento técnico à capacidade de resolver problemas.",
    tags: ["IA aplicada", "Cibersegurança", "Dados"],
  },
  saude: {
    name: "Saúde",
    summary: "Telemedicina, medicina preventiva e uso de dados clínicos ampliam a oferta de serviços. A transformação digital exige cuidados crescentes com privacidade e experiência do paciente.",
    tags: ["Telemedicina", "Saúde digital", "Prevenção"],
  },
  educacao: {
    name: "Educação",
    summary: "Aprendizagem personalizada e ferramentas educacionais apoiadas por IA ganham espaço. O mercado busca profissionais capazes de medir resultados e criar experiências acessíveis.",
    tags: ["EdTech", "IA educacional", "Formação"],
  },
  financas: {
    name: "Finanças",
    summary: "Automação financeira, open finance e análise preditiva estão mudando os serviços. A demanda cresce para especialistas que conciliem dados, segurança e atendimento personalizado.",
    tags: ["Open finance", "FinTech", "Análise"],
  },
  marketing: {
    name: "Marketing",
    summary: "Conteúdo próprio, automação criativa e dados first-party mudam a maneira de captar atenção. Estratégias combinando comunidade, conteúdo útil e mensuração ganham relevância.",
    tags: ["Conteúdo", "CRM", "Comunidades"],
  },
  direito: {
    name: "Direito",
    summary: "Automação documental, privacidade e regulamentação de IA são frentes em expansão. Escritórios e equipes jurídicas buscam especialistas em tecnologia e processos digitais.",
    tags: ["IA jurídica", "Privacidade", "Regulação"],
  },
  vendas: {
    name: "Vendas",
    summary: "Venda consultiva, análise de intenção e automação comercial aceleram ciclos de negócio. Profissionais que dominam dados e relacionamento têm vantagem competitiva.",
    tags: ["SalesTech", "RevOps", "Prospecção"],
  },
  agronegocio: {
    name: "Agronegócio",
    summary: "Tecnologia no campo, rastreabilidade e gestão climática estão ampliando produtividade e mercados. Sustentabilidade e eficiência ganham protagonismo.",
    tags: ["Agrotech", "Sustentabilidade", "Rastreabilidade"],
  },
  moda: {
    name: "Moda",
    summary: "Hoje o Mercado da moda amanheceu fervoroso, indústrias textis geram expectativas para 2027, destaque para Egrey triplicando sua operação em São Paulo além das movimentações badaladas na avenida...",
    tags: ["Produção sob demanda", "Sustentabilidade", "Digital"],
  },
  ciencia: {
    name: "Ciência",
    summary: "Pesquisa colaborativa, ferramentas computacionais e dados abertos aceleram descobertas. Comunicação científica clara amplia impacto e oportunidades.",
    tags: ["Dados abertos", "Inovação", "Colaboração"],
  },
  varejo: {
    name: "Varejo",
    summary: "Omnicanalidade, personalização e operações orientadas por dados transformam a jornada de compra. Eficiência logística continua decisiva.",
    tags: ["Omnicanal", "Dados", "Logística"],
  },
  esportes: {
    name: "Esportes",
    summary: "Tecnologia vestível, análise de desempenho e entretenimento digital ampliam oportunidades. Conteúdo e experiência dos fãs ganham relevância.",
    tags: ["Performance", "Esports", "Experiência"],
  },
  industrial: {
    name: "Industrial",
    summary: "Automação, manutenção preditiva e manufatura enxuta ampliam a competitividade. Dados conectados ajudam a reduzir custos e desperdícios.",
    tags: ["Indústria 4.0", "Automação", "Eficiência"],
  },
};

const briefingSummary = document.querySelector("#ds-briefing-summary");
const profileIcon = document.querySelector("#ds-profile-icon");
const profileName = document.querySelector("#ds-profile-name");
const profileDescription = document.querySelector("#ds-profile-description");

const renderResearchBriefing = (areaKey) => {
  const research = researchByArea[areaKey] || researchByArea.tecnologia;
  if (briefingSummary) briefingSummary.textContent = research.summary;
};

const savedArea = localStorage.getItem("ds.research.area");
const normalizeArea = (area) => {
  const value = String(area || "Tecnologia")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const aliases = {
    marketing: "marketing",
    financas: "financas",
    saude: "saude",
    educacao: "educacao",
    direito: "direito",
    vendas: "vendas",
    agronegocio: "agronegocio",
    moda: "moda",
    ciencia: "ciencia",
    varejo: "varejo",
    esportes: "esportes",
    industrial: "industrial",
  };
  return aliases[value] || "tecnologia";
};
renderResearchBriefing(normalizeArea(savedArea));

if (commandInput && characterCount) {
  commandInput.addEventListener("input", () => {
    characterCount.textContent = String(commandInput.value.length);
  });
}

const showResult = (message) => {
  if (!resultCard || !resultMessage) return;
  resultMessage.textContent = message;
  resultCard.hidden = false;
};

const consumeCommandQuota = () => {
  const usage = getUsage();
  if (usage.count >= DAILY_LIMIT) {
    showResult("Seu limite diário de 5 pesquisas foi atingido. Ele será renovado em 24 horas.");
    return false;
  }
  usage.count += 1;
  saveUsage(usage);
  renderUsage();
  return true;
};

const submitCommand = (text, type = "text", durationSeconds = null) => {
  const normalized = text.trim();
  if (!normalized) {
    showResult("Digite um tema antes de pesquisar.");
    commandInput?.focus();
    return;
  }
  if (normalized.length > 300) {
    showResult("A pesquisa passou de 300 caracteres.");
    return;
  }
  if (!consumeCommandQuota()) return;

  saveCommand({
    id: window.crypto?.randomUUID?.() || `command-${Date.now()}`,
    text: normalized,
    type,
    durationSeconds,
    status: "PENDING_BACKEND",
    createdAt: new Date().toISOString(),
  });

  showResult(
    type === "audio"
      ? `Gravação capturada (${durationSeconds}s), mas o arquivo ainda não foi enviado ou transcrito. A integração com o servidor será ativada depois.`
      : "Pesquisa salva neste dispositivo. O briefing personalizado será conectado à pesquisa em tempo real depois.",
  );
  if (commandInput) {
    commandInput.value = "";
    characterCount.textContent = "0";
  }
};

if (commandForm) {
  commandForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitCommand(commandInput?.value || "");
  });
}

const formatRecordingTime = (seconds) =>
  `0:${String(seconds).padStart(2, "0")}`;

const stopRecording = () => {
  if (!mediaRecorder || mediaRecorder.state === "inactive") return;
  mediaRecorder.stop();
};

if (stopRecordingButton) {
  stopRecordingButton.addEventListener("click", stopRecording);
}

const startRecording = async () => {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    showResult("Gravação de áudio não está disponível neste navegador.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) recordedChunks.push(event.data);
    });
    mediaRecorder.addEventListener("stop", () => {
      window.clearInterval(recordingTimer);
      const durationSeconds = Math.max(
        1,
        Math.min(
          MAX_AUDIO_SECONDS,
          Math.round((Date.now() - recordingStartedAt) / 1000),
        ),
      );
      stream.getTracks().forEach((track) => track.stop());
      recordingStatus.hidden = true;
      micButton?.removeAttribute("disabled");

      if (recordedChunks.length === 0) {
        showResult("Não foi possível capturar o áudio.");
        return;
      }
      submitCommand(
        `Áudio capturado (${durationSeconds}s)`,
        "audio",
        durationSeconds,
      );
    });

    recordingStartedAt = Date.now();
    mediaRecorder.start();
    recordingStatus.hidden = false;
    micButton.disabled = true;

    let elapsed = 0;
    recordingLabel.textContent = formatRecordingTime(elapsed);
    recordingTimer = window.setInterval(() => {
      elapsed += 1;
      recordingLabel.textContent = `Gravando ${formatRecordingTime(elapsed)}`;
      if (elapsed >= MAX_AUDIO_SECONDS) stopRecording();
    }, 1000);
  } catch (error) {
    console.error("Não foi possível acessar o microfone:", error);
    showResult("Permita o acesso ao microfone para gravar sua pesquisa.");
  }
};

if (micButton) {
  micButton.addEventListener("click", () => {
    if (mediaRecorder?.state === "recording") {
      stopRecording();
      return;
    }
    startRecording();
  });
}

const profileButton = document.querySelector("#ds-profile-button");
const accountMenu = document.querySelector("#ds-account-menu");
if (profileButton && accountMenu) {
  profileButton.addEventListener("click", () => {
    window.location.href = "perfil.html";
  });
}

document.querySelectorAll(".ds-connection-item").forEach((button) => {
  button.addEventListener("click", () => {
    showResult(
      `${button.dataset.provider} ainda não está conectado. A integração OAuth será ativada quando as credenciais do provedor estiverem configuradas.`,
    );
  });
});

document.querySelector("#ds-notification-button")?.addEventListener("click", () => {
  showResult("O número de notificações exibido é ilustrativo. Notificações reais serão ativadas quando o serviço estiver configurado.");
});

document.querySelector("#ds-plan-button")?.addEventListener("click", () => {
  showResult(`Plano Free: ${DAILY_LIMIT} pesquisas por dia. O plano Pro será ativado quando os pagamentos forem configurados.`);
});

