import { useMemo, useState } from 'react';
import { playChimeSound, playDrumSound } from './utils/audio';

const PROFILE_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/AEtjO1XgSEFrlCUkiaiTraJ8c7Jjm9Op1lRulqvpRTku-Mhh-tJ1rGRa3IKUFSkbGEUDzlxd6b_LOJ-IQ9jnSi1m0PGPxszMzzVrbKVssDGptVw3jfuMDAuTLnV1O_Cfu1Yq_LoLyiyfpwUF8zZSihEvZXh0HDXmZbpR4__hAMG0i8NVZTkVH3RA7usWApaByEVeW7C-XYZx1fbj5-qZ7roX4DNhUD5oDkjOmnK1mhNMlX0jtECO51nnU_6q8g';

const HERO_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCzzx7CTSfZcqiGgwEXDq94omlpRXNnBrLUvrbcWP6ZZ0sCDzKEfNIbr3QH2tTDsMHh0zDAN2WQFGiT_I582Qga5JL6yqJpzMDRnsoOpkKpt7WsoBeJOLMw4oPxQuKi-Kv7nS0aloUsxi_gGcfZw0lmjK2TJYe84-lNWUdU7rc9_5sn8xj1PH1Ip_th63bibnu2NcMwauH41qGwph1Pqzl5fuI0T2Y_9S1jH6PuCBdJR49ZLE-F54E';

interface QuizOption {
  id: number;
  kanji: string;
  label: string;
  isCorrect: boolean;
}

const QUIZ_OPTIONS: QuizOption[] = [
  { id: 1, kanji: '壱', label: '594 メートル', isCorrect: false },
  { id: 2, kanji: '弐', label: '634 メートル (むさし)', isCorrect: true },
  { id: 3, kanji: '参', label: '680 メートル', isCorrect: false },
  { id: 4, kanji: '四', label: '700 メートル', isCorrect: false },
];

const CONFETTI_COLORS = ['#b02e1d', '#ff6750', '#081534', '#c89b3c', '#ffffff'];

