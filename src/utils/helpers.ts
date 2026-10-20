import moment from "moment";

export const DISPLAY_DATE_FORMAT = "DD-MM-YYYY";

const KNOWN_DATE_FORMATS = [
    moment.ISO_8601,
    "YYYY-MM-DD",
    "YYYY/MM/DD",
    "DD-MM-YYYY",
    "DD/MM/YYYY",
    "MM/DD/YYYY",
    "MMM DD, YYYY",
    "MMMM D, YYYY",
    "DD MMM YYYY",
];

export const formatDisplayDate = (dateValue?: string | null) => {
    if (!dateValue || dateValue === "-:-" || dateValue === "--") return dateValue || "-:-";

    const parsedDate = moment(dateValue, KNOWN_DATE_FORMATS, true);

    return parsedDate.isValid() ? parsedDate.format(DISPLAY_DATE_FORMAT) : dateValue;
};

export const render_heading=(path:string)=>{
    switch(path){
        case "/student/dashboard":
            return "Student Details"
        case "/student/dashboard/wallet":
            return "Campus Wallet"
        case "/admin/dashboard" :
            return "Hi, Admin 👋"
        case "/admin/dashboard/studentInfo" :
            return "Student Information"
        case "/admin/dashboard/credentials" :
            return "Credentials"
        case "/admin/dashboard/tokenRegeneration" :
            return "Token Management"
        default : return "Student Details"
    }
}

export const render_page_title=(path:string)=>{
    switch(path){
         case "/admin/dashboard" :
            return null
        case "/admin/dashboard/studentInfo" :
            return "Student Info"
        case "/admin/dashboard/credentials" :
            return "Credentials"
        case "/admin/dashboard/tokenRegeneration" :
            return "Token Management"
        case "/admin/dashboard/convocation" :
            return "Convocation"
        case "/admin/dashboard/convocation-invite" :
            return "Convocation Invite"
        default : return null
    }
}
