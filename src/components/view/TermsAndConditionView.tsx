import { Styles } from "../../utils/styles";
import { mockTermsAndConditions } from "../../utils/mockData";
import ButtonField from "../field/ButtonField";
import InputField from "../field/InputField";
import { useState } from "react";
import { ApiClient } from "../../utils/api";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import { setEnrolmentStatus } from "../../redux/userSlice";
import { v4 as uuidv4 } from "uuid";
import { v1 as uuidv1 } from "uuid";

type TERMANDCONDITION = {
  onClick?: (tag: number) => void;
};

const TermsAndConditionView: React.FC<TERMANDCONDITION> = () => {
  const [isAccept, setIsAccept] = useState<boolean>();
  const [isLoader, setIsLoader] = useState<boolean>();
  const dispatch = useDispatch();
  const { authSlice } = useSelector((state: RootState) => state);
  const client = new ApiClient();

  const handleAccept = async () => {
    const payload = {
      student_id: authSlice?.student_id ?? "",
      enrol_status_id: 1,
      status_remarks: "test",
      status_response: "test",
      submitted_by: authSlice?.student_id ?? "",
    };
    setIsLoader(true);
    try {
      if (isAccept) {
        const response = await client.postMethod(
          "enrollmentstatus",
          payload,
          authSlice.token,
        );
        if (response) {
          const baseRedirectUrl =
            "https://neccampus.srmtech.com/stepper/success";
          // eslint-disable-next-line prefer-const
          let RDUrl = `https://idv-authserver.dev-quantum.necdp.com/realms/c771c314-6795-4e4b-b667-b25609b10352/protocol/openid-connect/auth?client_id=srmtnt&redirect_uri=${baseRedirectUrl}&response_type=code&scope=openid%20profile%20id_verification&state=${uuidv4()}&nonce=${uuidv1()}&login_hint=${authSlice?.student_id}`;
          dispatch(setEnrolmentStatus(response));
          window.location.href = RDUrl;
        }
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      setIsLoader(false);
    }
  };

  return (
    <section className="mt-3 flex min-h-[calc(100dvh-76px)] flex-col rounded-xl bg-white px-4 py-4 font-thin sm:mt-5 sm:min-h-[calc(100dvh-90px)] sm:rounded-2xl sm:px-6 sm:py-5 md:h-[70vh] md:min-h-0 md:px-7">
      {/* stepper content  */}
      <h1 className="font-dm-sans text-[20px] font-medium sm:text-[22px] md:text-[20px]">
        Terms & Conditions
      </h1>

      <div className="my-3 flex min-h-0 flex-1 items-stretch justify-center rounded-xl border border-custom-gray px-3 sm:my-4 sm:rounded-[18px] sm:px-6 md:my-2 md:max-h-[75%] md:min-h-[75%] md:px-8">
        <div className="scroll-none h-full w-full overflow-auto py-1">
          {mockTermsAndConditions.map((item, index) => {
            return (
              <div key={index} className="my-3 sm:my-4">
                <h1 className="font-dm-sans my-1 text-[16px] font-medium text-black sm:text-[18px] md:text-[16px]">
                  {item.title}
                </h1>
                <p className="font-dm-sans text-[14px] leading-relaxed text-terms-gray sm:text-[16px] md:text-[14px]">
                  {item.content}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      {/* checkbox section */}
      <div className="flex items-start justify-start gap-3 sm:items-center sm:gap-4">
        <InputField
          type="checkbox"
          className="mt-0.5 h-5 w-5 shrink-0 accent-dark-blue md:h-4 md:w-4"
          showPassword={false}
          onChange={(e) => setIsAccept(e.target.checked)}
        />
        <span className="font-dm-sans text-[14px] leading-snug text-black sm:my-2 sm:text-[16px] md:text-[14.5px]">
          I have read and agree to the Terms & Conditions
        </span>
      </div>

      {/* button section */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:flex sm:items-center sm:justify-end sm:gap-4 md:my-2">
        <ButtonField title="Decline" className={`${Styles.btn_outline} w-full sm:w-40`} />
        <ButtonField
          title="Accept & Continue"
          className={`${(!isAccept && isLoader) || (!isLoader && isAccept) ? Styles.btn : Styles.btn_disable} w-full sm:w-auto`}
          onClick={handleAccept}
          isLoader={isLoader}
        />
      </div>
    </section>
  );
};

export default TermsAndConditionView;
