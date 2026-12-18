document.querySelectorAll(".password-toggle").forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const input = document.getElementById(toggle.getAttribute("aria-controls"));
    const isPassword = input.type === "password";

    input.type = isPassword ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(isPassword));
    toggle.setAttribute(
      "aria-label",
      isPassword ? "Ocultar senha" : "Mostrar senha",
    );
  });
});

const settingsButton = document.querySelector(".settings-action");
const accountMenu = document.querySelector("#account-menu");
if (settingsButton && accountMenu) {
  const setAccountMenuOpen = (isOpen) => {
    accountMenu.hidden = !isOpen;
    settingsButton.setAttribute("aria-expanded", String(isOpen));
  };

  settingsButton.addEventListener("click", () => {
    setAccountMenuOpen(accountMenu.hidden);
  });

  document.addEventListener("click", (event) => {
    if (
      !accountMenu.hidden &&
      !accountMenu.contains(event.target) &&
      !settingsButton.contains(event.target)
    ) {
      setAccountMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setAccountMenuOpen(false);
    }
  });
}

const planSelector = document.querySelector("#plan-selector");
if (planSelector) {
  const planOptions = planSelector.querySelectorAll(".plan-option");
  const savedPlan = localStorage.getItem("ds.plan");
  let selectedPlan = ["free", "plus"].includes(savedPlan) ? savedPlan : null;
  let isPlanSelectorExpanded = selectedPlan === null;

  const renderPlanSelector = () => {
    planSelector.dataset.expanded = String(isPlanSelectorExpanded);

    planOptions.forEach((option) => {
      const isSelected = option.dataset.plan === selectedPlan;
      option.hidden = !isPlanSelectorExpanded && !isSelected;
      option.setAttribute("aria-pressed", String(isSelected));
      option.setAttribute(
        "aria-label",
        isPlanSelectorExpanded
          ? `Selecionar plano ${option.textContent.trim()}`
          : `Plano ${option.textContent.trim()} selecionado. Clique para alterar.`,
      );
    });
  };

  planOptions.forEach((option) => {
    option.addEventListener("click", () => {
      if (!isPlanSelectorExpanded && option.dataset.plan === selectedPlan) {
        isPlanSelectorExpanded = true;
      } else {
        selectedPlan = option.dataset.plan;
        localStorage.setItem("ds.plan", selectedPlan);
        isPlanSelectorExpanded = false;
      }

      renderPlanSelector();
    });
  });

  renderPlanSelector();
}

const ageRange = document.querySelector("#age-range");
if (ageRange) {
  const ageValue = document.querySelector("#age-value");
  const updateAge = () => {
    const age = Number(ageRange.value);
    ageValue.textContent = `${age} ${age === 1 ? "Ano" : "Anos"}`;
    ageRange.style.setProperty(
      "--age-progress",
      `${(age / Number(ageRange.max)) * 100}%`,
    );
  };

  ageRange.addEventListener("input", updateAge);
  updateAge();
}

const ageForm = document.querySelector("#age-form");
if (ageForm) {
  ageForm.addEventListener("submit", (event) => {
    event.preventDefault();
    localStorage.setItem("ds.age", ageRange.value);
    window.location.href = "onboarding-area.html";
  });
}

const areaForm = document.querySelector("#area-form");
if (areaForm) {
  const areaSelect = document.querySelector("#area-select");
  const areaMenu = document.querySelector("#area-menu");

  if (areaSelect && areaMenu) {
    areaSelect.addEventListener("click", () => {
      areaMenu.hidden = !areaMenu.hidden;
      areaSelect.setAttribute("aria-expanded", String(!areaMenu.hidden));
    });

    areaMenu.querySelectorAll("button").forEach((option) => {
      option.addEventListener("click", () => {
        areaSelect.dataset.value = option.dataset.value;
        areaSelect.textContent = option.textContent.trim();
        areaMenu.hidden = true;
        areaSelect.setAttribute("aria-expanded", "false");
      });
    });
  }

  areaForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const selected = areaSelect?.dataset.value || "Tecnologia";
    localStorage.setItem("ds.research.area", selected);
    window.location.href = "onboarding-nome.html";
  });
}

