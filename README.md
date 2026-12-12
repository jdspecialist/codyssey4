# codyssey4
나를 소개하는 웹페이지 처음부터 만들기

# 포트폴리오 웹사이트

순수 HTML, CSS, JavaScript만으로 구현한 반응형 개인 포트폴리오 웹사이트입니다. 상태 기반 렌더링, `localStorage` 다크 모드, `IntersectionObserver`, Contact 폼 유효성 검사, GitHub REST API 비동기 연동을 구성했습니다.

## 배포 URL
- Live Demo: `https://jdspecialist.github.io/codyssey4/`

## 사용 기술
- **HTML5**: 시맨틱 마크업, 웹 접근성(`alt`, `label` `for-id` 연결, `aria-*`)
- **CSS3**: 모바일 퍼스트(`768px`, `1024px` 브레이크포인트), CSS 변수 기반 라이트/다크 테마, 네비게이션 Flexbox, Skills/Projects Grid(`auto-fit`, `minmax`), `hover`·`transition`·`box-shadow`
- **JavaScript (ES6+)**: 상태(`appState`) 기반 렌더링, 다크 모드 `localStorage` 저장, 햄버거 메뉴 및 부드러운 스크롤, `IntersectionObserver`(`threshold: 0.2`), 폼 유효성 검사, GitHub API(`fetch`, `async/await`, 로딩/성공/빈 상태/에러 상태)

## 동작 기준값
- 헤더 스크롤 스타일 변경 기준: `window.scrollY >= 60`
- 스크롤 탑 버튼 표시 기준: `window.scrollY >= 300`
- 섹션 등장 애니메이션(`IntersectionObserver`) 임계값: `threshold: 0.2`
