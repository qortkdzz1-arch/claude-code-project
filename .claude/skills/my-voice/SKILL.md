---
name: my-voice
description: 채널 주인(사용자) 본인 목소리로 영상 내레이션 만들기. 목소리 샘플 저장·복제(zero-shot voice cloning)·쇼츠/롱폼 파이프라인 연결. "내 목소리로", "내 목소리 저장", "내 목소리 나레이션" 요청이나, 영상 내레이션을 만들 때 voice/me/reference.wav가 있으면 사용.
---

# 내 목소리 내레이션

사용자가 허락함: 영상 내레이션을 사용자 본인 목소리(복제)로 만들어도 된다. edge-tts(InJoon/SunHi) 대신 쓸 수 있는 선택지다.

## 0. 목소리 샘플 (한 번만)
- 파일: `voice/me/reference.wav` — 본인이 **10~20초** 또박또박 읽은 녹음. 조용한 방, 배경음·음악 없음, 한 사람만.
  - 대본 예: "안녕하세요, 만약연구소입니다. 오늘은 우리가 매일 보지만 한 번도 궁금해하지 않았던 질문을 하나 가져왔어요. 끝까지 보시면 생각이 조금 달라질 거예요."
  - 휴대폰 녹음이나 **동영상(mp4)** 을 받아도 된다. 소리만 뽑아서 정리한다 (2026-12-26 실제로 한 순서):
  1. `ffmpeg -i in.mp4 -vn -ac 1 -ar 24000 raw.wav`
  2. `showspectrumpic`으로 스펙트로그램을 그려서 말하는 구간(줄무늬가 보이는 곳)의 시간을 찾는다. 휴대폰 녹음은 60Hz 아래 웅웅거림이 깔려서 silencedetect가 잘 안 먹는다.
  3. 말하는 구간만 `atrim`으로 잘라 `highpass=f=80,afftdn=nf=-25:nr=18` 후 0.25초 쉼으로 이어 붙이고 `loudnorm=I=-18`.
  4. **자연스럽게 말한 문장을 맨 앞에** 둔다. 모델은 앞쪽 약 10초만 참고한다 (가나다·애국가 읽기보다 평소 말투가 앞에 와야 닮는다).
  5. faster-whisper로 받아적어서 본인 목소리가 맞는지, 다른 사람 목소리가 섞이지 않았는지 확인한다.
- **절대 git에 올리지 않는다.** 이 저장소는 공개라서, 올리면 누구나 사용자 목소리를 복제할 수 있다. `voice/`는 `.gitignore`에 있다.
- 클라우드 세션은 끝나면 파일이 사라진다. 원본은 사용자의 구글 드라이브 등 비공개 장소에 두고, 새 세션에서 다시 받아 `voice/me/`에 넣는다 (구글 드라이브 커넥터가 있으면 그걸로 내려받는다).

## 1. 준비 (세션마다)
- 허용 주소 (환경 `claude-code-project`에 저장됨): `huggingface.co`, `us.aws.cdn.hf.co`(모델 파일), `download.pytorch.org`, `download-r2.pytorch.org`(CPU용 PyTorch). Hugging Face의 xet 서버는 막혀 있으니 `HF_HUB_DISABLE_XET=1` (스크립트가 자동으로 설정).
- `--extra-index-url` 없이 설치하면 PyPI에서 수 GB짜리 GPU용 PyTorch를 받으니 꼭 붙인다.
- 설치: `pip install chatterbox-tts faster-whisper --extra-index-url https://download.pytorch.org/whl/cpu`
  - 엔진: Chatterbox Multilingual (MIT 라이선스, 한국어 지원, 수익 창출 채널에 써도 됨). XTTS·Fish Speech 류는 비상업 라이선스라 쓰지 않는다.
- 시험: `python3 tools/myvoice_tts.py "테스트 문장입니다." /tmp/t.wav` → 사용자에게 들려주고 닮았는지 확인받는다.