const nicknameForm = document.querySelector("#nickname-form");
if (nicknameForm) {
  const nicknameInput = nicknameForm.elements.nickname;
  const nicknameCount = document.querySelector("#nickname-count");
  nicknameInput?.addEventListener("input", () => {
    if (nicknameCount) nicknameCount.textContent = `${nicknameInput.value.length}/20`;
  });
  nicknameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const nickname = nicknameForm.elements.nickname.value.trim();
    localStorage.setItem("ds.nickname", nickname);
    window.location.href = "principal.html";
  });
}

const photoInput = document.querySelector("#profile-photo-input");
if (photoInput) {
  const photoPreview = document.querySelector("#profile-preview");
  const photoStatus = document.querySelector("#photo-status");

  document.querySelectorAll(".photo-picker").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.capture) {
        photoInput.setAttribute("capture", button.dataset.capture);
      } else {
        photoInput.removeAttribute("capture");
      }

      photoInput.click();
    });
  });

  photoInput.addEventListener("change", () => {
    const [file] = photoInput.files;
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      photoStatus.textContent = "Selecione um arquivo de imagem.";
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      try {
        sessionStorage.setItem("ds.profilePicture", reader.result);
        photoPreview.src = reader.result;
        photoStatus.textContent = "";
      } catch (error) {
        if (error instanceof DOMException && error.name === "QuotaExceededError") {
          photoStatus.textContent =
            "Não foi possível carregar essa imagem. Tente outra foto.";
          return;
        }

        throw error;
      }
    });
    reader.addEventListener("error", () => {
      photoStatus.textContent = "Não foi possível ler essa imagem.";
    });
    reader.readAsDataURL(file);
  });
}

const profileForm = document.querySelector("#profile-form");
if (profileForm) {
  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    window.location.href = "principal.html";
  });
}

const skipProfile = document.querySelector(".skip-profile");
if (skipProfile) {
  skipProfile.addEventListener("click", () => {
    sessionStorage.removeItem("ds.profilePicture");
  });
}

const homeGreeting = document.querySelector("#home-greeting");
if (homeGreeting) {
  const nickname = localStorage.getItem("ds.nickname") || "estudante";
  homeGreeting.textContent = `Olá, ${nickname}.`;
  const profileGreeting = document.querySelector("#profile-greeting");
  if (profileGreeting) {
    profileGreeting.textContent = nickname;
  }

  const savedPicture = sessionStorage.getItem("ds.profilePicture");
  if (savedPicture) {
    const profileImage = document.querySelector("#home-profile-picture");
    if (profileImage) {
      profileImage.src = savedPicture;
      profileImage.classList.add("user-profile-picture");
    }
    document.querySelectorAll(".study-profile-picture img").forEach((image) => {
      image.src = savedPicture;
    });
  }
}