export default function App() {
  const [selectedOptionId, setSelectedOptionId] = useState<number>(2);
  const [remainingAttempts, setRemainingAttempts] = useState<number>(3);
  const [isStamped, setIsStamped] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [confettiSeed, setConfettiSeed] = useState<number>(0);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const selectedOption = QUIZ_OPTIONS.find((opt) => opt.id === selectedOptionId) ?? QUIZ_OPTIONS[1];
  const isCorrectSelection = selectedOption.isCorrect;

  const particles = useMemo(() => {
    if (confettiSeed === 0) return [];
    return Array.from({ length: 42 }, (_, idx) => {
      const color = CONFETTI_COLORS[(idx * 3 + confettiSeed) % CONFETTI_COLORS.length];
      const size = 7 + ((idx * 5) % 8);
      const left = ((idx * 17 + confettiSeed * 7) % 100);
      const animDuration = (1.2 + ((idx * 7) % 15) / 10).toFixed(2);
      const delay = (((idx * 3) % 4) / 10).toFixed(2);
      const rotation = (idx * 43) % 360;
      return { id: `${confettiSeed}-${idx}`, color, size, left, animDuration, delay, rotation };
    });
  }, [confettiSeed]);

  const handleSelectOption = (id: number) => {
    setSelectedOptionId(id);
    setFeedbackNotice(null);
  };

  const handleVerifyAndStamp = () => {
    if (selectedOptionId === 2) {
      setFeedbackNotice(null);
      playDrumSound();
      window.setTimeout(playChimeSound, 180);
      setConfettiSeed((prev) => prev + 1);
      setIsStamped(true);

      window.setTimeout(() => {
        setIsModalOpen(true);
      }, 500);
    } else {
      playDrumSound();
      setRemainingAttempts((prev) => Math.max(0, prev - 1));
      setFeedbackNotice(
        '残念、不正解です！スカイツリーの高さの語呂合わせをもう一度考えてみましょう。(30秒間の待機中)'
      );
    }
  };

  const handleCloseCelebrationModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/85 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(30,42,74,0.04)]">
        <div className="h-16 px-margin flex items-center justify-between gap-space-sm max-w-[480px] mx-auto">
          <div className="flex items-center gap-space-xs">
            <button
              aria-label="戻る"
              className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-primary hover:bg-surface-container active:scale-95 transition-all cursor-pointer"
              onClick={() => window.history.back()}
              type="button"
            >
              <span className="material-symbols-outlined text-[24px]">arrow_back</span>
            </button>
            <h1 className="font-headline-sm text-headline-sm text-primary font-bold tracking-tight truncate">
              Checkin Active
            </h1>
          </div>
          <div className="flex items-center gap-space-xs">
            <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-medium">
              下町めぐり
            </span>
            <img
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover shadow-[0_1px_4px_rgba(30,42,74,0.1)]"
              referrerPolicy="no-referrer"
              src={PROFILE_IMAGE_URL}
            />
          </div>
        </div>
      </header>

      <main className="flex flex-col relative w-full pt-16 bg-surface max-w-[480px] mx-auto min-h-screen">
        <div className="flex flex-col w-full pb-10">
          {/* Status Tracker Banner */}
          <section className="px-margin pt-space-sm pb-space-xs">
            <div className="bg-surface-container-low rounded-xl p-space-md shadow-sm">
              <div className="flex items-center justify-between mb-space-xs">
                <div className="flex items-center gap-space-xs">
                  <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-primary-container text-on-primary font-bold">
                    第七景
                  </span>
                  <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-semibold">
                    ご当地クイズ認証
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-surface-container-lowest px-2.5 py-1 rounded-full shadow-sm">
                  <span className="inline-block w-2 h-2 rounded-full bg-secondary-container animate-ping"></span>
                  <span className="font-label-sm text-label-sm text-secondary font-bold">
                    GPS 12m (圏内)
                  </span>
                </div>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-primary font-bold tracking-tight">
                東京スカイツリー ソラマチひろば
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[15px] text-outline">
                  location_on
                </span>
                東京都墨田区押上1-1-2 (東武・メトロ押上駅直結)
              </p>
            </div>
          </section>

          {/* Visual Hero Card */}
          <section className="px-margin py-space-xs">
            <div className="relative overflow-hidden rounded-xl bg-surface-container shadow-md">
              <img
                alt="Tokyo Skytree soaring elegantly into a bright azure summer sky viewed from Solamachi square plaza, with modern Edo-Tokyo glass architecture, pristine sunlight reflections, subtle traditional geometric lattice motifs along the courtyard edge, clean and vibrant editorial photography."
                className="w-full h-44 object-cover"
                referrerPolicy="no-referrer"
                src={HERO_IMAGE_URL}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent"></div>
              <div className="absolute top-3 left-3 bg-surface/90 backdrop-blur-md px-2.5 py-1 rounded shadow-sm">
                <span className="font-label-sm text-label-sm text-secondary font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">military_tech</span>
                  難関 ★★★
                </span>
              </div>
              <div className="absolute bottom-3 left-3 right-3 text-on-primary">
                <p className="font-headline-sm text-headline-sm text-white font-bold leading-snug drop-shadow-sm">
                  ソラマチひろばに到着！
                </p>
                <p className="font-body-sm text-body-sm text-surface-container-highest line-clamp-1 opacity-90">
                  歴史と電波塔の融合。クイズに正解して特別御朱印を押印しよう。
                </p>
              </div>
            </div>
          </section>

          {/* Security & Fair Play Badge Strip */}
          <section className="px-margin py-space-xs">
            <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-surface-container-low/60 border border-outline-variant/30 text-on-surface-variant">
              <div className="flex items-center gap-2 min-w-0">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant tracking-wide truncate flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px] text-outline">lock</span>
                  バックグラウンド位置照合・安全保護稼働中
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0 font-label-sm text-label-sm text-on-surface-variant">
                <span className="opacity-75">本日残り</span>
                <span className="font-bold text-primary text-[12px]" id="attempt-counter">
                  {remainingAttempts}
                </span>
                <span>回</span>
              </div>
            </div>
          </section>

          {/* Interactive Quiz Module */}
          <section className="px-margin py-space-xs">
            <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-md">
              {/* Quiz Header */}
              <div className="flex items-center gap-2 mb-space-sm">
                <span className="font-label-sm text-label-sm px-2.5 py-1 rounded bg-secondary text-on-secondary font-bold tracking-wider">
                  第七景・認定設問
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  制限時間なし
                </span>
              </div>

              {/* Question */}
              <h3 className="font-headline-sm text-headline-sm text-primary font-bold leading-relaxed mb-space-md">
                「東京スカイツリーの最高到達点の高さは、かつての武蔵国（むさしのくに）にちなんで何メートルでしょうか？」
              </h3>

              {/* Options */}
              <div className="flex flex-col gap-space-xs" id="quiz-options-group">
                {QUIZ_OPTIONS.map((option) => {
                  const isActive = selectedOptionId === option.id;
                  return (
                    <button
                      key={option.id}
                      id={`option-btn-${option.id}`}
                      type="button"
                      onClick={() => handleSelectOption(option.id)}
                      className={`quiz-btn w-full p-space-sm rounded-lg text-left flex items-center justify-between active:scale-[0.99] transition-all cursor-pointer ${
                        isActive
                          ? 'bg-primary-container text-on-primary shadow-sm'
                          : 'bg-surface-container-low text-on-surface'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-label-md text-label-md w-6 h-6 rounded-full bg-surface-container-highest text-primary font-bold flex items-center justify-center shrink-0">
                          {option.kanji}
                        </span>
                        <span
                          className={`font-body-md text-body-md font-semibold ${
                            isActive ? 'text-on-primary' : 'text-on-surface'
                          }`}
                        >
                          {option.label}
                        </span>
                      </div>
                      <span
                        className={`status-icon material-symbols-outlined text-[20px] opacity-40 ${
                          isActive ? 'text-on-primary' : 'text-outline'
                        }`}
                      >
                        {isActive ? 'radio_button_checked' : 'radio_button_unchecked'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback banner on wrong answer */}
              {feedbackNotice && (
                <div
                  role="alert"
                  className="mt-space-sm p-space-sm rounded-lg bg-error-container text-on-error-container font-body-sm text-body-sm"
                >
                  {feedbackNotice}
                </div>
              )}

              {/* Live Explanation Card (Revealed dynamically) */}
              {isCorrectSelection && (
                <div className="mt-space-sm p-space-sm rounded-lg bg-primary/5" id="explanation-box">
                  <p className="font-label-sm text-label-sm text-primary font-bold flex items-center gap-1 mb-1">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      lightbulb
                    </span>
                    豆知識解説
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    東京スカイツリーの高さ「634m」は、かつて東京・埼玉・神奈川の一部にまたがっていた旧国名「武蔵国（むさしのくに＝6・3・4）」の語呂合わせで世界中の人々に親しまれるよう決定されました。
                  </p>
                </div>
              )}

              {/* Action Button */}
              <div className="mt-space-md">
                <button
                  className="w-full h-13 py-3 px-6 rounded-full bg-secondary text-on-secondary font-headline-sm text-headline-sm font-bold shadow-lg shadow-secondary/30 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
                  id="submit-button"
                  onClick={handleVerifyAndStamp}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[22px]">
                    approval_delegation
                  </span>
                  <span>回答してスタンプGET判定</span>
                </button>
              </div>

              {/* Sound FX and Haptic Test Bar */}
              <div className="mt-space-sm pt-space-xs flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  演出サウンド効果
                </span>
                <div className="flex items-center gap-space-xs">
                  <button
                    className="px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1 active:bg-surface-container-high cursor-pointer"
                    onClick={playDrumSound}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[14px]">music_note</span>
                    和太鼓
                  </button>
                  <button
                    className="px-2.5 py-1 rounded-full bg-surface-container font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1 active:bg-surface-container-high cursor-pointer"
                    onClick={playChimeSound}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      notifications_active
                    </span>
                    拍子木鈴
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Stamp Card Preview Section */}
          <section className="px-margin py-space-xs">
            <div className="bg-surface-container-low rounded-xl p-space-md shadow-sm flex items-center gap-space-md relative overflow-hidden">
              {/* Seal Container */}
              <div
                className="w-20 h-20 rounded-full bg-surface-container-lowest shadow-inner flex items-center justify-center shrink-0 relative"
                id="stamp-target-preview"
              >
                {/* Default watermark silhouette */}
                <div className={`text-center ${isStamped ? 'hidden' : ''}`} id="stamp-ghost">
                  <span className="material-symbols-outlined text-[36px] text-outline-variant">
                    cloud_upload
                  </span>
                  <span className="font-label-sm text-label-sm text-outline-variant block -mt-1 font-bold">
                    未取得
                  </span>
                </div>

                {/* Animated vermilion seal (revealed upon checkin) */}
                <div
                  className={`${
                    isStamped ? 'flex' : 'hidden'
                  } absolute inset-0 rounded-full bg-secondary text-on-secondary flex-col items-center justify-center shadow-md rotate-[-6deg]`}
                  id="stamp-imprinted"
                >
                  <span className="font-label-sm text-label-sm font-bold tracking-widest text-[9px]">
                    武蔵國
                  </span>
                  <span className="font-headline-sm text-headline-sm font-black leading-none">
                    展望
                  </span>
                  <span className="font-label-sm text-label-sm text-[8px] font-semibold mt-0.5">
                    墨田押上
                  </span>
                </div>
              </div>

              {/* Stamp Details */}
              <div className="min-w-0">
                <span className="font-label-sm text-label-sm text-secondary font-bold">
                  獲得対象・御朱印
                </span>
                <h4 className="font-headline-sm text-headline-sm text-primary font-bold truncate">
                  東京スカイツリー 展望印
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[12px] mt-0.5 line-clamp-2">
                  正解すると下町九景デジタルスタンプ帳の第7マス目に永続刻印されます。
                </p>
              </div>
            </div>
          </section>

          {/* Interactive Stamp Celebration Modal */}
          <div
            className={`fixed inset-0 z-50 bg-primary/70 backdrop-blur-md ${
              isModalOpen ? 'flex' : 'hidden'
            } items-center justify-center p-space-md`}
            id="stamp-modal"
          >
            <div className="bg-surface rounded-2xl p-space-lg max-w-sm w-full shadow-2xl flex flex-col items-center text-center transform transition-all animate-in zoom-in-95">
              <div className="w-24 h-24 rounded-full bg-secondary text-on-secondary flex flex-col items-center justify-center shadow-lg mb-space-sm rotate-[-8deg] transform hover:scale-105 transition-all">
                <span className="font-label-sm text-label-sm font-bold tracking-widest text-[10px]">
                  押上記念
                </span>
                <span className="font-display-lg text-[28px] font-black leading-tight">
                  展望印
                </span>
                <span className="font-label-sm text-label-sm text-[9px] font-bold">
                  東京スカイツリー
                </span>
              </div>
              <span className="font-label-sm text-label-sm px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold mb-space-xs">
                第七景 コンプリート！
              </span>
              <h3 className="font-headline-md text-headline-md text-primary font-bold">
                正解＆スタンプ獲得
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs mb-space-md">
                見事「634m (むさし)」を的中させました！下町スタンプ帳の第7景が華麗に押印されました。
              </p>
              <button
                className="w-full py-3 rounded-full bg-primary text-on-primary font-headline-sm text-headline-sm font-bold shadow-md active:scale-95 transition-all cursor-pointer"
                onClick={handleCloseCelebrationModal}
                type="button"
              >
                スタンプ帳を見る
              </button>
            </div>
          </div>

          {/* Confetti Particle Canvas Container */}
          <div
            className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
            id="particle-container"
          >
            {particles.map((p) => (
              <div
                key={p.id}
                style={{
                  position: 'absolute',
                  width: `${p.size}px`,
                  height: `${p.size * 0.8}px`,
                  backgroundColor: p.color,
                  left: `${p.left}%`,
                  top: '-10px',
                  opacity: 0.95,
                  borderRadius: '2px',
                  transform: `rotate(${p.rotation}deg)`,
                  animation: `confettiDrop ${p.animDuration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${p.delay}s forwards`,
                }}
              />
            ))}
          </div>

          {/* Secondary Actions & Navigation Linkage */}
          <section className="px-margin pt-space-md pb-space-lg flex flex-col gap-space-xs">
            <button
              className="w-full h-12 rounded-full bg-surface-container-high text-primary font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 active:bg-surface-container-highest transition-colors cursor-pointer"
              onClick={() => window.history.back()}
              type="button"
            >
              <span className="material-symbols-outlined text-[20px]">map</span>
              <span>ラリーマップへ戻る</span>
            </button>
            <div className="text-center mt-space-xs">
              <a
                className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary font-semibold underline underline-offset-4 inline-flex items-center gap-1"
                href="#stamp-target-preview"
              >
                <span className="material-symbols-outlined text-[15px]">auto_stories</span>
                9マス下町御朱印帳の現在状況を確認
              </a>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
