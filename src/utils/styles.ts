type BTN = {
  btn: string;
  input: string;
  stepperContainer?: string;
  stepperTag?: string;
  btn_outline?: string;
  btn_disable?:string
  btn_outline_disable?:string
};

const Styles: BTN = {
  // input
  input:
    "h-11 text-[14px] w-96 rounded-[10px] px-12 font-dm-sans  focus:outline-none text-gray-600 border border-custom-gray  placeholder:text-gray-400",

  // button
  btn: "md:h-9 md:text-[14px] h-12 text-[16px]  rounded-[5px] text-white focus:outline-none px-12 font-dm-sans cursor-pointer btn-click bg-dark-blue",
  btn_disable: "md:h-9 md:text-[14px] h-12 text-[16px]  rounded-[5px] text-white focus:outline-none px-12 font-dm-sans cursor-not-allowed bg-dark-blue opacity-70",
  btn_outline:
    "md:h-9 md:text-[14px] h-12 text-[16px] rounded-[10px] text-black border border-custom-gray focus:outline-none px-12 font-dm-sans cursor-pointer btn-click",
   btn_outline_disable: "md:h-9 md:text-[14px] h-12 text-[16px] rounded-[10px] text-black border border-custom-gray focus:outline-none px-12 font-dm-sans cursor-not-allowed opacity-60",
  // stepper
  stepperContainer:
    "flex min-w-0 items-center gap-3 overflow-x-auto border-b border-custom-gray pb-3 sm:gap-6 md:gap-10",
  stepperTag: "shrink-0 font-dm-sans text-[13px] font-thin sm:text-[15px] md:text-[16px]",
};

export { Styles };
