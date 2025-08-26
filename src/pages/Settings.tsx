// import { Select, SelectTrigger } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Palette } from "lucide-react"
import { SettingGroup } from "@/components/settings/SettingGroup"
import { SettingGroupTitle } from "@/components/settings/SettingGroupTitle"
import { ThemeSelect } from "@/components/settings/ThemeSelect"

export const Settings = () => {
    return (
        <div className="w-full flex justify-center">
            <div className="w-full max-w-3xl px-4 py-16 flex flex-col gap-4">
                <div className="flex flex-col gap-4">
                    <p className="text-2xl font-bold">Settings</p>
                    <Separator orientation="horizontal" className="w-full" />
                </div>
                <SettingGroup>
                    <SettingGroupTitle icon={Palette}>
                        Customization
                    </SettingGroupTitle>
                    <ThemeSelect />
                </SettingGroup>
            </div>
        </div>
    )
}