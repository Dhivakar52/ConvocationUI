import type {
  StudentDetailWithCredentialRecord,
  StudentDetailWithCredentialResponse,
} from "../constants/reduxTypes";

export const getStudentDetailRecord = (
  response?: StudentDetailWithCredentialResponse,
): StudentDetailWithCredentialRecord | undefined =>
  Array.isArray(response?.data) ? response.data[0] : undefined;

export const getStudentImageSource = (
  image?: string | null,
): string | undefined => {
  if (!image) return undefined;
  return image.startsWith("data:image/")
    ? image
    : `data:image/jpeg;base64,${image.replace(/\s/g, "")}`;
};
