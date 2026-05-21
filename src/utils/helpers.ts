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
        default : return null
    }
}