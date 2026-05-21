type Prop = {
  cardId: string;
};
const WalletCard = (props: Prop) => {
  const { cardId } = props;
  return (
    <div className="w-full flex justify-center p-4 ">
      <div
        className="
          relative
          w-full
          max-w-5xl
          overflow-hidden
          rounded-[22px]
          bg-[#0B57A4]
          px-2
          py-2
          md:px-4
          md:py-4
          text-white
          shadow-lg
        "
      >
        {/* TOP RIGHT CURVE */}
        <div
          className="
            absolute
            -top-24
            right-[-80px]
            h-[260px]
            w-[420px]
            rounded-full
            bg-[#2F67D5]
            opacity-60
          "
        />

        {/* LEFT BOTTOM CURVE */}
        <div
          className="
            absolute
            -bottom-40
            -left-32
            h-[420px]
            w-[620px]
            rounded-full
            bg-[#1D74D9]
            opacity-50
          "
        />

        {/* CONTENT */}
        <div className="relative z-10 flex flex-col justify-between gap-10 md:flex-row">
          {/* LEFT SECTION */}
          <div className="flex flex-col justify-between">
            <div>
              <h2 className="text-[12px] md:text-[12px] font-medium">
                Campus Wallet Balance
              </h2>

              <h1 className="mt-3 text-[40px] md:text-[15px] font-semibold tracking-wide">
                ₹0
              </h1>
            </div>

            <div className="mt-2 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-white/70 text-[14px] md:text-[14px]">
                  Issue Date :
                </span>

                <span className="text-[13px] md:text-[13px] font-medium">
                  -
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-white/70 text-[12px] md:text-[12px]">
                  Expiry Date :
                </span>

                <span className="text-[14px] md:text-[16px] font-medium">
                  -
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT SECTION */}
          <div className="flex flex-col items-start md:items-end">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-white/70 text-[12px] md:text-[12px]">
                  ID :
                </span>

                <span className="text-[12px] md:text-[12px] font-medium">
                  {cardId}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-white/70 text-[12px] md:text-[12px]">
                  Status :
                </span>

                <span className="text-[12px] md:text-[12px] font-medium">
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletCard;