const profileFullName = document.querySelector("#ds-profile-fullname");
if (profileFullName) {
  const nickname = localStorage.getItem("ds.nickname") || "Usuário";
  const age = localStorage.getItem("ds.age") || "25";
  const area = localStorage.getItem("ds.research.area") || "Tecnologia";
  profileFullName.textContent = nickname;
  document.querySelector("#ds-profile-age").textContent = age;
  document.querySelector("#ds-profile-area").textContent = area;
  const profileAreaIcon = document.querySelector("#ds-profile-area-icon");
  const areaIcons = {
    Tecnologia: "img/logo.png",
    Saúde: "img/termometro.png",
    Educação: "img/livro.png",
    Finanças: "img/casa.png",
    Marketing: "img/lupa.png",
    Direito: "img/arquivos.png",
    Vendas: "img/casa.png",
    Agronegócio: "img/alfinete2.png",
    Moda: "img/modelo.png",
    Ciência: "img/livro.png",
    Varejo: "img/casa.png",
    Esportes: "img/termometro.png",
    Industrial: "img/engrenagem.png",
  };
  if (profileAreaIcon) profileAreaIcon.src = areaIcons[area] || "img/casa.png";
  document.querySelector("#ds-profile-email").value =
    localStorage.getItem("ds.profileEmail") || "";
  document.querySelector("#ds-profile-home")?.addEventListener("click", () => {
    window.location.href = "principal.html";
  });
  document.querySelector("#ds-profile-password")?.addEventListener("click", () => {
    window.location.href = "redefinir-senha.html";
  });
  document.querySelector("#ds-profile-invite")?.addEventListener("click", () => {
    if (navigator.share) {
      navigator.share({ title: "DS App", url: window.location.origin });
    }
  });
  document.querySelector("#ds-profile-add-account")?.addEventListener("click", () => {
    window.location.href = "cadastro.html";
  });
  document.querySelector("#ds-profile-add-plan")?.addEventListener("click", () => {
    window.location.href = "cadastro.html";
  });
  document.querySelector(".ds-profile-eye")?.addEventListener("click", (event) => {
    const input = event.currentTarget.closest("span")?.querySelector("input");
    if (!input) return;
    input.type = input.type === "password" ? "text" : "password";
  });
  document.querySelector(".ds-profile-mail")?.addEventListener("click", () => {
    window.location.href = "redefinir-senha.html";
  });
}

const accountStatus = document.querySelector(".app-status");
const updateAgentStatus = (message) => {
  if (accountStatus) {
    accountStatus.textContent = message;
  }
};

const checkinQuestions = [
  {
    key: "focus",
    question: "O que você gostaria de organizar primeiro?",
    options: [
      "Meu dinheiro",
      "Minha independência",
      "Um objetivo importante",
      "Ainda estou descobrindo",
    ],
  },
  {
    key: "stage",
    question: "Como está esse aspecto da sua vida hoje?",
    options: [
      "Estou começando a pensar nisso",
      "Já dei alguns primeiros passos",
      "Quero ajustar o que já faço",
      "Prefiro explicar aos poucos",
    ],
  },
  {
    key: "pace",
    question: "Que ritmo parece bom para você agora?",
    options: [
      "Um passo pequeno de cada vez",
      "Um plano leve para as próximas semanas",
      "Quero entender melhor antes de decidir",
      "Ainda não sei — vamos conversar",
    ],
  },
];

const checkinCard = document.querySelector("#checkin-card");
const checkinComplete = document.querySelector("#checkin-complete");
const checkinQuestion = document.querySelector("#checkin-question");
const checkinOptions = document.querySelector("#checkin-options");
const checkinCount = document.querySelector("#checkin-count");
const checkinProgress = document.querySelector("#checkin-progress");
const checkinCustomForm = document.querySelector("#checkin-custom-form");
const checkinCustomAnswer = document.querySelector("#checkin-custom-answer");
const journeyEmpty = document.querySelector("#journey-empty");
const journeySummary = document.querySelector("#journey-summary");
const startCheckinButton = document.querySelector("#start-checkin");
let currentCheckinStep = 0;
let checkinAnswers = [];
let savedCheckin = null;

try {
  const storedCheckin = JSON.parse(localStorage.getItem("ds.lifeCheckin") || "null");
  if (
    storedCheckin &&
    Array.isArray(storedCheckin.answers) &&
    storedCheckin.answers.length === checkinQuestions.length &&
    storedCheckin.answers.every((answer) => typeof answer === "string")
  ) {
    savedCheckin = storedCheckin;
  }
} catch (error) {
  console.error("Não foi possível ler o check-in salvo:", error);
}

const renderJourney = (checkin) => {
  if (!checkin || !Array.isArray(checkin.answers)) return;

  const journeyFocus = document.querySelector("#journey-focus");
  const journeyStage = document.querySelector("#journey-stage");
  if (!journeyFocus || !journeyStage || !journeyEmpty || !journeySummary) return;

  const [focus, stage, pace] = checkin.answers;
  journeyFocus.textContent = focus || "";
  journeyStage.textContent = stage
    ? `Hoje: ${stage.toLowerCase()}. Seu ritmo: ${(pace || "").toLowerCase()}.`
    : "";
  journeyEmpty.hidden = true;
  journeySummary.hidden = false;
};

