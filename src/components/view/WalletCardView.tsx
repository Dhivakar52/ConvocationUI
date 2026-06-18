import { CardIcon } from "../../assets/icons";
import campusImage from "../../assets/images/campus.png";
import profilePic from "../../assets/images/profilePic.png";

const walletTabs = [
  {
    title: "Transport Wallet",
    balance: "850",
    className: "from-[#12b8b3] to-[#087f88]",
  },
  {
    title: "Event Wallet",
    balance: "320 CREDITS",
    className: "from-[#6330a0] to-[#321a7d]",
  },
  {
    title: "Library Wallet",
    balance: "560",
    className: "from-[#ef8425] to-[#a94a13]",
  },
  {
    title: "Campus Wallet",
    balance: "1,650",
    className: "from-[#35a8d7] to-[#0d7194]",
  },
];

const mealBalances = [
  { label: "DINNING", value: "₹1200" },
  { label: "BLOCK MEALS", value: "₹70" },
  { label: "TIGER CLUB", value: "₹2800" },
];

function WalletCardView() {
  return (
    <div className="w-full overflow-x-auto my-4 px-1">
      <div className="flex min-w-[728px] h-[225px]">
        <section className="relative z-10 w-[430px] shrink-0 overflow-hidden rounded-[14px] bg-[#10187a] text-white shadow-[0_14px_28px_rgba(9,30,66,0.22)]">
          <img
            src={campusImage}
            alt=""
            className="absolute inset-y-0 left-0 h-full w-[100px] object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,44,76,0.1)_0%,rgba(13,22,107,0.92)_22%,rgba(20,20,126,0.98)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_35%,rgba(83,92,210,0.28),transparent_34%)]" />

          <div className="relative z-10 flex h-full">
            <div className="w-[138px] pt-[25px] pl-[44px]">
              <img
                src={profilePic}
                alt="Student"
                className="h-[96px] w-[90px] rounded-[11px] border-2 border-white/90 object-cover shadow-[0_8px_20px_rgba(0,0,0,0.22)]"
              />
            </div>

            <div className="flex flex-1 flex-col px-5 pt-11 pb-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[18px] leading-none font-medium tracking-wide">
                    Nithish Raj
                  </h3>
                  <p className="mt-2 text-[15px] leading-none text-white/48">
                    Student
                  </p>
                  <p className="mt-2 text-[15px] leading-none text-white/48">
                    CT-2026-001
                  </p>
                </div>

                <div className="mt-[-2px] flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-2.5 py-1 text-[16px] leading-none shadow-inner">
                  <span className="h-2 w-2 rounded-full bg-[#56ff62]" />
                  <span>Active</span>
                </div>
              </div>

              <div className=" flex justify-end pr-1">
                <div className="flex items-center gap-1.5 text-white/85 mb-4">
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-white/35 bg-white/15 text-[11px] font-semibold">
                    SR
                  </span>
                  <div>
                    <p className="font-serif text-[31px] leading-[25px] tracking-[2px]">
                      SRM
                    </p>
                    <p className="mt-0.5 text-[5px] uppercase tracking-[0.3px] text-white/75">
                      Institute of Science & Technology
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-auto grid grid-cols-3 gap-5">
                {mealBalances.map((item) => (
                  <div key={item.label}>
                    <p className="text-[10px] leading-none text-white/45">
                      {item.label}
                    </p>
                    <p className="mt-2 text-[17px] leading-none font-medium">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {walletTabs.map((wallet, index) => (
          <section
            key={wallet.title}
            className={`relative -ml-2 h-full w-[70px] shrink-0 overflow-hidden rounded-br-[14px] rounded-tr-[14px] bg-gradient-to-b ${wallet.className} text-white shadow-[-10px_0_22px_rgba(0,0,0,0.2)]`}
            style={{ zIndex: 9 - index }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_38%_21%,rgba(255,255,255,0.24),transparent_34%)]" />
            <div className="absolute left-1/2 top-[23px] grid h-[37px] w-[37px] -translate-x-1/2 place-items-center rounded-full border border-white/45 bg-white/12">
              <CardIcon color="white" width={19} height={18} />
            </div>
            <div className="absolute bottom-[19px] left-1/2 flex -translate-x-1/2 rotate-180 flex-col items-center gap-1.5 [writing-mode:vertical-rl]">
              <p className="text-[14px] leading-none font-light tracking-wide">
                {wallet.title}
              </p>
              <p className="text-[16px] leading-none font-medium">
                ₹{wallet.balance}
              </p>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export default WalletCardView;
