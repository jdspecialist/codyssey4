// 0. GitHub API 설정
const GITHUB_USERNAME = 'jdspecialist';

// 1. 상태 관리 객체 (이벤트 -> 상태 변경 -> 화면 업데이트)
const appState = {
  isDark: false,
  isMenuOpen: false,
  isScrolledHeader: false,
  isScrollTopVisible: false,
  formErrors: {
    name: '',
    email: '',
    message: '',
  },
  isFormSubmitted: false,
  projectsStatus: 'idle', // 'idle' | 'loading' | 'success' | 'empty' | 'error'
  projectsErrorMsg: '',
  repos: [],
};

// 2. DOM 요소 선택
const themeToggleBtn = document.querySelector('#theme-toggle');
const hamburgerBtn = document.querySelector('#hamburger-btn');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const siteHeader = document.querySelector('#site-header');
const scrollTopBtn = document.querySelector('#scroll-top-btn');
const revealElements = document.querySelectorAll('.reveal');

const contactForm = document.querySelector('#contact-form');
const nameInput = document.querySelector('#contact-name');
const emailInput = document.querySelector('#contact-email');
const messageInput = document.querySelector('#contact-message');
const nameErrorEl = document.querySelector('#name-error');
const emailErrorEl = document.querySelector('#email-error');
const messageErrorEl = document.querySelector('#message-error');
const formSuccessEl = document.querySelector('#form-success');

const projectsStatusEl = document.querySelector('#projects-status');
const projectsGridEl = document.querySelector('#projects-grid');

// 3. 상태 -> DOM 렌더링 함수들
const renderTheme = () => {
  const theme = appState.isDark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('theme', theme);
  themeToggleBtn.textContent = appState.isDark ? '라이트 모드' : '다크 모드';
  themeToggleBtn.setAttribute('aria-pressed', String(appState.isDark));
};

const renderMenu = () => {
  hamburgerBtn.classList.toggle('active', appState.isMenuOpen);
  navMenu.classList.toggle('active', appState.isMenuOpen);
  hamburgerBtn.setAttribute('aria-expanded', String(appState.isMenuOpen));
};

const renderScrollUI = () => {
  siteHeader.classList.toggle('scrolled', appState.isScrolledHeader);
  scrollTopBtn.classList.toggle('visible', appState.isScrollTopVisible);
};

const renderFormErrors = () => {
  const { name, email, message } = appState.formErrors;
  nameErrorEl.textContent = name;
  emailErrorEl.textContent = email;
  messageErrorEl.textContent = message;

  nameInput.setAttribute('aria-invalid', String(Boolean(name)));
  emailInput.setAttribute('aria-invalid', String(Boolean(email)));
  messageInput.setAttribute('aria-invalid', String(Boolean(message)));

  formSuccessEl.textContent = appState.isFormSubmitted
    ? '문의가 정상적으로 접수되었습니다. 감사합니다!'
    : '';
};

const renderProjects = () => {
  const { projectsStatus, projectsErrorMsg, repos } = appState;

  if (projectsStatus === 'loading') {
    projectsStatusEl.innerHTML = '<p>프로젝트를 불러오는 중입니다...</p>';
    projectsGridEl.innerHTML = '';
    return;
  }

  if (projectsStatus === 'error') {
    projectsStatusEl.innerHTML = `
      <p>${projectsErrorMsg || '프로젝트를 불러올 수 없습니다'}</p>
      <button type="button" class="retry-btn" id="retry-projects-btn">다시 시도</button>
    `;
    projectsGridEl.innerHTML = '';

    const retryBtn = document.querySelector('#retry-projects-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        fetchGitHubRepos();
      });
    }
    return;
  }

  if (projectsStatus === 'empty') {
    projectsStatusEl.innerHTML = '<p>표시할 프로젝트가 없습니다</p>';
    projectsGridEl.innerHTML = '';
    return;
  }

  if (projectsStatus === 'success') {
    projectsStatusEl.innerHTML = '';
    projectsGridEl.innerHTML = repos
      .map((repo) => {
        const {
          name,
          html_url: htmlUrl,
          description,
          stargazers_count: stars,
          language,
        } = repo;

        const safeDesc = description || '설명이 등록되지 않은 저장소입니다.';
        const safeLang = language || '기타';

        return `
          <article class="project-card">
            <h3 class="project-title">${name}</h3>
            <p class="project-desc">${safeDesc}</p>
            <div class="project-meta">
              <span>${safeLang}</span>
              <span>★ ${stars}</span>
            </div>
            <a
              href="${htmlUrl}"
              class="project-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub에서 보기 →
            </a>
          </article>
        `;
      })
      .join('');
  }
};