const renderCheckinQuestion = () => {
  const item = checkinQuestions[currentCheckinStep];
  if (!item) return;

  checkinCount.textContent = `CONVERSA INICIAL · ${currentCheckinStep + 1} DE ${checkinQuestions.length}`;
  checkinProgress.style.width = `${((currentCheckinStep + 1) / checkinQuestions.length) * 100}%`;
  checkinQuestion.textContent = item.question;
  checkinOptions.replaceChildren();

  item.options.forEach((option) => {
    const button = document.createElement("button");
    button.className = "checkin-option";
    button.type = "button";
    button.textContent = option;
    button.addEventListener("click", () => saveCheckinAnswer(option));
    checkinOptions.appendChild(button);
  });
};

const finishCheckin = () => {
  const completeCheckin = {
    answers: checkinAnswers,
    updatedAt: new Date().toISOString(),
  };
  savedCheckin = completeCheckin;

  try {
    localStorage.setItem("ds.lifeCheckin", JSON.stringify(completeCheckin));
  } catch (error) {
    console.error("Não foi possível salvar o check-in neste dispositivo:", error);
    updateAgentStatus("Não consegui salvar neste dispositivo, mas podemos continuar conversando.");
  }

  checkinCard.hidden = true;
  checkinComplete.hidden = false;
  document.querySelector("#checkin-summary").textContent =
    `Vamos começar por ${checkinAnswers[0].toLowerCase()}, respeitando o ritmo que funciona para você.`;
  renderJourney(completeCheckin);
};

function saveCheckinAnswer(answer) {
  checkinAnswers[currentCheckinStep] = answer;
  checkinCustomAnswer.value = "";
  currentCheckinStep += 1;

  if (currentCheckinStep >= checkinQuestions.length) {
    finishCheckin();
    return;
  }

  renderCheckinQuestion();
}

const openCheckin = () => {
  currentCheckinStep = 0;
  checkinAnswers = [];
  checkinComplete.hidden = true;
  checkinCard.hidden = false;
  renderCheckinQuestion();
  checkinCard.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "center",
  });
  checkinQuestion.focus({ preventScroll: true });
};

startCheckinButton?.addEventListener("click", openCheckin);
document.querySelector("#restart-checkin")?.addEventListener("click", openCheckin);
document.querySelector("#profile-edit-checkin")?.addEventListener("click", () => {
  document.querySelector('[data-view="overview"]')?.click();
  openCheckin();
});
document.querySelector("#close-checkin")?.addEventListener("click", () => {
  checkinCard.hidden = true;
  if (savedCheckin) checkinComplete.hidden = false;
});

checkinCustomForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const answer = checkinCustomAnswer.value.trim();
  if (!answer) {
    checkinCustomAnswer.focus();
    return;
  }

  saveCheckinAnswer(answer);
});

const checkinSummary = document.querySelector("#checkin-summary");
if (savedCheckin && checkinComplete && checkinSummary) {
  renderJourney(savedCheckin);
  checkinComplete.hidden = false;
  checkinSummary.textContent =
    `Seu ponto de partida é ${savedCheckin.answers[0].toLowerCase()}. Podemos rever isso sempre que quiser.`;
}

const appViews = document.querySelectorAll("[data-panel]");
if (appViews.length) {
  const viewButtons = document.querySelectorAll("[data-view]");
  const showView = (viewName) => {
    appViews.forEach((view) => {
      view.hidden = view.dataset.panel !== viewName;
    });

    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    viewButtons.forEach((button) => {
      const isActive = button.dataset.view === viewName;
      button.classList.toggle("is-active", isActive);
      if (isActive) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });
  };

  window.dsShowView = showView;

  viewButtons.forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
  });

  document.querySelectorAll("[data-open-view]").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.openView));
  });

}
