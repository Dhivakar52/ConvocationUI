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
    <section className="flex flex-col md:h-[70vh] h-[80vh] bg-white md:mt-5 mt-8 rounded-2xl px-7 md:pt-5 md:pb-5 py-5 font-thin">
      {/* stepper content  */}
      <h1 className="font-dm-sans md:text-[20px] text-[22px]">
        Terms & Conditions
      </h1>

      <div className="border  flex justify-center items-center border-custom-gray min-h-[75%] max-h-[75%] md:my-2 my-4 rounded-[18px] px-8">
        <div className=" h-[94%]  overflow-auto scroll-none ">
          {mockTermsAndConditions.map((item, index) => {
            return (
              <div key={index} className="my-4">
                <h1 className="font-dm-sans md:text-[16px] text-[18px] my-1 text-black">
                  {item.title}
                </h1>
                <p className="font-dm-sans md:text-[14px] text-[16px] text-terms-gray">
                  {item.content}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      {/* checkbox section */}
      <div className="flex justify-start items-center gap-4">
        <InputField
          type="checkbox"
          className="md:h-4 md:w-4 h-5 w-5 accent-dark-blue"
          showPassword={false}
          onChange={(e) => setIsAccept(e.target.checked)}
        />
        <span className="font-dm-sans md:text-[14.5px] text-[16px] my-2 text-black">
          I have read and agree to the Terms & Conditions
        </span>
      </div>

      {/* button section */}
      <div className="flex justify-end items-center md:my-2 my-4 gap-4 ">
        <ButtonField title="Decline" className={`${Styles.btn_outline} w-58`} />
        <ButtonField
          title="Accept & Continue"
          className={`${(!isAccept && isLoader) || (!isLoader && isAccept) ? Styles.btn : Styles.btn_disable} w-auto `}
          onClick={handleAccept}
          isLoader={isLoader}
        />
      </div>
    </section>
  );
};

export default TermsAndConditionView;
