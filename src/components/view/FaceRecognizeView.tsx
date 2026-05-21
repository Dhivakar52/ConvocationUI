import React, { useState } from "react";
import {
  EyeIcon,
  RetakeIcon,
  StopIcon,
  TickIcon,
  VideoIcon,
} from "../../assets/icons";
import ButtonField from "../field/ButtonField";
import { Styles } from "../../utils/styles";
import { ReactMediaRecorder } from "react-media-recorder";
import { useNavigate } from "react-router-dom";

type TFACERECOGNIZE = {
  selectedTag?: string;
  onClick?: (tagIndex: number) => void;
};
const FaceRecognizeView: React.FC<TFACERECOGNIZE> = () => {
  const [preview, setPreview] = useState<boolean>(false);
  const [review, setReview] = useState<boolean>(false);
  const navigation = useNavigate();

  const preview_component = ({
    previewStream,
    preview,
  }: {
    previewStream: MediaStream | null;
    preview: boolean;
  }) => {
    return (
      <>
        {previewStream && preview ? (
          <video
            ref={(video) => {
              if (video) video.srcObject = previewStream;
            }}
            muted={false}
            controls
            autoPlay
            style={{
              height: "238px",
              width: "100%",
              objectFit: "contain",
            }}
          />
        ) : (
          <section className="bg-gray-200 w-full h-auto flex justify-center items-center p-6 rounded-[10px]">
            <VideoIcon />
          </section>
        )}
      </>
    );
  };
  return (
    <div className=" flex flex-col h-auto overflow-auto scroll-none bg-white mt-8 rounded-2xl px-7 py-5 font-thin gap-2">
      {/* heading */}
      <section className="w-full flex flex-col md:gap-1 gap-2 items-center md:my-1 my-2">
        <h1 className="font-dm-sans md:text-[20px] text-[22px]">
          Capture Your Video
        </h1>
        <p className="font-dm-sans md:text-[15px] text-[16px] text-terms-gray">
          Position yourself in the center and click capture
        </p>
      </section>

      <ReactMediaRecorder
        video
        audio
        render={({
          status,
          startRecording,
          stopRecording,
          mediaBlobUrl,
          previewStream,
        }) => {
          return (
            <div style={{ width: "100%" }}>
              {review && mediaBlobUrl ? (
                <video
                  src={mediaBlobUrl}
                  controls
                  autoPlay
                  loop
                  style={{
                    height: "238px",
                    width: "100%",
                    objectFit: "contain",
                  }}
                />
              ) : (
                preview_component({ previewStream, preview })
              )}
              <div style={{ color: "#000" }}>
                {/* <p>{status}</p> */}
                {/* button section */}
                <section className="flex justify-end my-5 gap-3 ">
                  <ButtonField
                    title="Preview"
                    icon={<EyeIcon />}
                    isIconVisible={true}
                    iconPosition="left"
                    className={!mediaBlobUrl ? Styles.btn_disable : Styles.btn}
                    onClick={() => setReview(!review)}
                  />
                  <ButtonField
                    disabled={status === "idle"}
                    title="Stop"
                    icon={<StopIcon />}
                    isIconVisible={true}
                    iconPosition="left"
                    className={
                      status === "idle" || status === "stopped"
                        ? Styles.btn_disable
                        : Styles.btn
                    }
                    onClick={stopRecording}
                  />
                  <ButtonField
                    // title={status === "recording" ? "Retake" : "Back"}
                    title="Retake"
                    isIconVisible={true}
                    icon={<RetakeIcon />}
                    className={Styles.btn_outline}
                    onClick={() => {
                      stopRecording();
                      startRecording();
                      setReview(!review);
                    }}
                  />
                  <ButtonField
                    title={mediaBlobUrl ? "Submit" : "Start"}
                    icon={<TickIcon />}
                    isIconVisible={true}
                    iconPosition="left"
                    disabled={status === "recording"}
                    className={
                      status === "recording" ? Styles.btn_disable : Styles.btn
                    }
                    onClick={() => {
                      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
                      status === "idle" || status === "recording"
                        ? startRecording()
                        : navigation("/stepper/success");
                      setPreview(true);
                    }}
                  />
                </section>
                {/* {mediaBlobUrl && (
                  <video
                    src={mediaBlobUrl}
                    controls
                    autoPlay
                    loop
                    style={{
                      height: "238px",
                      width: "100%",
                      objectFit: "cover",
                    }}
                  />
                )} */}
              </div>
            </div>
          );
        }}
      />
      {/* Video section */}

      {/* note section */}
      <section className="border border-custom-gray py-3 px-3 bg-light-blue rounded-[10px]">
        <p className="font-dm-sans text-[14px] text-dark-blue text-center">
          Make sure your face is clearly visible and centered in the frame
        </p>
      </section>
    </div>
  );
};

export default FaceRecognizeView;
