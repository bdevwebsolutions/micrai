import { ReactNode } from "react";

interface SettingGroupProps {
    children: ReactNode;
}

export function SettingGroup({ children }: SettingGroupProps) {
    return (
        <div className="flex flex-col gap-4">
            {children}
        </div>
    );
}
