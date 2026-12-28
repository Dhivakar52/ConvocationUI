import { Link } from "react-router-dom";
import { LayoutGrid } from "lucide-react";
import type { ConvocationScreen } from "../../services/servicesApi";

export function ScreenUnavailableView({
  screen,
  fallbackPath,
}: {
  screen?: ConvocationScreen | null;
  fallbackPath?: string | null;
}) {
  return (
    <div className="flex min-h-[360px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-xs">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#bfdbfe] bg-[#eff6ff] text-[#00458f]">
        <LayoutGrid size={22} />
      </div>
      <h2 className="m-0 text-lg font-bold text-[#0a192e]">
        {screen?.screenName
          ? `${screen.screenName} — Screen Unavailable`
          : "Screen Unavailable"}
      </h2>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        {screen?.screenCode
          ? `The backend screen "${screen.screenCode}" is assigned to your role, but no matching frontend page has been implemented yet.`
          : "The requested page is not available or has not been mapped yet."}
      </p>
      {fallbackPath && (
        <Link
          to={fallbackPath}
          className="mt-5 inline-flex items-center rounded-lg bg-[#00458f] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          Go to Home Screen
        </Link>
      )}
    </div>
  );
}

export default ScreenUnavailableView;
