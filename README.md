# K-pop 통합 득표수 집계기

아이돌챔프, 마이원픽, 유픽 투표 스크린샷을 업로드하면 AI가 득표수를 자동 분석해 합산 순위를 보여줍니다.

## 기술 스택
- Next.js 14
- Google Gemini 1.5 Flash API (무료 티어)

## 로컬 실행

### 1. Gemini API 키 발급
1. [Google AI Studio](https://aistudio.google.com/app/apikey) 접속
2. **Create API key** 클릭
3. 발급된 키 복사

### 2. 환경변수 설정
```bash
cp .env.local.example .env.local
```
`.env.local` 파일을 열어 `GEMINI_API_KEY=` 뒤에 발급받은 키 붙여넣기

### 3. 실행
```bash
npm install
npm run dev
```
브라우저에서 http://localhost:3000 접속

---

## Vercel 배포

### 1. GitHub에 업로드
```bash
git init
git add .
git commit -m "first commit"
git remote add origin https://github.com/유저명/레포이름.git
git push -u origin main
```

### 2. Vercel 연동
1. [vercel.com](https://vercel.com) 접속 → GitHub 로그인
2. **Add New Project** → GitHub 레포 선택
3. **Environment Variables** 탭에서 추가:
   - Key: `GEMINI_API_KEY`
   - Value: 발급받은 Gemini API 키
4. **Deploy** 클릭

배포 완료 후 `https://프로젝트명.vercel.app` 으로 접속 가능

---

## Gemini 무료 티어 한도
- 분당 15회 요청
- 하루 1,500회 요청
- 완전 무료 (카드 등록 불필요)