// 4. 폼 유효성 검증 로직
const validateField = (fieldName, value) => {
  const trimmed = value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (fieldName === 'name') {
    if (!trimmed) return '이름을 입력해 주세요.';
    return '';
  }

  if (fieldName === 'email') {
    if (!trimmed) return '이메일을 입력해 주세요.';
    if (!emailRegex.test(trimmed)) return '올바른 이메일 형식이 아닙니다.';
    return '';
  }

  if (fieldName === 'message') {
    if (!trimmed) return '메시지를 입력해 주세요.';
    return '';
  }

  return '';
};

const validateAllFields = () => {
  appState.formErrors = {
    name: validateField('name', nameInput.value),
    email: validateField('email', emailInput.value),
    message: validateField('message', messageInput.value),
  };

  const hasError = Object.values(appState.formErrors).some((msg) => msg !== '');
  appState.isFormSubmitted = !hasError;
  renderFormErrors();
  return !hasError;
};

// 5. GitHub API 비동기 호출 (async/await + try/catch)
const fetchGitHubRepos = async () => {
  appState.projectsStatus = 'loading';
  appState.projectsErrorMsg = '';
  renderProjects();

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=9`
    );

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('프로젝트를 불러올 수 없습니다 (GitHub API 요청 한도 초과)');
      }
      throw new Error('프로젝트를 불러올 수 없습니다');
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      appState.repos = [];
      appState.projectsStatus = 'empty';
      renderProjects();
      return;
    }

    appState.repos = data;
    appState.projectsStatus = 'success';
    renderProjects();
  } catch (error) {
    appState.repos = [];
    appState.projectsStatus = 'error';
    appState.projectsErrorMsg =
      error instanceof Error && error.message
        ? error.message
        : '프로젝트를 불러올 수 없습니다';
    renderProjects();
  }
};

// 6. 초기 상태 복원 (localStorage 다크 모드)
const initTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  appState.isDark = savedTheme === 'dark';
  renderTheme();
};

// 7. 스크롤 애니메이션 (IntersectionObserver, threshold: 0.2)
const initScrollReveal = () => {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealElements.forEach((el) => observer.observe(el));
};

// 8. 이벤트 리스너 등록
themeToggleBtn.addEventListener('click', () => {
  appState.isDark = !appState.isDark;
  renderTheme();
});

hamburgerBtn.addEventListener('click', () => {
  appState.isMenuOpen = !appState.isMenuOpen;
  renderMenu();
});

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    if (targetId && targetId.startsWith('#')) {
      event.preventDefault();
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
      appState.isMenuOpen = false;
      renderMenu();
    }
  });
});

window.addEventListener('scroll', () => {
  const currentY = window.scrollY;
  appState.isScrolledHeader = currentY >= 60;
  appState.isScrollTopVisible = currentY >= 300;
  renderScrollUI();
});

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

[
  { input: nameInput, key: 'name' },
  { input: emailInput, key: 'email' },
  { input: messageInput, key: 'message' },
].forEach(({ input, key }) => {
  input.addEventListener('input', () => {
    appState.formErrors[key] = validateField(key, input.value);
    appState.isFormSubmitted = false;
    renderFormErrors();
  });
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const isValid = validateAllFields();

  if (isValid) {
    contactForm.reset();
  }
});

// 9. 실행 초기화
initTheme();
renderScrollUI();
initScrollReveal();
fetchGitHubRepos();