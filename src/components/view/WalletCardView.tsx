import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { CardIcon } from "../../assets/icons";
import campusImage from "../../assets/images/campus.png";
import profilePlaceholder from "../../assets/images/profilePic.png";
import srmLogo from "../../assets/images/SRM_LOGO.png";
import type { RootState } from "../../redux/store";
import { useNavigate } from "react-router-dom";
import {
  getStudentDetailRecord,
  getStudentImageSource,
} from "../../utils/studentDetail";

type WalletDeckCard = {
  id: string;
  title: string;
  content: React.ReactNode;
};

type DragState = {
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
};

const initialDrag: DragState = {
  startX: 0,
  startY: 0,
  x: 0,
  y: 0,
  isDragging: false,
};

function WalletCardView() {
  const {
    student_id,
    first_name,
    last_name,
    photo,
    student_Detail,
    studentDetailWithCredentialResponse,
  } = useSelector((state: RootState) => state.authSlice);
  const endpointStudent = getStudentDetailRecord(
    studentDetailWithCredentialResponse,
  );
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [drag, setDrag] = useState<DragState>(initialDrag);

  const studentName =
    endpointStudent?.student_name ||
    [endpointStudent?.first_name, endpointStudent?.last_name]
      .filter(Boolean)
      .join(" ") ||
    [student_Detail?.given_name, student_Detail?.family_name]
      .filter(Boolean)
      .join(" ") ||
    `${first_name ?? ""} ${last_name ?? ""}`.trim() ||
    "Student";
  const studentId =
    endpointStudent?.student_ref_id ||
    endpointStudent?.enrollment_no ||
    endpointStudent?.student_digital_id ||
    endpointStudent?.student_id?.toString() ||
    student_Detail?.student_id ||
    student_id ||
    "-:-";
  const profileImage =
    getStudentImageSource(
      endpointStudent?.photo_base64 ||
        endpointStudent?.photo ||
        student_Detail?.portrait ||
        photo,
    ) || profilePlaceholder;

  const cards: WalletDeckCard[] = useMemo(
    () => [
      {
        id: "student",
        title: "Student Card",
        content: (
          <section className="relative h-full overflow-hidden rounded-[12px] bg-[#11147f] text-white shadow-[0_12px_22px_rgba(9,30,66,0.18)]">
            <img
              src={campusImage}
              alt=""
              className="absolute inset-y-0 left-0 h-full w-[88px] object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,74,97,0.28)_0%,rgba(15,25,118,0.93)_29%,rgba(16,18,119,0.99)_100%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_28%,rgba(90,98,214,0.36),transparent_35%)]" />

            <div className="relative z-10 flex h-full">
              <div className="w-[98px] pt-[18px] pl-[24px]">
                <img
                  src={profileImage}
                  alt="Student"
                  className="h-[62px] w-[58px] rounded-[8px] border-2 border-white/90 object-cover shadow-[0_8px_14px_rgba(0,0,0,0.2)]"
                />
              </div>

              <div className="flex flex-1 flex-col px-4 pt-6 pb-4">
                <h3 className="text-[14px] font-semibold leading-none tracking-wide">
                  {studentName.toUpperCase()}
                </h3>
                <p className="mt-2 text-[11px] leading-none text-white/60">
                  Student
                </p>
                <p className="mt-1.5 text-[11px] leading-none text-white/60">
                  {studentId}
                </p>

                <div className="mt-auto flex items-end justify-between">
                  <div>
                    <p className="text-[9px] font-medium uppercase tracking-wide text-white/48">
                      Dining
                    </p>
                    <p className="mt-1 text-[13px] font-semibold leading-none">
                      ₹1200
                    </p>
                  </div>
                  <img src={srmLogo} alt="SRM" className="w-[72px]" />
                </div>
              </div>
            </div>
          </section>
        ),
      },
      {
        id: "pharmacy",
        title: "Pharmacy Card",
        content: (
          <section className="relative flex h-full flex-col overflow-hidden rounded-[12px] bg-[#118da0] px-5 py-5 text-white shadow-[0_12px_22px_rgba(9,30,66,0.16)]">
            <div className="absolute left-[38%] top-5 h-[118px] w-[88px] rounded-[50%] bg-white/16 blur-[0.2px]" />
            <div className="relative z-10 flex justify-end text-[13px] font-semibold uppercase tracking-wide">
              Pharmacy Card
            </div>
            <div className="relative z-10 mt-8">
              <p className="text-[13px] font-semibold uppercase tracking-wide">
                Health
              </p>
              <p className="mt-1 text-[15px] font-medium tracking-[1px]">
                1234 5678 9123 4567
              </p>
            </div>
            <div className="relative z-10 mt-auto flex justify-between pr-2 text-[10px] uppercase text-white/70">
              <div>
                <p>Valid From</p>
                <p className="mt-1 font-semibold text-white">11/24</p>
              </div>
              <div>
                <p>Valid Upto</p>
                <p className="mt-1 font-semibold text-white">11/29</p>
              </div>
              <div className="self-end text-right text-[15px] font-bold leading-none">
                Apollo
              </div>
            </div>
          </section>
        ),
      },
      {
        id: "travel",
        title: "Travel Card",
        content: (
          <section className="relative h-full overflow-hidden rounded-[12px] bg-[#1d9ed0] text-white shadow-[0_12px_22px_rgba(9,30,66,0.16)]">
            <img
              src={campusImage}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-65"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(24,131,170,0.9),rgba(50,158,205,0.45))]" />
            <div className="relative z-10 flex h-full flex-col px-5 py-5">
              <div className="flex items-start justify-between">
                <p className="text-[13px] font-semibold uppercase tracking-wide">
                  {studentName.toUpperCase()}
                </p>
                <p className="font-serif text-[16px] font-semibold">
                  Travel Card
                </p>
              </div>
              <p className="mt-auto text-[13px] font-semibold uppercase tracking-wide">
                Metro
              </p>
            </div>
          </section>
        ),
      },
      {
        id: "prime",
        title: "Prime Card",
        content: (
          <section className="relative h-full overflow-hidden rounded-[12px] bg-[linear-gradient(180deg,#555,#2d2d2d)] px-6 py-5 text-white shadow-[0_12px_22px_rgba(9,30,66,0.16)]">
            <div className="absolute inset-0 opacity-20 [background:repeating-linear-gradient(0deg,rgba(255,255,255,0.18)_0px,rgba(255,255,255,0.18)_1px,transparent_1px,transparent_4px)]" />
            <p className="relative text-right text-[17px] font-bold leading-none">
              amazon<span className="font-normal">Prime</span>
            </p>
            <div className="relative mt-8 h-[22px] w-[32px] rounded-[4px] bg-[linear-gradient(135deg,#a87932,#f4d98b,#8d6125)]" />
            <div className="relative mt-auto flex items-end justify-between">
              <p className="text-[13px] font-medium tracking-wide">
                {studentName.toUpperCase()}
              </p>
              <p className="text-[26px] font-bold italic leading-none">VISA</p>
            </div>
          </section>
        ),
      },
      {
        id: "sbi",
        title: "SBI Card",
        content: (
          <section className="relative h-full overflow-hidden rounded-[12px] bg-[#075092] px-5 py-5 text-white shadow-[0_12px_22px_rgba(9,30,66,0.16)]">
            <div className="absolute inset-0 opacity-20 [background:radial-gradient(circle_at_20px_20px,rgba(255,255,255,0.7)_1px,transparent_2px)] [background-size:28px_28px]" />
            <div className="relative flex justify-between">
              <p className="text-[13px] font-semibold uppercase tracking-[2px]">
                Platinum
              </p>
              <p className="text-[15px] font-bold">SBI Card</p>
            </div>
            <CardIcon
              className="relative mt-8"
              color="#f8d77a"
              width={28}
              height={22}
            />
            <p className="relative mt-3 text-[15px] font-medium tracking-[1.5px]">
              1234 5678 9123 4567
            </p>
            <div className="relative mt-auto flex items-end justify-between">
              <p className="text-[12px] font-medium tracking-wide">
                {studentName.toUpperCase()}
              </p>
              <div className="text-right text-[9px] uppercase text-white/70">
                <p>Valid Thru</p>
                <p className="text-[12px] font-semibold text-white">11/28</p>
              </div>
            </div>
          </section>
        ),
      },
    ],
    [profileImage, studentId, studentName],
  );

  const orderedCards = cards.map(
    (_, index) => cards[(activeIndex + index) % cards.length],
  );

  const moveToNextCard = () => {
    setActiveIndex((current) => (current + 1) % cards.length);
    setDrag(initialDrag);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({
      startX: event.clientX,
      startY: event.clientY,
      x: 0,
      y: 0,
      isDragging: true,
    });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.isDragging) return;

    setDrag((current) => ({
      ...current,
      x: event.clientX - current.startX,
      y: event.clientY - current.startY,
    }));
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.isDragging) return;

    event.currentTarget.releasePointerCapture(event.pointerId);

    if (Math.abs(drag.x) > 70 || Math.abs(drag.y) > 58) {
      moveToNextCard();
      return;
    }

    setDrag(initialDrag);
  };

  return (
    <div className=" w-full min-w-0">
      <div className="relative h-[166px] w-full max-w-[310px] select-none sm:max-w-[330px]">
        {orderedCards.map((card, index) => {
          const isTopCard = index === 0;
          const visibleIndex = Math.min(index, cards.length - 1);
          const transform = isTopCard
            ? `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 18}deg)`
            : `translateX(${visibleIndex * 44}px)`;

          return (
            <div
              key={card.id}
              aria-label={card.title}
              onClick={() => navigate("/student/dashboard/wallet")}
              onPointerDown={isTopCard ? handlePointerDown : undefined}
              onPointerMove={isTopCard ? handlePointerMove : undefined}
              onPointerUp={isTopCard ? handlePointerUp : undefined}
              onPointerCancel={
                isTopCard ? () => setDrag(initialDrag) : undefined
              }
              className={`absolute inset-x-0 top-0 h-[148px] touch-none ${
                isTopCard
                  ? "cursor-grab active:cursor-grabbing"
                  : "pointer-events-none"
              }`}
              style={{
                zIndex: cards.length - index,
                opacity: 1,
                transform,
                transformOrigin: "center bottom",
                transition:
                  drag.isDragging && isTopCard
                    ? "none"
                    : "transform 220ms ease, opacity 220ms ease",
              }}
            >
              {card.content}
            </div>
          );
        })}
      </div>

      {/* <div className="mt-2 flex items-center justify-center gap-1.5">
        {cards.map((card, index) => (
          <span
            key={card.id}
            className={`h-1.5 rounded-full transition-all ${
              index === activeIndex ? "w-5 bg-[#1857D6]" : "w-1.5 bg-[#D4DAE6]"
            }`}
          />
        ))}
      </div> */}
    </div>
  );
}

export default WalletCardView;
