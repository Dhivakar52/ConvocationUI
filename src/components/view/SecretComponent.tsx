import { EyeCloseIcon, EyeIcon } from "../../assets/icons";
import { COLOR } from "../../utils/colors";

const SecretComponent: React.FC<{ isShow: boolean }> = ({ isShow = false }) => {
  return (
    <div>
      {!isShow ? (
        <EyeIcon height={20} color={COLOR.black} />
      ) : (
        <EyeCloseIcon height={20} color={COLOR.black} />
      )}
    </div>
  );
};

export default SecretComponent;
