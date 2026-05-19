import "./style.css";

const STAGE_WIDTH = 1920;
const STAGE_HEIGHT = 1080;
const MOBILE_MEDIA_QUERY = window.matchMedia("(max-width: 767px)");

function isMobileViewport() {
  return MOBILE_MEDIA_QUERY.matches;
}
const INTRO_MOTION_DURATION_MS = 1200;
const ABOUT_MOTION_DURATION_MS = 1200;
const INTRO_MOTION_EASING = "cubic-bezier(0.16, 1, 0.3, 1)";
const EMERGENCY_CASE_ID = "emergency-redesign";
const SLTP_CASE_ID = "stop-loss-take-profit";
const KELPIE_CASE_ID = "ai-platform-launch";

const aboutPage = document.querySelector("#aboutPage");
const aboutStage = document.querySelector("#aboutStage");
const zoneIntro = document.querySelector("#zoneIntro");
const introIcon = document.querySelector("#introIcon");
const introMeta = document.querySelector("#introMeta");
const introStatement = document.querySelector("#introStatement");
const introPortrait = document.querySelector("#introPortrait");
const introContacts = document.querySelector("#introContacts");
const selectedWorkMotionGroup = document.querySelector("#selectedWorkMotionGroup");
const aboutPanel = document.querySelector("#aboutPanel");
const aboutToggleButton = document.querySelector("#aboutToggleButton");
const aboutLabelClosed = document.querySelector("[data-about-label-closed]");
const aboutLabelOpen = document.querySelector("[data-about-label-open]");
const selectedWorkLabel = document.querySelector("#selectedWorkLabel");
const selectedWorkList = document.querySelector("#selectedWorkList");
const zoneCasePreview = document.querySelector("#zoneCasePreview");
const casePreviewInner = document.querySelector("#casePreviewInner");
const closeCaseButton = document.querySelector("#closeCaseButton");
const imageLightbox = document.querySelector("#imageLightbox");
const imageLightboxImg = document.querySelector("#imageLightboxImg");
const imageLightboxVideo = document.querySelector("#imageLightboxVideo");
const imageLightboxClose = document.querySelector("#imageLightboxClose");

const LIGHTBOX_EXCLUDED_ANCESTOR_IDS = new Set([
  "hoverBgLayer",
  "hoverBgLayerSltp",
  "hoverBgLayerKelpie",
]);

let imageLightboxOpen = false;
let imageLightboxMode = "image";

const CASE_INSET_PX = 46;

const cases = [
  {
    id: "emergency-redesign",
    companyId: "fbs",
    company: "FBS — FinTech / Trading",
    dateRange: "Oct 2024 - Feb 2026",
    title: "Emergency Redesign",
    description: "Led an emergency redesign and architectural restart of the iOS app",
    previewType: "iphone",
    previewAsset: "/assets/cases/emergency-redesign/preview.png",
  },
  {
    id: "stop-loss-take-profit",
    companyId: "fbs",
    company: "FBS — FinTech / Trading",
    dateRange: "Oct 2024 - Feb 2026",
    title: "Stop Loss / Take profit",
    description: "A case study about turning the chart from a passive risk display into a place where risk can be managed.",
    previewType: "iphone",
    previewAsset: "/assets/cases/fbs/iphone-preview.png",
  },
  {
    id: "ai-platform-launch",
    companyId: "kelpie",
    company: "Kelpie AI Platform — AI / SaaS",
    dateRange: "Aug 2025 - Sep 2025",
    title: "AI-Platform Launch",
    description: "Launched an MVP from scratch, shaping product architecture, navigation, and the design system under high uncertainty.",
    previewType: "iphone",
    previewAsset: "/assets/cases/fbs/iphone-preview.png",
  },
];

const groupedCases = Array.from(
  cases.reduce((map, currentCase) => {
    const existingGroup = map.get(currentCase.companyId);

    if (existingGroup) {
      existingGroup.items.push(currentCase);
      return map;
    }

    map.set(currentCase.companyId, {
      companyId: currentCase.companyId,
      company: currentCase.company,
      dateRange: currentCase.dateRange,
      items: [currentCase],
    });

    return map;
  }, new Map()).values(),
);

function getCaseById(caseId) {
  return cases.find((currentCase) => currentCase.id === caseId);
}

function hasActiveCase() {
  return Boolean(activeCaseId);
}

function hasHoveredCase() {
  return Boolean(hoveredCaseId) && !hasActiveCase();
}

function getFocusCaseId() {
  if (viewState === "closing") {
    return null;
  }

  if (isCaseActiveMode() && activeCaseId) {
    return activeCaseId;
  }

  if (hoveredCaseId) {
    return hoveredCaseId;
  }

  return null;
}

function isActiveCase(caseId) {
  return isCaseActiveMode() && activeCaseId === caseId;
}

function isCaseInActiveCompany(caseId) {
  const focusCaseId = getFocusCaseId();

  if (!focusCaseId) {
    return true;
  }

  const focusCase = getCaseById(focusCaseId);
  const currentCase = getCaseById(caseId);

  if (!focusCase || !currentCase) {
    return true;
  }

  return focusCase.companyId === currentCase.companyId;
}

function isAboutOpenMode() {
  return isAboutOpen && !isCaseActiveMode();
}

function getCaseOpacity(caseId) {
  if (isCaseActiveMode()) {
    return caseId === activeCaseId ? 1 : 0.5;
  }

  if (isAboutOpenMode()) {
    const focusCaseId = getFocusCaseId();

    if (!focusCaseId) {
      return 0.3;
    }

    return caseId === focusCaseId ? 1 : 0.3;
  }

  const focusCaseId = getFocusCaseId();

  if (!focusCaseId) {
    return 1;
  }

  return caseId === focusCaseId ? 1 : 0.5;
}

function getCompanyOpacity(companyId) {
  if (isCaseActiveMode()) {
    const focusCase = getCaseById(activeCaseId);

    if (!focusCase) {
      return 1;
    }

    return focusCase.companyId === companyId ? 1 : 0.5;
  }

  if (isAboutOpenMode()) {
    const focusCaseId = getFocusCaseId();

    if (!focusCaseId) {
      return 0.3;
    }

    const focusCase = getCaseById(focusCaseId);

    if (!focusCase) {
      return 0.3;
    }

    return focusCase.companyId === companyId ? 1 : 0.3;
  }

  const focusCaseId = getFocusCaseId();

  if (!focusCaseId) {
    return 1;
  }

  const focusCase = getCaseById(focusCaseId);

  if (!focusCase) {
    return 1;
  }

  return focusCase.companyId === companyId ? 1 : 0.5;
}

function getCaseTranslateX(caseId) {
  if (!isCaseActiveMode()) {
    return 0;
  }

  return caseId === activeCaseId ? 0 : -CASE_INSET_PX;
}

function getCaseOffset(caseId) {
  return getCaseTranslateX(caseId);
}

function isCaseActiveMode() {
  return Boolean(activeCaseId) && viewState !== "closing";
}

function clearPreviewHoverViewState() {
  if (
    viewState === "hover-emergency" ||
    viewState === "hover-sltp" ||
    viewState === "hover-kelpie"
  ) {
    viewState = "overview";
  }
}

function getPreviewMode() {
  if (viewState === "closing") {
    return "overview";
  }

  if (isAboutOpenMode()) {
    return "overview";
  }

  if (
    activeCaseId ||
    viewState.startsWith("opening-") ||
    viewState.startsWith("case-open-")
  ) {
    return "open";
  }

  if (
    viewState === "hover-emergency" ||
    viewState === "hover-sltp" ||
    viewState === "hover-kelpie"
  ) {
    return "hover";
  }

  return "overview";
}

function syncPortfolioAttributes() {
  if (!aboutPage) {
    return;
  }

  aboutPage.dataset.state = viewState;
  aboutPage.dataset.activeCase = activeCaseId ?? "";
  aboutPage.dataset.hoveredCase = hoveredCaseId ?? "";
  aboutPage.dataset.caseActive = isCaseActiveMode() ? "true" : "false";
  aboutPage.dataset.preview = getPreviewMode();
  const showAboutOpenUi = isAboutOpen && !isCaseActiveMode();
  aboutPage.dataset.aboutOpen = showAboutOpenUi ? "true" : "false";
}

let hoveredCaseId = null;
let activeCaseId = null;
let viewState = "overview";
let isAboutOpen = false;
let closeAnimationTimer = null;
let openAnimationTimer = null;
let renderedCaseId = "";

function updateStageScale() {
  if (isMobileViewport() || !aboutPage || !aboutStage) {
    return;
  }

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const scale = Math.min(viewportWidth / STAGE_WIDTH, viewportHeight / STAGE_HEIGHT);
  const frameWidth = STAGE_WIDTH * scale;
  const frameHeight = STAGE_HEIGHT * scale;

  aboutPage.style.width = `${frameWidth}px`;
  aboutPage.style.height = `${frameHeight}px`;
  aboutPage.style.setProperty("--stage-scale", String(scale));
  aboutStage.style.transform = `scale(${scale})`;
}

function renderSelectedWorkList() {
  if (!selectedWorkList) {
    return;
  }

  selectedWorkList.innerHTML = groupedCases
    .map(
      (group) => `
        <section class="flex w-[448px] flex-col gap-[32px]" data-company-id="${group.companyId}">
          <div data-company-heading class="intro-case-motion w-full [font-family:var(--font-intro)]">
            <div class="flex w-full items-start gap-[12px]">
              <p class="m-0 shrink-0 text-[15px] leading-[20px] font-bold italic tracking-[0.15px] text-[#b7bfcf] uppercase">
                ${group.company}
              </p>
              <p class="m-0 shrink-0 text-[15px] leading-[20px] font-normal tracking-[0.15px] text-[rgba(183,191,207,0.6)]">
                ${group.dateRange}
              </p>
            </div>
          </div>
          <div class="flex w-[448px] flex-col gap-[32px]">
            ${group.items
              .map(
                (currentCase) => `
                  <button
                    type="button"
                    data-case-id="${currentCase.id}"
                    aria-label="${currentCase.id === KELPIE_CASE_ID ? "Open AI-Platform Launch case" : currentCase.title}"
                    class="intro-case-motion flex w-[448px] cursor-pointer appearance-none flex-col border-0 bg-transparent p-0 pl-[46px] text-left [font-family:var(--font-intro)]"
                  >
                    <div class="flex w-[402px] flex-col gap-[7px]">
                      <div class="flex w-full items-center gap-[9px]">
                        <span
                          data-case-title
                          class="case-click-cursor min-w-0 flex-1 text-[15px] leading-[20px] font-medium text-[#b7bfcf]"
                        >
                          ${currentCase.title}
                        </span>
                        <span
                          data-case-plus
                          class="flex size-[16px] shrink-0 items-center justify-center text-[16px] leading-[16px] font-normal text-[#b7bfcf]"
                          aria-hidden="true"
                        >
                          +
                        </span>
                      </div>
                      <p
                        data-case-description
                        class="case-click-cursor m-0 w-full text-[15px] leading-[20px] font-normal text-[rgba(183,191,207,0.6)]"
                      >
                        ${currentCase.description}
                      </p>
                    </div>
                  </button>
                `,
              )
              .join("")}
          </div>
        </section>
      `,
    )
    .join("");
}

function initializeAnimatedElements() {
  // Motion is driven by CSS (.intro-motion / .intro-case-motion + data-* on #aboutPage).
}

