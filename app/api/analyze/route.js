export async function POST(request) {
  try {
    const { base64, appName } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "GEMINI_API_KEY가 설정되지 않았습니다." }, { status: 500 });
    }

    const body = {
      contents: [
        {
          parts: [
            {
              inline_data: {
                mime_type: "image/jpeg",
                data: base64,
              },
            },
            {
              text: `이것은 ${appName} 앱의 투표 순위 스크린샷입니다. 이미지에서 후보자(아이돌/가수) 이름과 득표수를 모두 추출해주세요.
반드시 아래 JSON 형식만 출력하세요. 다른 텍스트나 마크다운 없이 순수 JSON만:
{"candidates":[{"name":"후보자명","votes":숫자},{"name":"후보자명","votes":숫자}]}
규칙:
- 득표수가 K 단위면 1000을 곱하세요 (예: 12.5K → 12500)
- 만 단위면 10000을 곱하세요 (예: 3.2만 → 32000)
- 쉼표 제거 후 순수 정수로 입력 (예: 1,234 → 1234)
- 숫자가 불명확하면 0으로 입력`,
            },
          ],
        },
      ],
    };

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      return Response.json({ error: "Gemini API 오류: " + err }, { status: 500 });
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const clean = text.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch {
      return Response.json({ error: "응답 파싱 실패: " + text }, { status: 500 });
    }

    return Response.json({ candidates: parsed.candidates || [] });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
