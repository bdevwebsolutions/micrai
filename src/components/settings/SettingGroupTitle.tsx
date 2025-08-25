import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface SettingGroupTitleProps {
    icon?: LucideIcon;
    children: ReactNode;
}

export function SettingGroupTitle({ icon: Icon, children }: SettingGroupTitleProps) {
    return (
        <p className="text-sm font-medium flex items-center gap-2 mb-4">
            {Icon && <Icon width={16} height={16} />}
            {children}
        </p>
    );
}
