export const metadata = {
  title: "K-pop 통합 득표수 집계",
  description: "아이돌챔프, 마이원픽, 유픽 투표 합산 순위",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&family=Orbitron:wght@700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, padding: 0, background: "#07080F" }}>
        {children}
      </body>
    </html>
  );
}
