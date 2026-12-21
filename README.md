# codyssey4 — 포트폴리오 웹사이트

순수 HTML5, CSS3, 바닐라 JavaScript(ES6+)만으로 구현한 반응형 개인 포트폴리오 웹사이트입니다. 외부 프레임워크나 라이브러리 없이 시맨틱 마크업, 중앙 상태(`appState`) 기반 렌더링, `localStorage` 테마 저장, `IntersectionObserver`, Contact 폼 유효성 검사, GitHub REST API 비동기 연동을 구성했습니다.

- **Live Demo**: `https://jdspecialist.github.io/codyssey4/`

## 프로젝트 구조 및 책임
- `index.html`: 페이지 골격, 시맨틱 영역 분리, 뷰포트(`width=device-width, initial-scale=1.0`) 및 접근성 마크업, `defer` 스크립트 연결
- `css/style.css`: `:root`·`[data-theme="dark"]` CSS 변수, 모바일 퍼스트(`768px`, `1024px`) 반응형 레이아웃, Flexbox/Grid 및 전환 효과
- `js/main.js`: `appState` 상태 관리, `render*` 함수, 이벤트 리스너 등록, 폼 검증, `fetch` 기반 GitHub 저장소 조회 및 필터링
- `images/`: 프로필 등 정적 이미지 리소스

## 사용 기술 및 설계 이유

### HTML5 (시맨틱 마크업 & 접근성)
- 의미 있는 구조와 접근성(`alt`, `label` `for-id` 매칭, `aria-live`, `aria-expanded`, `aria-pressed`)을 적용했습니다.

| 태그 | 역할 | 포트폴리오 적용 영역 |
| :--- | :--- | :--- |
| `<header>` | 상단 영역 및 내비게이션 래퍼 | 로고, 햄버거 버튼, 다크 모드 토글 |
| `<nav>` | 주요 이동 링크 모음 | 섹션 앵커 메뉴, 푸터 소셜 링크 |
| `<main>` | 문서의 핵심 콘텐츠 | Hero, About, Skills, Projects, Contact |
| `<section>` | 주제별 구역 구분 | 각 포트폴리오 섹션 |
| `<article>` | 독립·반복 가능한 단위 | 프로젝트 카드, 스킬 카드, 소개 본문 |
| `<footer>` | 저작권 및 부가 정보 | 카피라이트 및 링크 |

### CSS3 (모바일 퍼스트, 변수, Flexbox & Grid)
- **모바일 퍼스트(`768px`, `1024px`)**: 작은 화면 기준 스타일을 기본값으로 두고 `min-width` 미디어 쿼리로 확장합니다. 콘텐츠 우선순위를 먼저 잡고, 불필요한 스타일 덮어쓰기(`override`)를 줄이며, 모바일 진입점과 성능을 고려하기 위해 선택했습니다.
- **CSS 변수 범위**: `:root`와 `[data-theme="dark"]`로 색상, 그림자, 반경, 폰트(`--font-sans`), 전환 속도를 통일해 테마 전환 시 일관성을 유지합니다.
- **Flexbox vs Grid 선택 기준**:
  - **Flexbox(1차원 축 정렬)**: 내비게이션 바(`.navbar`), 버튼 그룹, 모바일 메뉴처럼 한 축을 따라 정렬하고 간격을 맞출 때 사용했습니다.
  - **Grid(2차원 격자 + `auto-fit`/`minmax`)**: Skills·Projects 카드처럼 화면 폭에 따라 열 수가 자동으로 조절되는 격자 배치가 필요할 때 사용했습니다.

### JavaScript (ES6+, 상태 기반 렌더링, 이벤트 & 비동기)
- **중앙 상태 관리(`appState`)**: 테마, 메뉴, 스크롤 UI, 폼 에러/제출 여부, GitHub API 상태(`idle` / `loading` / `success` / `empty` / `error`), 저장소 목록을 한 객체에서 관리해 DOM과 상태가 어긋나는 문제를 줄입니다.
- **테마 적용 방식**: `localStorage`의 `theme` 값으로 초기 상태를 복원한 뒤, `renderTheme()`에서 `data-theme` 속성과 테마 클래스 토글을 함께 동기화해 새로고침 후에도 유지합니다.
- **상태 → 렌더 연결**:
  - 테마 토글 `click` → `appState.isDark` 변경 → `renderTheme()`
  - 햄버거 `click` / 링크 이동 → `appState.isMenuOpen` 변경 → `renderMenu()`
  - `scroll` → `appState.isScrolledHeader`, `appState.isScrollTopVisible` 변경 → `renderScrollUI()`
  - 폼 `input`·`submit` → `appState.formErrors`, `appState.isFormSubmitted` 갱신 → `renderFormErrors()`
  - API 호출 → `appState.projectsStatus`, `appState.repos` 변경 → `renderProjects()`
- **`addEventListener` 선택 이유**: HTML `onclick` 대신 사용해 마크업과 로직을 분리하고, 핸들러 관리·중복 제어·유지보수성을 높이며 목록 확장 시 이벤트 위임으로 전환하기 쉽게 했습니다.
- **배열 메서드(`filter` / `map` / `forEach`)**: 렌더링 직전 `filter` 단계로 노출 대상 저장소를 걸러낸 뒤, `map`으로 카드 마크업을 생성하고 `forEach`로 노드 목록을 순회합니다.
- **비동기 처리(`fetch`, `async/await`, `try/catch`)**: `idle → loading → (success | empty | error)` 순서로 상태를 전환하며, `!response.ok`(403 레이트 리밋 포함) 및 네트워크 예외 시 에러 UI와 재시도 버튼을 제공합니다.

## 동작 기준값
- 헤더 스크롤 스타일 변경 기준: `window.scrollY >= 60`
- 스크롤 탑 버튼 표시 기준: `window.scrollY >= 300`
- 섹션 등장 애니메이션(`IntersectionObserver`) 임계값: `threshold: 0.2`

## 스크린샷
<<<<<<< HEAD
- 데스크톱 화면: ![데스크톱 화면](./docs/desktop.png)
- 모바일 화면: ![모바일 화면](./docs/mobile.png)
- 다크 모드 화면: ![다크 모드 화면](./docs/dark.png)
=======

- 데스크톱 화면: ![데스크톱 화면](./docs/desktop.png)
- 모바일 화면: ![모바일 화면](./docs/mobile.png)
- 다크 모드 화면: ![다크 모드 화면](./docs/dark.png)
>>>>>>> 75567674a1347474f4b178cd7e648b7160c0482f
