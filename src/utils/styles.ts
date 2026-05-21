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
    "flex justify-start items-start gap-10 border-b border-custom-gray md:pb-3 pb-4",
  stepperTag: "font-dm-sans md:text-[16px] text-[18px] font-thin ",
};

export { Styles };