## 2. 내레이션 만들기
- 함수: `tools/myvoice_tts.py`의 `synth(text, out_wav)` → `[[start, end, word], ...]`. edge-tts의 WordBoundary 자리를 그대로 대신한다 (자막 타이밍은 faster-whisper로 잡아 대본 단어에 맞춤).
- Remotion 쇼츠 (자연스러운 버전, 기본): 먼저 문장마다 3번 만들어 제일 좋은 것을 고른다.
  `python3 tools/myvoice_fill.py <script.json> voice/me/<build> --takes 3 --tempo 1.1 --keys 석빙고=석삥고 서빙고`
  → `<build>`를 `public/<name>/`에 복사 → `PACING=0.06,0.12,0.1,0.45 python3 scripts/prep_short.py <script.json> public/<name> me`
  - 훅·반전은 감정을 더 넣고(0.65) 설명은 차분하게(0.5), 10% 빠르게(음높이 그대로), 문장 사이 공백을 줄인다.
  - 2026-12-26 석빙고 쇼츠: 5.9→6.7음절/초, 문장 사이 공백 5.4→4.4초, 37.8→36.6초. 사용자가 "자연스럽다"고 한 방향.
- 빠른 버전: `python3 scripts/prep_short.py <script.json> public/<name> me` — 한 번씩만 만든다.
- CPU에서 문장 하나에 수십 초 걸린다. 장면별로 캐시되니(`tts_cache.json`) 바뀐 문장만 다시 만든다.
- 느낌 조절: `MYVOICE_EXAGGERATION`(감정, 기본 0.5, 훅은 0.6~0.7), `MYVOICE_CFG`(낮추면 차분·느림, 수면 영상은 0.3).

## 3. 품질 확인
- 전체 내레이션을 faster-whisper로 받아적어 대본과 비교한다. small 모델은 맞춤법을 자주 틀리게 적으니(기발하→기바라) 그건 무시하고, **핵심 단어**(제목·반전에 나오는 고유명사)만 엄격하게 본다.
- 핵심 단어가 틀리게 들리면 그 문장만 다시 만든다. 매번 결과가 달라서 2~4번 안에 대개 맞는다. 계속 틀리면 **발음대로 적어서** 읽힌다 (석빙고 → "석삥고"). 자막은 원래 대본 글자를 쓴다.
- 문장 끝에 1~3초 숨소리·잡음이 붙는 버릇이 있다. `synth()`가 마지막 단어 0.18초 뒤에서 자른다. 안 자르면 쇼츠가 10초 넘게 길어진다.
- 내 목소리는 edge-tts보다 조금 느리다. 같은 대본도 1~2초 길어질 수 있으니 40초에 바짝 붙은 대본은 미리 줄인다.
- 숫자·영어는 한글로 풀어 쓴 대본이 더 잘 읽힌다 ("12척" → "열두 척").
- Chatterbox는 들리지 않는 워터마크(PerthNet)를 소리에 넣는다. AI 공개를 "예"로 하는 이유와 같은 맥락이다.

## 4. 결과물 보관
- 내 목소리로 만든 **영상과 내레이션 파일(mp3, mix.wav)도 git에 올리지 않는다.** 그것만으로도 목소리를 복제할 수 있다. `voice/me/` 아래(예: `voice/me/ice_build/`, `voice/me/<제목>_내목소리.mp4`)에 두고 사용자에게 파일로 직접 보낸다.
- 렌더링할 때는 `voice/me/<build>/`를 `remotion_iflab/public/<name>/`에 복사해서 렌더링하고, 끝나면 저장소 쪽 파일을 원래(edge-tts) 버전으로 되돌린다.

## 5. 목소리 여러 개
- 목소리마다 폴더를 따로 둔다: `voice/me/`(사용자 본인), `voice/<이름>/`(다른 사람). 모두 `voice/` 아래라 git에 안 올라간다.
- 다른 목소리로 만들 때: `MYVOICE_REF=voice/<이름>/reference.wav python3 scripts/prep_short.py <script.json> public/<name> me`
- 결과물도 그 사람 폴더에 둔다 (`voice/<이름>/<build>/`, `voice/<이름>/<제목>_<이름>목소리.mp4`).
- 목소리가 누구 것인지 헷갈리면 높이(F0)를 비교한다. 사용자 본인은 약 110Hz다.

## 6. 지킬 것
- 사용자 본인 목소리는 복제해도 된다.
- 다른 사람 목소리는 **그 사람 본인이 복제·유튜브 공개에 동의했다고 사용자가 확인해 준 경우에만** 복제한다. 확인 전에는 샘플 정리 같은 준비만 하고 묻는다. 유명인·공인 목소리는 동의 여부와 상관없이 만들지 않는다.
- 다른 사람의 실명은 공개 저장소(스킬, 커밋, README)에 쓰지 않는다. 폴더 이름만 쓴다.
- 유튜브 업로드 때 AI 공개는 "예" (합성 음성).