function isZoomableImage(img) {
  if (!(img instanceof HTMLImageElement) || !img.src) {
    return false;
  }

  const src = img.currentSrc || img.src;
  if (/\.svg(\?|#|$)/i.test(src)) {
    return false;
  }

  if (img.id === "introIcon" || img.id === "imageLightboxImg") {
    return false;
  }

  if (img.closest("[data-no-image-lightbox]") || img.hasAttribute("data-no-image-lightbox")) {
    return false;
  }

  if (getComputedStyle(img).pointerEvents === "none") {
    return false;
  }

  let node = img.parentElement;
  while (node) {
    if (node.id && LIGHTBOX_EXCLUDED_ANCESTOR_IDS.has(node.id)) {
      return false;
    }

    if (node === imageLightbox) {
      return false;
    }

    node = node.parentElement;
  }

  return true;
}

function showImageLightboxMedia() {
  if (!imageLightbox || !imageLightboxImg || !imageLightboxVideo) {
    return;
  }

  const isVideo = imageLightboxMode === "video";
  imageLightboxImg.classList.toggle("hidden", isVideo);
  imageLightboxVideo.classList.toggle("hidden", !isVideo);
  imageLightbox.setAttribute(
    "aria-label",
    isVideo ? "Video preview" : "Image preview",
  );
}

function openImageLightbox(img) {
  if (!imageLightbox || !imageLightboxImg) {
    return;
  }

  imageLightboxMode = "image";
  imageLightboxImg.src = img.currentSrc || img.src;
  imageLightboxImg.alt = img.alt || "";
  showImageLightboxMedia();
  imageLightbox.classList.remove("opacity-0", "pointer-events-none");
  imageLightbox.classList.add("opacity-100", "pointer-events-auto");
  imageLightbox.setAttribute("aria-hidden", "false");
  imageLightboxOpen = true;
}

function openVideoLightbox(src) {
  if (!imageLightbox || !imageLightboxVideo || !src) {
    return;
  }

  imageLightboxMode = "video";
  imageLightboxVideo.src = src;
  showImageLightboxMedia();
  imageLightbox.classList.remove("opacity-0", "pointer-events-none");
  imageLightbox.classList.add("opacity-100", "pointer-events-auto");
  imageLightbox.setAttribute("aria-hidden", "false");
  imageLightboxOpen = true;
  imageLightboxVideo.play().catch(() => {});
}

function closeImageLightbox() {
  if (!imageLightboxOpen || !imageLightbox || !imageLightboxImg) {
    return;
  }

  imageLightbox.classList.add("opacity-0", "pointer-events-none");
  imageLightbox.classList.remove("opacity-100", "pointer-events-auto");
  imageLightbox.setAttribute("aria-hidden", "true");
  imageLightboxImg.removeAttribute("src");
  imageLightboxImg.alt = "";

  if (imageLightboxVideo) {
    imageLightboxVideo.pause();
    imageLightboxVideo.removeAttribute("src");
  }

  imageLightboxMode = "image";
  showImageLightboxMedia();
  imageLightboxOpen = false;
}

function handleImageLightboxClick(event) {
  const videoTrigger = event.target.closest("[data-video-lightbox]");

  if (videoTrigger) {
    const src =
      videoTrigger.dataset.videoLightbox ||
      videoTrigger.querySelector("video")?.currentSrc ||
      videoTrigger.querySelector("video")?.src;

    if (src) {
      event.preventDefault();
      event.stopPropagation();
      openVideoLightbox(src);
    }

    return;
  }

  const img = event.target.closest("img");

  if (!img || !isZoomableImage(img)) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  openImageLightbox(img);
}

function initImageLightbox() {
  if (!imageLightbox || !imageLightboxImg || !imageLightboxVideo) {
    return;
  }

  document.addEventListener("click", handleImageLightboxClick, true);

  document.addEventListener(
    "mouseover",
    (event) => {
      const videoTrigger = event.target.closest("[data-video-lightbox]");
      if (videoTrigger) {
        videoTrigger.style.cursor = "zoom-in";
        return;
      }

      const img = event.target.closest("img");
      if (img && isZoomableImage(img)) {
        img.style.cursor = "zoom-in";
      }
    },
    true,
  );

  imageLightbox.addEventListener("click", (event) => {
    if (event.target === imageLightbox || event.target === imageLightboxClose) {
      closeImageLightbox();
    }
  });

  imageLightboxClose?.addEventListener("click", (event) => {
    event.stopPropagation();
    closeImageLightbox();
  });
}

function generateEmergencyLongread() {
  const LABEL = "shrink-0 w-[150px] text-[16px] leading-[20px] font-bold italic tracking-[0.48px] uppercase text-[#8d97ab] [font-family:var(--font-case)]";
  const BODY = "shrink-0 w-[600px] flex flex-col";
  const ROW = "flex items-start gap-[120px] pl-[56px] pr-[154px] box-border w-full";
  const BODY_INSET = "flex pl-[326px] pr-[154px] box-border w-full";
  const HEADLINE = "text-[24px] leading-[28px] font-bold italic tracking-[0.24px] text-[#b3bdd2] [font-family:var(--font-case)]";
  const TEXT = "text-[18px] leading-[22px] font-normal tracking-[0px] text-[rgba(141,151,171,0.8)] [font-family:var(--font-case)]";
  const EMPH = "font-bold italic text-[#b3bdd2] [font-family:var(--font-case)]";
  const DETAIL_LABEL = "text-[16px] leading-[20px] tracking-[0.16px] font-bold text-[#8d97ab] [font-family:var(--font-case)]";
  const DETAIL_VALUE = "text-[16px] leading-[20px] tracking-[0.16px] italic text-[#8d97ab] [font-family:var(--font-case)]";
  const SMALL_LABEL = "text-[15px] leading-[20px] tracking-[0.15px] font-bold capitalize text-[#8d97ab] [font-family:var(--font-case)]";
  const QUOTE = "font-bold italic text-[18px] leading-[22px] tracking-[0px] text-[#b3bdd2] [font-family:var(--font-case)]";
  const CAPTION = "font-normal italic text-[14px] leading-[15px] tracking-[0.14px] text-[#8d97ab] [font-family:var(--font-case)]";
  const BET_TITLE = "text-[18px] leading-[21px] font-bold italic tracking-[0.18px] text-[#8d97ab] [font-family:var(--font-case)]";
  const TEXT_MUTED = "text-[16px] leading-[20px] font-bold tracking-[0.16px] text-[rgba(141,151,171,0.6)] text-center capitalize [font-family:var(--font-case)]";
  const OPTION_INTRO = "text-[18px] leading-[21px] font-medium tracking-[0px] text-[#8d97ab] text-center [font-family:var(--font-case)]";
  const LABEL_TIGHT = LABEL;
  const LABEL_WIDE = LABEL;
  const TEXT_FULL = "text-[18px] leading-[22px] font-normal tracking-[0px] text-[#b3bdd2] [font-family:var(--font-case)]";

  return `
    <div class="emergencyRedesignLongread flex flex-col gap-[24px] w-[1172px] overflow-hidden">

      <!-- A. Hero -->
      <div id="longreadHero" class="relative w-[1172px] h-[700px] shrink-0 overflow-hidden">
        <div class="absolute left-[248px] top-[16px] h-[684px] w-[501px]">
          <img
            src="/assets/cases/emergency-redesign/future_img.png"
            alt="Emergency Redesign Future concept"
            class="block h-full w-full object-cover"
          />
        </div>
        <div class="absolute left-[744px] top-[495px] w-[279px] flex flex-col items-start">
          <p class="text-[14px] leading-[18px] font-medium tracking-[0.14px] text-[rgba(179,189,210,0.5)] [font-family:var(--font-case)]">
            <span>* </span><span class="font-bold italic">Future concept</span><span> for the trading scenario: a prototype of a deeper product rebuild that did not make it into release, but became a reference point for part of the architectural decisions.</span>
          </p>
        </div>
        <a
          href="https://www.figma.com/proto/sd1M2O8MsgRhs90rvup2qr/FUTURE?node-id=40000024-12422&viewport=-4866%2C-179%2C0.45&t=qqtQZVUOBUav2Vya-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=40000024%3A12422&page-id=0%3A1"
          target="_blank"
          rel="noopener noreferrer"
          class="emergencyPrototypeOpenBtn absolute left-[744px] top-[618px] flex items-center justify-center bg-[rgba(179,189,210,0.1)] px-[12px] py-[6px] text-[16px] leading-[20px] font-normal italic tracking-[-0.16px] text-[#b3bdd2] no-underline [font-family:var(--font-case)]"
        >Open prototype</a>
      </div>

      <!-- Longread body -->
      <div id="longreadSections" class="flex flex-col gap-[120px] items-center w-[1172px]">

        <!-- B. Context -->
        <div class="${ROW}">
          <span class="${LABEL}">Context</span>
          <div class="${BODY} gap-[28px]">
            <p class="${HEADLINE}">
              An emergency restart of an iOS trading app under a store block, a short deadline, and uncertain review rules.
            </p>
            <div class="flex flex-col gap-[16px]">
              <div class="flex items-center gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold">Role</span>
                <span class="${DETAIL_VALUE}">Product Designer</span>
              </div>
              <div class="flex items-center gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold capitalize">Timeline</span>
                <span class="${DETAIL_VALUE}">~1.5 months</span>
              </div>
              <div class="flex items-center gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold capitalize">Team</span>
                <span class="${DETAIL_VALUE}">5 developers; later, a second designer joined for the registration flow</span>
              </div>
            </div>
            <p class="${TEXT}">
              <span class="${EMPH}">I used the forced restart as an opportunity not only to refresh the interface, but also to improve the product structure:</span>
              to preserve the core trading scenarios and lay the groundwork for further development.
            </p>
          </div>
        </div>

        <!-- C. Risk -->
        <div class="flex flex-col items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL}">Risk</span>
            <div class="${BODY}">
              <p class="${TEXT}">
                <span>The old </span><span class="${EMPH}">iOS app had already been blocked in the store </span><span>(the App Store regulation requirements had simply been missed). </span>
                <span class="${EMPH}">With the release of the new iOS 26, the company risked losing its entire current iOS audience</span><span> — smaller than Android, but meaningful in revenue.</span>
              </p>
            </div>
          </div>
          <div class="flex flex-col gap-[12px] items-center justify-center py-[32px] w-full">
            <div class="h-[464px] w-[752px] overflow-hidden">
              <img src="/assets/cases/emergency-redesign/Risk_img.png" alt="Old interface" class="w-full h-full object-contain block" />
            </div>
            <span class="${CAPTION}">Old interface</span>
          </div>
          <div class="${BODY_INSET}">
            <p class="${QUOTE}">
              <span>The new app had to be different enough, </span><span>while still not breaking the core trading scenarios.</span>
            </p>
          </div>
        </div>

        <!-- D. From masking to rebuilding -->
        <div class="flex flex-col items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL_WIDE}">From masking to rebuilding</span>
            <div class="${BODY} gap-[32px]">
              <div class="flex flex-col gap-[8px]">
                <span class="${SMALL_LABEL}">Initial ask:</span>
                <p class="${TEXT}">Slightly change the product entry, onboarding, and first screens, while temporarily hiding the trading logic behind a feature toggle. -> Among other things, the company lawyers did not approve this solution because of the risk of recognition and another block.</p>
              </div>
              <div class="w-[41px] h-[48px]">
                <img src="/assets/cases/emergency-redesign/arrow.svg" alt="" class="block w-full h-full" />
              </div>
              <div class="flex flex-col gap-[8px]">
                <span class="${SMALL_LABEL}">Reframing:</span>
                <p class="${TEXT}">At this stage, I insisted that if the product had to be rebuilt anyway, we should not treat it as a temporary workaround and pile up hacks, but use the moment to strengthen the system and approach it as thoroughly as time allowed.</p>
              </div>
              <div class="w-[339px] h-[64px] rounded-[16px] overflow-hidden">
                <img src="/assets/cases/emergency-redesign/Gays_img.png" alt="" class="block w-full h-full object-cover" />
              </div>
              <div class="flex flex-col gap-[8px]">
                <span class="${SMALL_LABEL}">Real problem:</span>
                <p class="${TEXT}">The product had <span class="${EMPH}">accumulated UX debt</span> and architecturally <span class="${EMPH}">could not scale</span>: overloaded navigation, fragmented entities, hidden actions, and errors in the trading scenario.</p>
              </div>
            </div>
          </div>
          <div class="flex flex-col gap-[12px] items-start py-[32px] w-full">
            <div class="flex items-center justify-center px-[24px] h-[496px] w-full overflow-hidden">
              <img src="/assets/cases/emergency-redesign/FromMaskingToRebuilding_img.png" alt="" class="w-full h-full object-contain block" />
            </div>
            <div class="flex items-center justify-center px-[24px] w-full">
              <span class="${CAPTION}">Old interface</span>
            </div>
          </div>
        </div>

        <!-- E. Decision space -->
        <div class="flex flex-col gap-[64px] items-start w-full">
          <div class="flex flex-col items-start w-full">
            <div class="${ROW}">
              <span class="${LABEL}">Decision space</span>
              <div class="${BODY}">
                <p class="${TEXT}"><span>I had </span><span class="${EMPH}">three days to build a range of solutions</span><span> that could be defended and realistically built under these conditions.</span></p>
              </div>
            </div>
            <div class="flex w-full items-center justify-center px-[192px] py-[32px]">
              <div class="relative h-[780px] w-[1351px] shrink-0">
                <img src="/assets/cases/emergency-redesign/processf_img.png" alt="Decision space" class="block size-full object-contain" />
              </div>
            </div>
          </div>
          <div class="flex flex-col gap-[64px] items-start w-full">
            <div class="flex items-center justify-center w-full">
              <p class="${OPTION_INTRO} w-[411px]">In the end, three options were brought forward for defense and discussion:</p>
            </div>
            <div class="flex flex-col gap-[32px] items-start w-full">
              <div class="flex gap-[33px] items-start px-[32px] w-full">
                <div class="flex-1 min-w-0 flex flex-col gap-[24px] items-center">
                  <div class="flex flex-col gap-[12px] items-center h-[115px] text-center w-full">
                    <span class="${TEXT_MUTED} w-full">1/ Minimal Masking</span>
                    <div class="flex flex-col h-[90px] w-full text-center">
                      <p class="mb-0 ${OPTION_INTRO}">Cosmetic redesign + a couple of UX fixes:</p>
                      <p class="mb-0 ${TEXT}">but the old architecture meant a higher risk of being blocked again</p>
                    </div>
                  </div>
                  <div class="w-[312px] h-[675px] shrink-0 overflow-hidden rounded-[24px]">
                    <video src="/assets/cases/emergency-redesign/Minimal-Masking.mov" autoplay loop muted playsinline class="size-full object-cover block"></video>
                  </div>
                  <p class="${TEXT_MUTED}">Fastest / lowest value</p>
                </div>
                <div class="flex-1 min-w-0 flex flex-col gap-[24px] items-center">
                  <div class="flex flex-col gap-[12px] items-center h-[115px] text-center w-full">
                    <span class="${TEXT_MUTED} w-full">2/ Full Trade-First Redesign</span>
                    <div class="flex flex-col h-[90px] w-full text-center">
                      <p class="mb-0 ${OPTION_INTRO}">A full rebuild of the trading scenario:</p>
                      <p class="mb-0 ${TEXT}">bringing trading to the first level and laying the future foundation</p>
                    </div>
                  </div>
                  <div class="w-[312px] h-[675px] shrink-0 overflow-hidden rounded-[24px]">
                    <video src="/assets/cases/emergency-redesign/Full-redesign.mov" autoplay loop muted playsinline class="size-full object-cover block"></video>
                  </div>
                  <p class="${TEXT_MUTED}">Highest value / too risky now</p>
                </div>
                <div class="flex-1 min-w-0 flex flex-col gap-[24px] items-center">
                  <div class="flex flex-col gap-[12px] items-center h-[115px] text-center w-full">
                    <span class="${TEXT_MUTED} w-full">3/ Structural Adjustment</span>
                    <div class="flex flex-col h-[90px] w-full text-center">
                      <p class="mb-0 ${OPTION_INTRO}">Merging Accounts and Positions + closing part of the UX debt.</p>
                      <p class="mb-0 ${TEXT}">A noticeable departure from the old structure, but still shippable on time</p>
                    </div>
                  </div>
                  <div class="w-[312px] h-[675px] shrink-0 overflow-hidden rounded-[24px]">
                    <video src="/assets/cases/emergency-redesign/Structural-adjustment.mov" autoplay loop muted playsinline class="size-full object-cover block"></video>
                  </div>
                  <p class="${TEXT_MUTED}">Balanced value / shippable</p>
                </div>
              </div>
              <div class="flex items-center justify-center px-[24px] w-full">
                <span class="${CAPTION}">Early prototypes used to defend each direction</span>
              </div>
            </div>
          </div>
        </div>

        <!-- E2. Trade-off & Decision -->
        <div class="flex flex-col gap-[32px] items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL}">Trade-off &amp; Decision</span>
            <div class="${BODY} gap-[32px]">
              <p class="${TEXT}">I presented the redesign directions to team leads and the board of managers — around 50 people.</p>
              <div class="flex flex-col gap-[8px]">
                <span class="${SMALL_LABEL}">Meeting goal:</span>
                <p class="${TEXT}">Align on the direction so we could move into implementation faster.</p>
              </div>
            </div>
          </div>
          <div class="flex flex-col gap-[20px] items-center w-full">
            <div class="relative h-[450px] w-[786px] shrink-0 overflow-hidden">
              <img src="/assets/cases/emergency-redesign/presentation_img.png" alt="" class="block size-full object-contain" />
            </div>
            <span class="${CAPTION}">Slides from the team presentation</span>
          </div>
          <div class="${BODY_INSET}">
            <div class="${BODY} gap-[8px]">
              <span class="${SMALL_LABEL}">Final decision:</span>
              <div class="${TEXT}">
                <p class="mb-0">Merge Accounts + Positions into a single section</p>
                <p class="mb-0">Plus targeted closure of UX debt.</p>
                <ol class="pl-[27px] list-decimal mt-[8px]">
                  <li>Made the product noticeably different,</li>
                  <li>Was feasible within the deadline</li>
                  <li>Did not break it completely,</li>
                  <li>And created real product value.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        <!-- F. Key decision -->
        <div class="${ROW}">
          <span class="${LABEL}">Key decision</span>
          <div class="${BODY} gap-[56px]">

            <!-- Bet 1 -->
            <div class="flex flex-col gap-[32px]">
              <div class="flex flex-col gap-[32px]">
                <div class="flex flex-col gap-[8px]">
                  <p class="${BET_TITLE}">1/ Capital as a unified system</p>
                  <p class="${TEXT}"><span class="${EMPH}">Funds</span> and <span class="${EMPH}">Positions</span> were split apart, although users think of them as one contour: "where my money is and what is happening to it."</p>
                </div>
                <div class="flex flex-col gap-[8px]">
                  <span class="${SMALL_LABEL}">Decision:</span>
                  <p class="${TEXT}">Merge <span class="${EMPH}">Funds + Positions</span> into a single section</p>
                </div>
                <div class="flex flex-col gap-[8px]">
                  <span class="${SMALL_LABEL}">Impact:</span>
                  <p class="${TEXT}">Fewer breaks in the capital model + room for future architecture.</p>
                </div>
                <p class="${EMPH}">The solution gained extra weight because this logic had already been implemented by one of the market leaders.</p>
              </div>
              <div class="w-full overflow-hidden">
                <img src="/assets/cases/emergency-redesign/FundsPosition_img.png" alt="Capital system" class="block w-full h-auto object-contain" />
              </div>
            </div>

            <!-- Bet 2 -->
            <div class="flex flex-col gap-[32px] pb-[32px]">
              <div class="flex flex-col gap-[32px]">
                <div class="flex flex-col gap-[8px]">
                  <p class="${BET_TITLE}">2/ Simplifying interaction with trading</p>
                  <p class="${TEXT}">The trade flow suffered from conflicting tap zones, hidden categories, and weak hierarchy.</p>
                </div>
                <div class="flex flex-col gap-[8px]">
                  <span class="${SMALL_LABEL}">Decision:</span>
                  <ul class="pl-[27px] ${TEXT} list-disc">
                    <li>Reworked instrument cards</li>
                    <li>Removed conflicting tap zones</li>
                    <li>Moved categories into an explicit pattern (chips / tabs)</li>
                    <li>Reworked the Money Widget</li>
                    <li>Adjusted interaction with the mini chart</li>
                  </ul>
                </div>
                <div class="flex flex-col gap-[8px]">
                  <span class="${SMALL_LABEL}">Impact:</span>
                  <p class="${TEXT}">I did not reinvent trading; I removed the points of confusion</p>
                </div>
              </div>
              <div class="w-full aspect-[1710/1092] overflow-hidden">
                <img src="/assets/cases/emergency-redesign/SimpleTrade_img.png" alt="Simple trade" class="w-full h-full object-cover block" />
              </div>
            </div>

            <!-- Bet 3 -->
            <div class="flex flex-col gap-[56px] pb-[32px]">
              <div class="flex flex-col gap-[32px]">
                <div class="flex flex-col gap-[8px]">
                  <p class="${BET_TITLE}">3/ Visual refresh</p>
                  <p class="${TEXT}">The UI had to quickly create the feeling of a new product, but could not become the main focus.</p>
                </div>
                <div class="flex flex-col gap-[8px]">
                  <span class="${SMALL_LABEL}">Decision:</span>
                  <p class="${TEXT}">A minimally sufficient visual system supporting the new structure.</p>
                </div>
                <div class="flex flex-col gap-[8px]">
                  <span class="${SMALL_LABEL}">Impact:</span>
                  <p class="${TEXT}">System first, polish second.</p>
                </div>
              </div>
              <div class="w-full overflow-hidden">
                <img src="/assets/cases/emergency-redesign/visual_img.png" alt="" class="block w-full h-auto object-contain" />
              </div>
            </div>

          </div>
        </div>

        <!-- G. Execution node -->
        <div class="flex flex-col gap-[32px] items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL}">Execution node</span>
            <div class="${BODY} gap-[32px]">
              <p class="${TEXT}"><span class="${EMPH}">Design and development moved in parallel:</span> decisions went into development in parts, the architecture was refined along the way, and before release we quickly checked and corrected the key patterns.</p>
              <p class="${TEXT}">My job was not just to come up with a direction, but to keep the product whole while it was being assembled in pieces.</p>
            </div>
          </div>
          <div class="w-[1172px] h-[387px] overflow-hidden">
            <img src="/assets/cases/emergency-redesign/ExecutionNote_img.png" alt="Execution" class="w-[1172px] h-[387px] object-contain block" />
          </div>
        </div>

        <!-- H. Outcome -->
        <div class="flex flex-col gap-[32px] items-center w-full">
          <div class="${ROW}">
            <span class="${LABEL}">Outcome</span>
            <div class="${BODY} gap-[32px]">
              <div class="flex flex-col gap-[8px]">
                <span class="${SMALL_LABEL}">Business</span>
                <p class="${TEXT}"><span class="${EMPH}">The iOS channel was preserved</span>, the app was released on time, and users did not lose access to the product.</p>
              </div>
              <div class="w-full aspect-[425/97] overflow-hidden">
                <img src="/assets/cases/emergency-redesign/business_img.png" alt="" class="block size-full object-cover object-left" />
              </div>
              <div class="flex flex-col gap-[8px]">
                <span class="${SMALL_LABEL}">Product</span>
                <p class="${TEXT}"><span class="${EMPH}">The architecture became more manageable:</span> navigation, capital visibility, and trading interactions got a clearer model.</p>
              </div>
              <div class="flex flex-col gap-[8px]">
                <span class="${SMALL_LABEL}">System</span>
                <p class="${TEXT}">A <span class="${EMPH}">base for the future concept</span> and further product development appeared.</p>
              </div>
              <div class="h-[97px] w-[588px] max-w-full overflow-hidden">
                <img src="/assets/cases/emergency-redesign/system_img.png" alt="" class="block size-full object-cover object-left" />
              </div>
            </div>
          </div>
          <div class="flex w-full pl-[322px] pr-[154px] box-border">
            <div class="flex flex-col gap-[8px] w-full max-w-[600px]">
              <span class="${SMALL_LABEL}">P.S.</span>
              <div class="${TEXT}">
                <p class="mb-0">Of course, the story did not end there.</p>
                <p class="mb-0">I celebrated for a moment, and then there was more work ahead:</p>
                <p class="mb-0">&nbsp;</p>
                <ul class="pl-[27px] list-disc">
                  <li class="mb-0"><span class="${EMPH}">Fast refinements</span> before the user launch based on hallway tests and team feedback</li>
                  <li class="mb-0"><span class="${EMPH}">Handing over the concept and rules</span> of the new interface <span class="${EMPH}">to other designers;</span></li>
                  <li class="mb-0">In between, praying that we would not be detected and blocked after all</li>
                  <li class="mb-0">Fixing the mistakes that, of course, slipped in during the rush</li>
                  <li class="mb-0"><span class="${EMPH}">Refining the future concept and preparing for proper UX research</span></li>
                  <li>Bringing the old Android version up to the new iOS level</li>
                </ul>
              </div>
            </div>
          </div>
          <div class="h-[607px] w-[1068px] max-w-full shrink-0 overflow-hidden rounded-[24px]">
            <img src="/assets/cases/emergency-redesign/outcome_img.png" alt="Slack review and Figma workspace" class="block size-full object-cover rounded-[24px]" />
          </div>
        </div>

      </div><!-- end #longreadSections -->
    </div>
  `;
}

function generateSLTPLongread() {
  const LABEL = "shrink-0 w-[150px] text-[16px] leading-[20px] font-bold italic tracking-[0.48px] uppercase text-[#8d97ab] [font-family:var(--font-case)]";
  const BODY = "shrink-0 w-[600px] flex flex-col";
  const ROW = "flex items-start gap-[120px] pl-[56px] pr-[154px] box-border w-full";
  const HEADLINE = "text-[24px] leading-[28px] font-bold italic tracking-[0.24px] text-[rgba(179,189,210,0.8)] [font-family:var(--font-case)]";
  const TEXT = "text-[18px] leading-[22px] font-normal tracking-[0px] text-[rgba(141,151,171,0.8)] [font-family:var(--font-case)]";
  const EMPH = "font-bold italic text-[#b3bdd2] [font-family:var(--font-case)]";
  const DETAIL_LABEL = "text-[16px] leading-[20px] tracking-[0.16px] font-bold text-[#8d97ab] [font-family:var(--font-case)]";
  const DETAIL_VALUE = "text-[16px] leading-[20px] tracking-[0.16px] italic text-[#8d97ab] [font-family:var(--font-case)]";
  const SMALL_LABEL = "text-[15px] leading-[20px] tracking-[0.15px] font-bold text-[#8d97ab] [font-family:var(--font-case)]";
  const SMALL_NOTE = "text-[18px] leading-[22px] font-normal tracking-[0px] text-[rgba(141,151,171,0.6)] [font-family:var(--font-case)]";
  const NOTE_MUTED = "text-[18px] leading-[22px] font-normal tracking-[0px] text-[rgba(141,151,171,0.6)] [font-family:var(--font-case)]";
  const CAPTION = "font-normal italic text-[14px] leading-[15px] tracking-[0.14px] text-[#8d97ab] [font-family:var(--font-case)]";
  const BET_TITLE = "text-[18px] leading-[21px] font-bold italic tracking-[0px] text-[#8d97ab] [font-family:var(--font-case)]";
  const LIST_MUTED = "text-[18px] leading-[22px] font-normal tracking-[0px] text-[rgba(141,151,171,0.6)] [font-family:var(--font-case)]";
  const CARD_TITLE = "text-[18px] leading-[22px] font-medium tracking-[0px] text-[rgba(179,189,210,0.8)] text-center [font-family:var(--font-case)]";
  const CARD_DESC = "text-[14px] leading-[18px] font-medium tracking-[0px] text-[rgba(179,189,210,0.6)] text-center [font-family:var(--font-case)]";
  const CARD_FOOTER = "text-[14px] leading-[18px] font-medium tracking-[0px] text-[rgba(179,189,210,0.6)] text-center [font-family:var(--font-case)]";
  const GRID_TITLE = "text-[18px] leading-[21px] font-bold italic tracking-[0px] text-[#b3bdd2] [font-family:var(--font-case)]";
  const LINK = "font-bold italic text-[18px] leading-[22px] tracking-[0px] text-[#b3bdd2] underline [font-family:var(--font-case)]";

  return `
    <div class="sltpLongread flex flex-col gap-[24px] w-[1172px] overflow-hidden">

      <!-- Hero -->
      <div class="relative w-[1172px] h-[700px] shrink-0 overflow-hidden">
        <div class="absolute left-[calc(50%-127.5px)] top-[42px] h-[604px] w-[601px] -translate-x-1/2">
          <img src="/assets/cases/sltp/preview-sltp.png" alt="SLTP Preview" class="block h-full w-[81.66%] object-cover" />
        </div>
        <div class="absolute left-[639px] top-[553px] w-[291px] flex flex-col items-start">
          <p class="text-[14px] leading-[22px] font-medium tracking-[0.14px] text-[rgba(179,189,210,0.5)] [font-family:var(--font-case)]">* SL/TP is a mechanism for automatically closing a position:<br/>Stop Loss limits losses,<br/>Take Profit locks in profit.</p>
        </div>
      </div>

      <!-- Longread body -->
      <div class="flex flex-col gap-[120px] items-center w-[1172px] pb-[120px]">

        <!-- Context -->
        <div class="${ROW}">
          <span class="${LABEL}">Context</span>
          <div class="${BODY} gap-[28px]">
            <p class="${HEADLINE}">How to turn the chart from a passive display into a tool for managing a position and risk</p>
            <div class="flex flex-col gap-[16px]">
              <div class="flex items-center gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold">Role</span>
                <span class="${DETAIL_VALUE}">Product Designer</span>
              </div>
              <div class="flex items-center gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold capitalize">Figma</span>
                <a href="https://www.figma.com/design/gzd7rk7vdzarXyDEUDzVGf/SL_TP?node-id=233-70776" target="_blank" rel="noopener noreferrer" class="${DETAIL_VALUE} underline">open Figma</a>
              </div>
              <div class="flex items-center gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold capitalize">Process</span>
                <span class="${DETAIL_VALUE}">Research → interaction model → behavior system</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Problem -->
        <div class="${ROW}">
          <span class="${LABEL}">Problem</span>
          <div class="${BODY} gap-[32px]">
            <div class="${SMALL_NOTE}">
              <p class="mb-0">* SL/TP is a mechanism for automatically closing a position:</p>
              <p class="mb-0">Stop Loss limits losses,</p>
              <p>Take Profit locks in profit.</p>
            </div>
            <div class="${TEXT}">
              <p class="mb-0"><span>In our app, SL/TP </span><span class="${EMPH}">was configured outside the chart</span><span>, so the user:</span></p>
              <ul class="pl-[27px] list-disc mt-[8px]">
                <li><span class="${EMPH}">did not see the level</span> at the moment of action,</li>
                <li><span class="${EMPH}">managed risk through a broken flow</span>,</li>
                <li><span class="${EMPH}">lost speed and control</span> in active trading.</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- There was no best practice -->
        <div class="flex flex-col items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL}">There was no best practice</span>
            <div class="${BODY} gap-[32px]">
              <div class="${TEXT}">
                <p class="mb-0">I went to research competitors, study the feature, and understand its potential.</p>
                <a href="https://www.figma.com/design/gzd7rk7vdzarXyDEUDzVGf/SL_TP?node-id=40000053-132980" target="_blank" rel="noopener noreferrer" class="underline">Figma with research</a>
              </div>
              <div class="h-[28px] w-[23px]">
                <img src="/assets/cases/emergency-redesign/arrow.svg" alt="" class="block h-full w-full" />
              </div>
              <div class="flex flex-col gap-[16px]">
                <p class="${EMPH}">The task was to understand</p>
                <ul class="pl-[27px] list-disc ${LIST_MUTED}">
                  <li>what this mechanic is</li>
                  <li><span class="${EMPH}">how SL/TP works</span> across competitors, <span class="${EMPH}">which patterns actually improve the experience</span>,</li>
                  <li><span class="${EMPH}">where the current feature</span> in the product was already<span class="${EMPH}"> weak</span>,</li>
                  <li><span class="${EMPH}">what extensions</span> this mechanic can have.</li>
                  <li><span class="${EMPH}">manually tested competitor scenarios</span> to evaluate not only the patterns, but also <span class="${EMPH}">understand the feel: speed, precision, error risk, and behavior with multiple levels</span>.</li>
                </ul>
              </div>
            </div>
          </div>
          <div class="flex flex-col gap-[12px] items-start py-[32px] w-full">
            <div class="flex items-center justify-center w-full h-[424px] overflow-hidden">
              <img src="/assets/cases/sltp/risk-img.png" alt="Research" class="w-[939px] h-[424px] object-cover rounded-[24px] shadow-[0px_4px_121.5px_0px_rgba(0,0,0,0.25)] block" />
            </div>
            <div class="flex items-center justify-center px-[24px] w-full">
              <span class="${CAPTION}">Research fragments</span>
            </div>
          </div>

          <!-- After research -->
          <div class="${ROW}">
            <span class="${LABEL}">After research</span>
            <div class="${BODY} gap-[16px]">
              <p class="${EMPH}">The key complexity was designing the interaction logic</p>
              <ul class="pl-[27px] list-disc ${LIST_MUTED}">
                <li>speed vs control</li>
                <li>what happens directly on the chart</li>
                <li>whether additional control points are needed</li>
                <li>how to avoid accidental changes without losing interaction speed</li>
                <li>which actions should be instant, and which should require confirmation</li>
                <li>and so on</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- 4 interaction models -->
        <div class="flex flex-col gap-[32px] items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL}">4 interaction models.</span>
            <div class="${BODY}">
              <p class="${TEXT}">No existing pattern solved the task completely, so I continued by assembling my own interaction models, combining the strengths of different approaches.</p>
            </div>
          </div>
          <div class="flex flex-col gap-[32px] items-center justify-center px-[32px] w-full">
            <div class="flex gap-[8px] items-start w-full">
              <div class="sltp-card flex-1 min-w-0 flex flex-col gap-[16px] h-[740px] items-center justify-center bg-[#121212] rounded-[24px]">
                <div class="flex flex-col gap-[8px] h-[85px] items-center text-center px-[16px] w-full">
                  <p class="${CARD_TITLE} w-full">Inline-only</p>
                  <p class="${CARD_DESC} w-full">Controls directly<br/>on the SL/TP tags.</p>
                </div>
                <div class="h-[549px] w-[253px]">
                  <img src="/assets/cases/sltp/inline-only-img.png" alt="Inline-only" class="w-full h-full object-contain block" />
                </div>
                <p class="${CARD_FOOTER} h-[55px] w-[228px]">+ fast<br/>- overloads the chart</p>
              </div>
              <div class="sltp-card flex-1 min-w-0 flex flex-col gap-[16px] h-[740px] items-center justify-center bg-[#121212] rounded-[24px]">
                <div class="flex flex-col gap-[8px] h-[85px] items-center text-center px-[16px] w-full">
                  <p class="${CARD_TITLE} w-full">Panel-only</p>
                  <p class="${CARD_DESC} w-full">All tools in the control panel, separate from the chart.</p>
                </div>
                <div class="h-[549px] w-[253px]">
                  <img src="/assets/cases/sltp/panel-only-img.png" alt="Panel-only" class="w-full h-full object-contain block" />
                </div>
                <p class="${CARD_FOOTER} h-[55px] w-[228px]">+ clean<br/>- action is detached from the level</p>
              </div>
              <div class="sltp-card flex-1 min-w-0 flex flex-col gap-[16px] h-[740px] items-center justify-center bg-[#121212] rounded-[24px]">
                <div class="flex flex-col gap-[8px] h-[85px] items-center text-center px-[16px] w-full">
                  <p class="${CARD_TITLE} w-full">Hybrid</p>
                  <p class="${CARD_DESC} w-full">Actions in the panel; only value changes on the chart.</p>
                </div>
                <div class="h-[549px] w-[253px]">
                  <img src="/assets/cases/sltp/hybrid-img.png" alt="Hybrid" class="w-full h-full object-contain block" />
                </div>
                <p class="${CARD_FOOTER} h-[55px] w-[228px]">+ separates level and position controls<br/>- requires complex state logic</p>
              </div>
              <div class="sltp-card flex-1 min-w-0 flex flex-col gap-[16px] h-[740px] items-center justify-center bg-[#121212] rounded-[24px]">
                <div class="flex flex-col gap-[8px] h-[85px] items-center text-center px-[16px] w-full">
                  <p class="${CARD_TITLE} w-full">Movable Hybrid</p>
                  <p class="${CARD_DESC} w-full">A hybrid option with a movable panel.</p>
                </div>
                <div class="h-[549px] w-[253px]">
                  <img src="/assets/cases/sltp/movable-hybrid-img.png" alt="Movable Hybrid" class="w-full h-full object-contain block" />
                </div>
                <p class="${CARD_FOOTER} h-[55px] w-[228px]">+ flexible<br/>- extra complexity</p>
              </div>
            </div>
            <div class="flex items-center justify-end px-[24px] w-full">
              <span class="text-[14px] leading-[15px] font-normal italic tracking-[0.14px] text-[rgba(179,189,210,0.5)] [font-family:var(--font-case)]">Raw prototypes used to defend each idea</span>
            </div>
          </div>
        </div>

        <!-- Final interaction model -->
        <div class="${ROW}">
          <span class="${LABEL}">Final interaction model</span>
          <div class="flex flex-col gap-[32px] flex-1 min-w-0">
            <div class="${BODY} gap-[32px]">
              <p class="${EMPH}">After team discussions and hallway testing, two options became the finalists: inline-only and hybrid</p>
              <div class="flex flex-col gap-[16px]">
                <span class="${SMALL_LABEL}">Final decision:</span>
                <p class="${TEXT}">In the end, we chose Hybrid because it better separated position management from control of a specific level.</p>
              </div>
              <p class="${NOTE_MUTED}">*Both final options already covered the core actions. The difference was not in feature coverage, but in how logically they were organized.<br/>+ Quantitative research was conducted <a href="https://www.figma.com/design/p4Yp3a3PqZgo0xNenaFWQA/%D0%9F%D1%80%D0%BE%D1%82%D0%BE%D1%82%D0%B8%D0%BF-SL_TP-%D0%B4%D0%BB%D1%8F-%D0%B8%D1%81%D1%81%D0%BB%D0%B5%D0%B4%D0%BE%D0%B2%D0%B0%D0%BD%D0%B8%D1%8F?node-id=0-1" target="_blank" rel="noopener noreferrer" class="underline">with prototypes</a> on real users from the target countries (600 people)</p>
            </div>
            <div class="w-[399px] h-[802px] overflow-hidden rounded-[24px] bg-black">
              <video src="/assets/cases/sltp/FinalDesision_Vid.mov" autoplay loop muted playsinline class="w-full h-full object-cover block"></video>
            </div>
            <div class="${BODY} gap-[8px]">
              <span class="${SMALL_LABEL}">Separation logic:</span>
              <div class="${TEXT}">
                <p class="mb-[8px]"><span class="${EMPH}">Editing and deleting a specific SL/TP</span> — through lines on the chart.</p>
                <p class="mb-[8px]"><span class="${EMPH}">Adding SL/TP</span> to a position and closing the position — in the control panel.</p>
                <p><span class="${EMPH}">Precise settings</span> — through the bottom sheet.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 3 KEY DECISIONS -->
        <div class="${ROW}">
          <span class="${LABEL}">3 KEY DECISIONS</span>
          <div class="flex flex-col gap-[120px] flex-1 min-w-0 max-w-[846px]">

            <div class="flex flex-col gap-[32px] w-full">
              <div class="${BODY} gap-[14px]">
                <p class="${BET_TITLE}">1/ Dual flow</p>
                <p class="${TEXT}"><span class="${EMPH}">Quick actions</span> — on the chart.<br/><span class="${EMPH}">Precise settings</span> — in the bottom sheet.</p>
                <p class="${TEXT}">Precise setup through the bottom sheet cannot be a backup entry point. It has to be part of the flow. And if it becomes a full part of the scenario, it needs to be strengthened.</p>
              </div>
              <div class="flex flex-col gap-[24px] w-full">
                <div class="w-[570px] h-[398px]">
                  <img src="/assets/cases/sltp/ui-fixes-1.png" alt="UI fixes" class="w-full h-full object-contain block" />
                </div>
                <p class="${TEXT}">There were also targeted UI fixes</p>
                <div class="w-[570px] h-[394px] rounded-[24px] overflow-hidden">
                  <img src="/assets/cases/sltp/ui-fixes-2.png" alt="UI fixes 2" class="w-full h-full object-contain rounded-[24px] block" />
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-[32px] w-full">
              <div class="${BODY} gap-[14px]">
                <p class="${BET_TITLE}">2/ Visibility logic</p>
                <p class="${TEXT}">Turning SL/TP visibility on and off was planned only in Chart settings.</p>
              </div>
              <div class="w-[305px] h-[246px]">
                <img src="/assets/cases/sltp/visibility-settings.png" alt="Visibility settings" class="w-full h-full object-contain block" />
              </div>
              <p class="${TEXT} w-[600px]">But the previously built Drawing tool on the chart could already hide positions on the chart.</p>
              <div class="${BODY} gap-[8px]">
                <span class="${SMALL_LABEL}">Conflict:</span>
                <p class="${TEXT}">SL/TP is hidden from the drawing tools sheet, while the toggle in Chart settings is on.</p>
              </div>
              <div class="${BODY} gap-[8px]">
                <p class="${BET_TITLE}">Solution: separate the roles</p>
                <div class="${TEXT}">
                  <p class="mb-0"><span class="${EMPH}">Chart settings</span> — persistent visibility.</p>
                  <p class="mb-0"><span class="${EMPH}">Drawing tools</span> — temporary hiding.</p>
                  <p>The UI explains the active hidden state.</p>
                </div>
              </div>
              <div class="w-[569px] h-[607px] rounded-[24px] overflow-hidden">
                <img src="/assets/cases/sltp/visibility-logic.png" alt="Visibility logic" class="w-full h-full object-cover rounded-[24px] block" />
              </div>
            </div>

            <div class="flex flex-col gap-[32px] w-full">
              <div class="${BODY} gap-[14px]">
                <p class="${BET_TITLE}">3/ Small screens</p>
                <p class="${TEXT}">A significant share of users worked from small and not very new phones.<br/>So line controls were designed separately for tight spaces.</p>
              </div>
              <div class="flex flex-col gap-[32px] w-full">
                <div class="w-full aspect-[1984/1374] rounded-[16px] overflow-hidden">
                  <img src="/assets/cases/sltp/small-screens-1.png" alt="Small screens" class="w-full h-full object-cover rounded-[16px] block" />
                </div>
                <div class="w-[707px] h-[138px] rounded-[16px] overflow-hidden">
                  <img src="/assets/cases/sltp/small-screens-2.png" alt="Small screens detail" class="w-full h-full object-cover rounded-[16px] block" />
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- State explosion -->
        <div class="flex flex-col gap-[32px] items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL}">State explosion</span>
            <div class="${BODY} gap-[32px]">
              <p class="${EMPH}">The number of states and transitions grew quickly, so part of the work shifted into designing the system behavior rules.</p>
              <div class="grid grid-cols-2 gap-[16px] w-full">
                <div class="flex flex-col gap-[8px]">
                  <p class="${GRID_TITLE}">Calculation logic</p>
                  <ul class="pl-[27px] list-disc ${LIST_MUTED}">
                    <li>price / pips / %</li>
                    <li>realtime recalculation</li>
                    <li>P&amp;L synchronization</li>
                  </ul>
                </div>
                <div class="flex flex-col gap-[8px]">
                  <p class="${GRID_TITLE}">Warning system</p>
                  <ul class="pl-[27px] list-disc ${LIST_MUTED}">
                    <li>invalid levels</li>
                    <li>&quot;too close to market&quot;</li>
                    <li>unsaved changes</li>
                  </ul>
                </div>
                <div class="flex flex-col gap-[8px]">
                  <p class="${GRID_TITLE}">Chart behavior</p>
                  <ul class="pl-[27px] list-disc ${LIST_MUTED}">
                    <li>active / inactive states</li>
                    <li>visibility logic</li>
                    <li>multi-position handling</li>
                    <li>confirmation states</li>
                  </ul>
                </div>
                <div class="flex flex-col gap-[8px]">
                  <p class="${GRID_TITLE}">State synchronization</p>
                  <ul class="pl-[27px] list-disc ${LIST_MUTED}">
                    <li>edit &lt;-&gt; apply</li>
                    <li>multiple interaction paths</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <div class="flex items-center justify-center w-full">
            <div class="w-[700px] h-[334px] rounded-[24px] overflow-hidden">
              <img src="/assets/cases/sltp/behavior-system.png" alt="Behavior system" class="w-full h-full object-cover rounded-[24px] block" />
            </div>
          </div>
        </div>

        <!-- Design System -->
        <div class="${ROW}">
          <span class="${LABEL}">Design System</span>
          <div class="${BODY} gap-[24px]">
            <p class="${EMPH}">New system components were needed</p>
            <p class="${TEXT}">I worked through all components at a strong level of detail, taking future use cases into account</p>
            <a href="https://www.figma.com/design/gzd7rk7vdzarXyDEUDzVGf/SL_TP?node-id=40000056-132983" target="_blank" rel="noopener noreferrer" class="${LINK}">Figma</a>
            <div class="${LIST_MUTED}">
              <p>Lego-Field</p>
              <p>Slider</p>
              <p>Contextual menu</p>
              <p>Chips</p>
              <p>Control lines</p>
            </div>
          </div>
        </div>

        <!-- Outcome -->
        <div class="flex flex-col gap-[64px] items-center w-full">
          <div class="${ROW}">
            <span class="${LABEL}">Outcome</span>
            <div class="${BODY} gap-[16px]">
              <p class="${EMPH}">As a result, I did not just add SL/TP to the chart; I assembled a stable model for position management:</p>
              <div class="${TEXT}">
                <p class="mb-0">With <span class="${EMPH}">quick actions</span> on the chart,</p>
                <p class="mb-0"><span class="${EMPH}">precise setup</span> through the bottom sheet</p>
                <p><span class="${EMPH}">and clear behavior logic</span> for complex scenarios.</p>
              </div>
            </div>
          </div>
          <div class="w-[1172px] h-[559px] shrink-0">
            <img src="/assets/cases/sltp/result-img.png" alt="Result" class="w-full h-full object-contain block" />
          </div>
        </div>

      </div>
    </div>
  `;
}

function generateKelpieLongread() {
  const LABEL = "shrink-0 w-[150px] text-[16px] leading-[20px] font-bold italic tracking-[0.48px] uppercase text-[#8d97ab] [font-family:var(--font-case)]";
  const BODY = "shrink-0 w-[600px] max-w-[600px] flex flex-col";
  const ROW = "flex items-start gap-[120px] pl-[56px] pr-[154px] box-border w-full";
  const BODY_INSET = "flex pl-[326px] pr-[154px] box-border w-full";
  const HEADLINE = "text-[24px] leading-[28px] font-bold italic tracking-[0.24px] text-[#b3bdd2] [font-family:var(--font-case)]";
  const TEXT = "text-[18px] leading-[22px] font-normal tracking-[0px] text-[rgba(141,151,171,0.8)] [font-family:var(--font-case)]";
  const EMPH = "font-bold italic text-[#b3bdd2] [font-family:var(--font-case)]";
  const DETAIL_LABEL = "text-[16px] leading-[20px] tracking-[0.16px] font-bold text-[#8d97ab] [font-family:var(--font-case)]";
  const DETAIL_VALUE = "text-[16px] leading-[20px] tracking-[0.16px] italic text-[#8d97ab] [font-family:var(--font-case)]";
  const BET_TITLE = "text-[18px] leading-[21px] font-bold italic tracking-[0px] text-[#8d97ab] [font-family:var(--font-case)]";
  const LIST_MUTED = "text-[18px] leading-[22px] font-normal tracking-[0px] text-[rgba(141,151,171,0.6)] [font-family:var(--font-case)]";
  const CAPTION = "font-normal italic text-[14px] leading-[15px] tracking-[0.14px] text-[#8d97ab] [font-family:var(--font-case)]";
  const SUBLABEL = "text-[18px] leading-[22px] font-bold italic tracking-[0px] text-[#b3bdd2] [font-family:var(--font-case)]";

  return `
    <div class="kelpieLongread flex flex-col gap-[24px] w-[1172px] overflow-x-visible overflow-y-visible">

      <div id="longreadHero" class="relative w-[1172px] h-[700px] shrink-0 overflow-hidden">
        <img
          src="/assets/cases/kelpie/preview/kelpie-hero.png"
          alt="Kelpie AI Platform"
          class="block h-full w-full object-contain bg-black"
        />
      </div>

      <div class="flex flex-col gap-[120px] items-center w-[1172px] pb-[120px]">

        <!-- Context -->
        <div class="${ROW}">
          <span class="${LABEL}">Context</span>
          <div class="${BODY} gap-[28px]">
            <div class="${HEADLINE} w-full max-w-[600px]">
              <p class="mb-0">How to turn a chaotic set of complex functionality into a clear, scalable AI platform ready for user launch in 4 weeks.</p>
              <p class="mb-0">&nbsp;</p>
              <p>+ receive an offer for the Product Owner / Design Lead role.</p>
            </div>
            <div class="flex flex-col gap-[16px]">
              <div class="flex items-center gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold">Role</span>
                <span class="${DETAIL_VALUE}">Lead Product Designer</span>
              </div>
              <div class="flex items-center gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold capitalize">Focus</span>
                <span class="${DETAIL_VALUE}">product architecture, UX logic, MVP, design system</span>
              </div>
              <div class="flex items-center gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold capitalize">Timeline</span>
                <span class="${DETAIL_VALUE}">4 weeks</span>
              </div>
              <div class="flex items-start gap-[8px] ${DETAIL_LABEL}">
                <span class="font-bold capitalize shrink-0">Product:</span>
                <span class="${DETAIL_VALUE}">Kelpie — an AI-augmented workplace: a work environment where people, documents, chats, workflows, events, and AI agents are connected into one working system.</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Problem -->
        <div class="flex flex-col gap-[32px] items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL}">Problem</span>
            <div class="${BODY}">
              <p class="${TEXT}">
                <span>The client came with a request for a quick UX/UI polish before launch.<br/>Even before fully stepping in, it became clear: </span>
                <span class="${EMPH}">the problem was not visual.</span>
              </p>
            </div>
          </div>
          <div class="flex flex-col gap-[12px] items-start w-full">
            <div class="flex items-center justify-center w-full h-[530px] overflow-hidden rounded-[24px] bg-black">
              <img src="/assets/cases/kelpie/longread/staging_img.png" alt="" class="w-full h-full object-contain block" />
            </div>
            <p class="${CAPTION} w-full text-center">the product state at the moment I joined the work</p>
          </div>
          <div class="${BODY_INSET}">
            <div class="${BODY} gap-[16px]">
              <p class="${LIST_MUTED}">
                <span class="font-normal">The system already had drafts of </span>AI-assistant, agents, workflows, chats, files, a collaborative document editor, events, and admin areas, but <span class="${EMPH}">none of the sections had been logically worked through, and there was no clear navigation model between them</span>:
              </p>
              <p class="${LIST_MUTED}">There was no Figma; everything was being assembled directly in code.</p>
              <p class="${TEXT}">The product <span class="${EMPH}">did not read as a unified work environment</span>.</p>
              <div class="${LIST_MUTED}">
                <p class="mb-0 ${EMPH}">It was unclear:</p>
                <ul class="pl-[27px] list-disc mt-[8px]">
                  <li>where work starts;</li>
                  <li>how AI Assistant differs from agents and workflows;</li>
                  <li>where to start a process;</li>
                  <li>where to monitor execution;</li>
                  <li>where results appear;</li>
                  <li>how colleagues and AI enter the work.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- Deep dive -->
        <div class="flex flex-col items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL}">Deep dive</span>
            <div class="${BODY} gap-[32px]">
              <p class="${TEXT}">It quickly became clear: if we went straight into UI, we would simply make the chaos look nicer. So despite the severe time pressure, I insisted on a deep dive into the current system and product.</p>
              <div class="${TEXT}">
                <p class="mb-0">For several days, I <span class="${EMPH}">worked through GitHub, staging, current features, backend constraints, and AI-assisted code analysis in parallel.</span></p>
                <p class="mb-0">&nbsp;</p>
                <p class="mb-0"><span class="${EMPH}">I decomposed the platform into key entities</span> — AI Assistant, agents, workflows, events, workspace, chats, Beach, Files, artifacts, settings — and <span class="${EMPH}">assembled raw maps in Figma to see the connections between sections, scenarios, and states</span>.</p>
                <p class="mb-0">&nbsp;</p>
                <p>In unclear areas, <span class="${EMPH}">I assembled HTML prototypes</span> with AI, just to somehow <span class="${EMPH}">unpack the embedded logic</span>.</p>
              </div>
              <div class="flex justify-center w-full">
                <img src="/assets/cases/kelpie/longread/giphy.gif" alt="" class="size-[279px] object-cover" />
              </div>
              <p class="${EMPH}">It was an immersion into working chaos, and only after that did it become possible to design the interface not as a set of screens, but as the product's working architecture.</p>
            </div>
          </div>
          <div class="flex flex-col gap-[12px] items-start py-[24px] w-full">
            <div class="flex items-center justify-center w-full">
              <img src="/assets/cases/kelpie/longread/deepdive_img.png" alt="" class="w-[1119px] max-w-full h-auto rounded-[16px] object-contain block bg-black" />
            </div>
            <p class="${CAPTION} w-full text-center">Research fragments</p>
          </div>
        </div>

        <!-- After research -->
        <div class="${ROW}">
          <span class="${LABEL}">REFRAMING THE TASK</span>
          <div class="${BODY} gap-[16px]">
            <div class="${TEXT}">
              <p class="mb-0"><span class="${EMPH}">Before:</span> “Quickly polish the screens before launch.”</p>
              <p><span class="${EMPH}">After:</span> “Build the working model of an AI office — and make the interface express it.”</p>
            </div>
            <div class="${LIST_MUTED}">
              <p class="mb-0">Before the visual layer, I broke the product down into key entities: <span class="font-bold text-[#b3bdd2]">AI Assistant · Agents · Workflows · Events · Workspace · Chats · Beach / Files · Artifacts · Admin settings</span></p>
              <p class="mb-0">&nbsp;</p>
              <p>Then I <span class="${EMPH}">tested not individual screens, but the links between them</span>:<br/>how the user moves from a request to AI -> to launching a workflow -> to monitoring -> to a result -> to collaboration.</p>
            </div>
          </div>
        </div>

        <!-- Scope/delivery -->
        <div class="flex flex-col gap-[32px] items-start w-full">
          <div class="${ROW}">
            <span class="${LABEL}">Scope/delivery</span>
            <div class="${BODY} gap-[40px]">
              <p class="${TEXT}"><span class="${EMPH}">The MVP scope turned out to be closer to a mature product than to a quick launch package:</span> almost every module required an architectural decision, states, and detailed work.</p>
              <p class="${TEXT}">A second designer was needed to delegate secondary scenarios.</p>
              <p class="${LIST_MUTED}">
                <span class="font-bold text-[#b3bdd2]">My focus: </span>
                <span class="font-normal text-[rgba(141,151,171,0.8)]">core architecture, module roles, key scenarios, and the product model.</span><br/>
                <span class="font-bold text-[#b3bdd2]">Second designer's focus: </span>
                <span class="font-normal text-[rgba(141,151,171,0.8)]">secondary screens, states, UI polish, component detailing, and frame support.</span>
              </p>
            </div>
          </div>
          <div class="w-full overflow-hidden">
            <img src="/assets/cases/kelpie/longread/workflow_img.png" alt="" class="w-[1185px] max-w-full h-auto object-contain block bg-black" />
          </div>
        </div>

        <!-- 3 KEY DECISIONS -->
        <div class="${ROW} items-start">
          <span class="${LABEL}">3 KEY DECISIONS</span>
          <div class="flex flex-col gap-[120px] flex-1 min-w-0 max-w-[846px]">

            <div class="flex flex-col gap-[32px] w-full">
              <div class="${BODY} gap-[24px]">
                <p class="${BET_TITLE}">1/ Compressed the platform into 4 working layers</p>
                <p class="${TEXT}">Instead of a long list of sections, I assembled Kelpie as an AI office with four understandable layers:</p>
                <ol class="pl-[27px] list-decimal ${LIST_MUTED}">
                  <li class="mb-[8px]"><span class="font-bold text-[#b3bdd2]">Workflow Library</span><br/>What the system and AI agents can do.</li>
                  <li class="mb-[8px]"><span class="font-bold text-[#b3bdd2]">Command Centre</span><br/>What is happening now: running processes, events, approvals, errors, and actions.</li>
                  <li class="mb-[8px]"><span class="font-bold text-[#b3bdd2]">Beach / Files</span><br/>Where documents, materials, artifacts, and results live.</li>
                  <li><span class="font-bold text-[#b3bdd2]">Chats / Collaboration</span><br/>Where people and AI interact around work.</li>
                </ol>
              </div>
              <div class="w-full max-w-[926px] overflow-hidden rounded-[14px]">
                <img src="/assets/cases/kelpie/longread/layers_img.png" alt="" class="w-full h-auto object-contain block bg-black" />
              </div>
              <p class="${EMPH} w-[600px]">This made the product readable without artificially simplifying it.</p>
            </div>

            <div class="flex flex-col gap-[32px] w-full">
              <div class="${BODY} gap-[24px]">
                <p class="${BET_TITLE}">2/ Introduced a functional ontology for the product</p>
                <p class="${TEXT}">I checked every screen through five user working modes:</p>
                <p class="${LIST_MUTED}">
                  <span class="${EMPH}">Discovery</span> — find what the system can do.<br/>
                  <span class="${EMPH}">Run</span> — start or continue work.<br/>
                  <span class="${EMPH}">Monitoring</span> — see processes, statuses, and events.<br/>
                  <span class="${EMPH}">Collaboration</span> — interact with people and AI.<br/>
                  <span class="${EMPH}">Outputs</span> — find documents, artifacts, and results.
                </p>
              </div>
              <p class="${EMPH} w-[600px]">Is the user currently discovering, running, monitoring, collaborating, or working with an output?</p>
              <div class="w-full max-w-[730px] overflow-hidden rounded-[16px]">
                <img src="/assets/cases/kelpie/longread/ontology_img.png" alt="" class="w-full h-auto object-contain block bg-black" />
              </div>
            </div>

            <div class="flex flex-col gap-[32px] w-full overflow-visible">
              <div class="${BODY} gap-[24px]">
                <p class="${BET_TITLE}">3/ Navigation under constraint: Widgets / Sections</p>
                <p class="${TEXT}"><span class="${EMPH}">A strict client constraint: </span>under no circumstances should we use a typical SaaS sidebar as the menu and navigation.</p>
                <div class="${TEXT}">
                  <p class="mb-[8px]">This led to <span class="${EMPH}">multi-modality.</span></p>
                  <p class="mb-[8px]"><span class="${EMPH}">The split into Widgets / Sections modes</span> became a way to separate overview from deep work:</p>
                  <ul class="pl-[27px] list-disc ${LIST_MUTED}">
                    <li>Widgets show the life of the system</li>
                    <li>Sections give access to full working areas.</li>
                  </ul>
                </div>
              </div>
              <div class="relative -ml-[326px] w-[1172px] aspect-[1408/589] shrink-0 overflow-hidden rounded-[24px] bg-black">
                <video src="/assets/cases/kelpie/longread/widjetsSections_vid.mov" autoplay loop muted playsinline class="absolute inset-0 size-full object-cover block"></video>
              </div>
              <div class="${BODY}">
                <p class="${TEXT}">The next plan was to try <span class="${EMPH}">designing the Widgets screen as a kind of navigation menu</span>, analysis layer, and working surface for the platform - so that <span class="${EMPH}">all platform work could be reproduced from a single screen.</span></p>
              </div>
            </div>

            <div class="flex flex-col gap-[32px] w-full">
              <div class="${BODY} gap-[16px]">
                <p class="${BET_TITLE}">4/ Turned Command Centre into the work management layer</p>
                <p class="${TEXT}">It connected three levels:</p>
                <ol class="pl-[27px] list-decimal ${TEXT}">
                  <li class="mb-[16px]"><span class="${EMPH}">Events Feed</span><br/>Events from across the platform: prompts, AI responses, workflow actions, approvals, failures, chats, artifacts.</li>
                  <li class="mb-[16px]"><span class="${EMPH}">Workspace</span><br/>Deep dive into specific work: chat, logs, details, artifacts, execution.</li>
                  <li><span class="${EMPH}">Side Panel</span><br/>Quick access to current activity from anywhere in the interface.</li>
                </ol>
                <p class="${TEXT}"><span class="${EMPH}">Important events became actionable:</span><br/>approve, reject, retry, open workspace, view logs, show chat, download artifacts.</p>
              </div>
              <div class="relative -ml-[326px] h-[908px] w-[1269px] shrink-0 overflow-hidden rounded-[14px]">
                <img src="/assets/cases/kelpie/longread/commandcentre_img.png" alt="" class="size-full object-contain block bg-black" />
              </div>
              <p class="${EMPH} w-[600px]">I turned technical noise into a manageable work layer where the user understands what is happening, where their input is needed, and where to go next.</p>
            </div>

            <div class="flex flex-col gap-[32px] w-full">
              <div class="${BODY} gap-[24px]">
                <p class="${BET_TITLE}">5/ The Welcome screen became a light entry into a complex product</p>
                <p class="${TEXT}">The first screen should not immediately drop the full complexity of the AI platform onto the user — <span class="${EMPH}">so Welcome became a calm first layer.</span></p>
                <p class="${TEXT}">
                  <span class="font-normal text-[rgba(141,151,171,0.8)]">First</span> — a simple entry through the assistant;<br/>
                  <span class="font-normal text-[rgba(141,151,171,0.8)]">Then</span> — revealing widgets and sections;<br/>
                  <span class="font-normal text-[rgba(141,151,171,0.8)]">After that </span>— moving into Command Centre, Workflow Library, Beach, Chats, and Files.
                </p>
                <p class="${TEXT}">This was not an “ideal” solution.<br/>It was an <span class="${EMPH}">MVP compromise</span> for sales and first users: first reduce anxiety and cognitive load, then gradually reveal the platform.</p>
              </div>
              <div class="relative -ml-[326px] h-[908px] w-[1269px] shrink-0 overflow-hidden rounded-[14px]">
                <img src="/assets/cases/kelpie/longread/welcome_img.png" alt="" class="size-full object-contain block bg-black" />
              </div>
            </div>

          </div>
        </div>

        <!-- Results -->
        <div class="flex flex-col gap-[32px] items-center w-full">
          <div class="${ROW}">
            <span class="${LABEL}">Results</span>
            <div class="${BODY} gap-[32px]">
              <div class="flex flex-col gap-[8px]">
                <p class="${SUBLABEL}">Task:</p>
                <p class="${TEXT}">Preparation <span class="${EMPH}">for launch across 40 companies</span> with a target metric of 70% User Trust</p>
              </div>
              <p class="${HEADLINE}">In 4 weeks, chaotic staging was turned into an architecturally stable platform</p>
              <div class="flex flex-col gap-[8px]">
                <p class="${SUBLABEL}">Scope:</p>
                <div class="${TEXT}">
                  <p class="mb-0">Implemented and thoroughly <span class="${EMPH}">worked through 8 key modules</span> of the system (Command Centre, Library, Beach, and others).</p>
                  <p class="mb-0">+ part of the auxiliary unplanned sections (calendar, mail, contact)</p>
                  <p class="mb-0">&nbsp;</p>
                  <p class="${EMPH}">In the end, more was laid down and worked through than development could implement by the launch deadline.</p>
                </div>
              </div>
              <div class="flex flex-col gap-[12px]">
                <p class="${SUBLABEL}">Market Validation:</p>
                <p class="${EMPH}">After the launch, I received an offer for the Product Owner / Design Lead role.</p>
              </div>
            </div>
          </div>
          <button
            type="button"
            data-video-lightbox="/assets/cases/kelpie/longread/Final.mov"
            aria-label="Open Final video"
            class="relative w-[1088px] max-w-full h-[775px] shrink-0 cursor-zoom-in overflow-hidden rounded-[24px] border-0 bg-black p-0 shadow-[0px_4px_27.5px_19px_rgba(0,0,0,0.25)]"
          >
            <video
              src="/assets/cases/kelpie/longread/Final.mov"
              autoplay
              loop
              muted
              playsinline
              class="pointer-events-none block size-full bg-black object-contain"
            ></video>
          </button>
        </div>

      </div>
    </div>
  `;
}

function renderPreviewContent() {
  if (!casePreviewInner) {
    return;
  }

  if (viewState === "overview") {
    if (renderedCaseId) {
      casePreviewInner.innerHTML = "";
      renderedCaseId = "";
    }
    return;
  }

  if (viewState === "hover-emergency" || viewState === "hover-sltp" || viewState === "hover-kelpie") {
    if (casePreviewInner.innerHTML) {
      casePreviewInner.innerHTML = "";
      renderedCaseId = "";
    }
    return;
  }

  if (viewState === "closing") {
    return;
  }

  const currentCase = cases.find((c) => c.id === (activeCaseId ?? hoveredCaseId));

  if (!currentCase) {
    return;
  }

  if (
    currentCase.id !== EMERGENCY_CASE_ID &&
    currentCase.id !== SLTP_CASE_ID &&
    currentCase.id !== KELPIE_CASE_ID
  ) {
    return;
  }

  if (renderedCaseId !== currentCase.id) {
    if (currentCase.id === EMERGENCY_CASE_ID) {
      casePreviewInner.innerHTML = generateEmergencyLongread();
    } else if (currentCase.id === SLTP_CASE_ID) {
      casePreviewInner.innerHTML = generateSLTPLongread();
    } else if (currentCase.id === KELPIE_CASE_ID) {
      casePreviewInner.innerHTML = generateKelpieLongread();
    }
    renderedCaseId = currentCase.id;
    zoneCasePreview?.scrollTo({ top: 0, behavior: "auto" });
  }
}

function applyHoverLayerState() {
  const hoverBgLayer = document.querySelector("#hoverBgLayer");
  const hoverBgLayerSltp = document.querySelector("#hoverBgLayerSltp");
  const hoverBgLayerKelpie = document.querySelector("#hoverBgLayerKelpie");

  if (hoverBgLayer instanceof HTMLElement) {
    hoverBgLayer.style.opacity = viewState === "hover-emergency" ? "1" : "0";
  }

  if (hoverBgLayerSltp instanceof HTMLElement) {
    hoverBgLayerSltp.style.opacity = viewState === "hover-sltp" ? "1" : "0";
  }

  if (hoverBgLayerKelpie instanceof HTMLElement) {
    hoverBgLayerKelpie.style.opacity = viewState === "hover-kelpie" ? "1" : "0";
  }
}

function applyCaseItemState() {
  const caseButtons = document.querySelectorAll("[data-case-id]");
  const companyHeadings = document.querySelectorAll("[data-company-heading]");

  companyHeadings.forEach((heading) => {
    const companySection = heading.closest("[data-company-id]");
    const companyId = companySection?.dataset.companyId;

    if (!companyId) {
      return;
    }

    heading.style.opacity = String(getCompanyOpacity(companyId));
  });

  caseButtons.forEach((caseButton) => {
    const caseId = caseButton.dataset.caseId;

    if (!caseId) {
      return;
    }

    const isActive = isActiveCase(caseId);
    const isFocused = getFocusCaseId() === caseId;
    const title = caseButton.querySelector("[data-case-title]");
    const description = caseButton.querySelector("[data-case-description]");
    const plus = caseButton.querySelector("[data-case-plus]");

    caseButton.style.opacity = String(getCaseOpacity(caseId));
    caseButton.style.transform = `translate3d(${getCaseTranslateX(caseId)}px, 0, 0)`;

    title?.classList.toggle("text-[#b7bfcf]", isFocused);
    title?.classList.toggle("text-[#b7bfcf]", !isFocused);

    description?.classList.toggle("text-[rgba(183,191,207,0.8)]", isFocused);
    description?.classList.toggle("text-[rgba(183,191,207,0.6)]", !isFocused);

    plus?.classList.toggle("text-[#b7bfcf]", isFocused);
    plus?.classList.toggle("text-[#b7bfcf]", !isFocused);

    if (plus) {
      plus.textContent = isActive ? "−" : "+";
    }

    caseButton.classList.add("cursor-pointer");
  });
}

function resetCaseOpacityForAboutTransition() {
  document.querySelectorAll("[data-case-id]").forEach((caseButton) => {
    caseButton.style.opacity = "";
  });

  document.querySelectorAll("[data-company-heading]").forEach((heading) => {
    heading.style.opacity = "";
  });
}

function syncAboutPanelUi() {
  if (!aboutPage || !aboutToggleButton) {
    return;
  }

  const showAboutOpenUi = isAboutOpen && !isCaseActiveMode();

  aboutToggleButton.setAttribute("aria-expanded", showAboutOpenUi ? "true" : "false");
  aboutToggleButton.setAttribute(
    "aria-label",
    showAboutOpenUi ? "Close about section" : "Open about section",
  );

  if (aboutLabelClosed instanceof HTMLElement) {
    aboutLabelClosed.classList.toggle("opacity-100", !showAboutOpenUi);
    aboutLabelClosed.classList.toggle("opacity-0", showAboutOpenUi);
  }

  if (aboutLabelOpen instanceof HTMLElement) {
    aboutLabelOpen.classList.toggle("opacity-100", showAboutOpenUi);
    aboutLabelOpen.classList.toggle("opacity-0", !showAboutOpenUi);
  }

  if (aboutPanel instanceof HTMLElement) {
    aboutPanel.setAttribute("aria-hidden", isAboutOpen ? "false" : "true");
  }
}

function closeAboutPanel() {
  if (!isAboutOpen) {
    return;
  }

  isAboutOpen = false;
  resetCaseOpacityForAboutTransition();
  syncAboutPanelUi();
  syncPortfolioAttributes();
  applyCaseItemState();
}

function toggleAboutPanel() {
  if (activeCaseId !== null || viewState.startsWith("opening-")) {
    return;
  }

  isAboutOpen = !isAboutOpen;

  if (isAboutOpen) {
    clearPreviewHoverViewState();
  }

  resetCaseOpacityForAboutTransition();
  syncAboutPanelUi();
  syncPortfolioAttributes();
  applyCaseItemState();
}

function openAboutFromCase() {
  if (!isCaseActiveMode()) {
    toggleAboutPanel();
    return;
  }

  if (openAnimationTimer) {
    clearTimeout(openAnimationTimer);
    openAnimationTimer = null;
  }

  if (closeAnimationTimer) {
    clearTimeout(closeAnimationTimer);
    closeAnimationTimer = null;
  }

  activeCaseId = null;
  hoveredCaseId = null;
  viewState = "overview";
  isAboutOpen = true;

  resetCaseOpacityForAboutTransition();
  renderAboutState();
}

function renderAboutState() {
  if (!aboutPage) {
    return;
  }

  syncPortfolioAttributes();
  syncAboutPanelUi();
  applyCaseItemState();
  renderPreviewContent();
  applyHoverLayerState();
}

function resetToOverview() {
  if (openAnimationTimer) {
    clearTimeout(openAnimationTimer);
    openAnimationTimer = null;
  }

  if (closeAnimationTimer) {
    clearTimeout(closeAnimationTimer);
    closeAnimationTimer = null;
  }

  hoveredCaseId = null;
  activeCaseId = null;
  isAboutOpen = false;
  viewState = "overview";

  renderAboutState();
}

function handleClose() {
  if (
    viewState !== "case-open-emergency" &&
    viewState !== "opening-emergency" &&
    viewState !== "case-open-sltp" &&
    viewState !== "opening-sltp" &&
    viewState !== "case-open-kelpie" &&
    viewState !== "opening-kelpie"
  ) {
    return;
  }

  if (openAnimationTimer) {
    clearTimeout(openAnimationTimer);
    openAnimationTimer = null;
  }

  if (closeAnimationTimer) {
    clearTimeout(closeAnimationTimer);
  }

  viewState = "closing";
  renderAboutState();

  closeAnimationTimer = window.setTimeout(() => {
    closeAnimationTimer = null;
    activeCaseId = null;
    hoveredCaseId = null;
    viewState = "overview";
    renderAboutState();
  }, INTRO_MOTION_DURATION_MS);
}

function canCloseCaseFromIntroClick() {
  return (
    viewState === "case-open-emergency" ||
    viewState === "opening-emergency" ||
    viewState === "case-open-sltp" ||
    viewState === "opening-sltp" ||
    viewState === "case-open-kelpie" ||
    viewState === "opening-kelpie"
  );
}

function isIntroCloseExcludedTarget(target) {
  if (!(target instanceof Element)) {
    return true;
  }

  return Boolean(
    target.closest("#aboutToggleButton") ||
    target.closest("#introMenuLinks") ||
    target.closest("#selectedWorkMotionGroup") ||
    target.closest("[data-case-id]") ||
    target.closest("a") ||
    target.closest("button"),
  );
}

function handleIntroCloseClick(event) {
  if (imageLightboxOpen) {
    return;
  }

  if (!canCloseCaseFromIntroClick()) {
    return;
  }

  if (isIntroCloseExcludedTarget(event.target)) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  handleClose();
}

function getHoverStateForCase(caseId) {
  if (caseId === EMERGENCY_CASE_ID) return "hover-emergency";
  if (caseId === SLTP_CASE_ID) return "hover-sltp";
  if (caseId === KELPIE_CASE_ID) return "hover-kelpie";
  return null;
}

function getOpeningStateForCase(caseId) {
  if (caseId === EMERGENCY_CASE_ID) return "opening-emergency";
  if (caseId === SLTP_CASE_ID) return "opening-sltp";
  if (caseId === KELPIE_CASE_ID) return "opening-kelpie";
  return null;
}

function getCaseOpenStateForCase(caseId) {
  if (caseId === EMERGENCY_CASE_ID) return "case-open-emergency";
  if (caseId === SLTP_CASE_ID) return "case-open-sltp";
  if (caseId === KELPIE_CASE_ID) return "case-open-kelpie";
  return null;
}

function attachCaseEvents() {
  const caseButtons = document.querySelectorAll("[data-case-id]");

  caseButtons.forEach((caseButton) => {
    const caseId = caseButton.dataset.caseId;
    const hoverState = getHoverStateForCase(caseId);
    const openingState = getOpeningStateForCase(caseId);
    const caseOpenState = getCaseOpenStateForCase(caseId);

    if (!hoverState) return;

    caseButton.addEventListener("mouseenter", () => {
      if (viewState === "closing" || viewState.startsWith("opening-")) {
        return;
      }

      if (activeCaseId !== null) {
        return;
      }

      hoveredCaseId = caseId;

      if (!isAboutOpen) {
        viewState = hoverState;
      }

      renderAboutState();
    });

    caseButton.addEventListener("focus", () => {
      if (viewState === "closing" || viewState.startsWith("opening-")) {
        return;
      }

      if (activeCaseId !== null) {
        return;
      }

      hoveredCaseId = caseId;

      if (!isAboutOpen) {
        viewState = hoverState;
      }

      renderAboutState();
    });

    caseButton.addEventListener("click", () => {
      if (
        viewState === "closing" ||
        viewState.startsWith("opening-")
      ) {
        return;
      }

      if (openAnimationTimer) {
        clearTimeout(openAnimationTimer);
        openAnimationTimer = null;
      }

      if (closeAnimationTimer) {
        clearTimeout(closeAnimationTimer);
        closeAnimationTimer = null;
      }

      closeAboutPanel();

      activeCaseId = caseId;
      hoveredCaseId = caseId;
      viewState = openingState;

      renderPreviewContent();

      requestAnimationFrame(() => {
        renderAboutState();
      });

      openAnimationTimer = window.setTimeout(() => {
        openAnimationTimer = null;

        if (viewState !== openingState) {
          return;
        }

        viewState = caseOpenState;
        renderAboutState();
      }, INTRO_MOTION_DURATION_MS);
    });
  });
}

selectedWorkMotionGroup?.addEventListener("mouseleave", () => {
  if (activeCaseId !== null) {
    return;
  }

  hoveredCaseId = null;

  if (!isAboutOpen) {
    viewState = "overview";
  }

  renderAboutState();
});

aboutToggleButton?.addEventListener("click", () => {
  if (isCaseActiveMode()) {
    openAboutFromCase();
    return;
  }

  toggleAboutPanel();
});

closeCaseButton?.addEventListener("click", () => {
  handleClose();
});

zoneIntro?.addEventListener("click", handleIntroCloseClick);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && imageLightboxOpen) {
    closeImageLightbox();
    return;
  }

  if (event.key === "Escape" && isAboutOpen) {
    closeAboutPanel();
    renderAboutState();
    return;
  }

  if (event.key === "Escape" && viewState !== "overview") {
    if (
      viewState === "case-open-emergency" ||
      viewState === "opening-emergency" ||
      viewState === "case-open-sltp" ||
      viewState === "opening-sltp" ||
      viewState === "case-open-kelpie" ||
      viewState === "opening-kelpie"
    ) {
      handleClose();
      return;
    }

    resetToOverview();
  }
});

let desktopAppInitialized = false;

function initDesktopApp() {
  renderSelectedWorkList();
  initializeAnimatedElements();
  initImageLightbox();
  attachCaseEvents();
  updateStageScale();
  renderAboutState();
  desktopAppInitialized = true;
}

function ensureDesktopApp() {
  if (desktopAppInitialized || isMobileViewport()) {
    return;
  }

  initDesktopApp();
}

window.addEventListener("resize", () => {
  if (!isMobileViewport()) {
    updateStageScale();
  }
});
window.addEventListener("orientationchange", () => {
  if (!isMobileViewport()) {
    updateStageScale();
  }
});

MOBILE_MEDIA_QUERY.addEventListener("change", (event) => {
  if (event.matches) {
    return;
  }

  ensureDesktopApp();
  updateStageScale();
  renderAboutState();
});

ensureDesktopApp();
