import { ReloadIcon } from "../../assets/icons";
import image from "../../assets/images/no-data.png";
import { Styles } from "../../utils/styles";
import ButtonField from "../field/ButtonField";
const DataNotFound = () => {
  return (
    <div className="flex h-[80vh] justify-center flex-col items-center">
      <img src={image} className="w-20 h-20" />
      <h2 className="mt-2">No Data Found !</h2>
      <ButtonField
        onClick={() => window.location.reload()}
        title="Reload"
        icon={<ReloadIcon />}
        isIconVisible={true}
        className={`${Styles.btn} my-4`}
        iconPosition="right"
      />
    </div>
  );
};

export default DataNotFound;
