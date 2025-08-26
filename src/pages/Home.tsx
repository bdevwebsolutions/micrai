
import { MessageCircle, FileText, Settings2 } from "lucide-react";
import { Link } from "react-router";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const moduleGroups = [
    {
        title: "General",
        modules: [
            {
                title: "Chat",
                description: "AI-powered chat assistant with conversation management and customizable settings.",
                icon: MessageCircle,
                url: "/chat",
            },
        ],
    },
    {
        title: "Text Editing",
        modules: [
            {
                title: "Notes",
                description: "Rich text note-taking with AI assistance and automatic saving.",
                icon: FileText,
                url: "/notes",
            },
        ],
    },
    {
        title: "Settings",
        modules: [
            {
                title: "Settings",
                description: "Customize your workspace, themes, and application preferences.",
                icon: Settings2,
                url: "/settings",
            },
        ],
    },
];

export function Home() {
    return (
        <div className="container p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Welcome to Muselet</h1>
                <p className="text-muted-foreground mt-2">
                    Select a module below to get started
                </p>
            </div>

            <div className="space-y-10">
                {moduleGroups.map((group) => (
                    <div key={group.title}>
                        <h2 className="text-lg font-semibold mb-4">{group.title}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {group.modules.map((module) => (
                                <Link
                                    key={module.title}
                                    to={module.url}
                                    className="transition-transform hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    <Card className="h-full hover:bg-muted/50">
                                        <CardHeader>
                                            <div className="flex items-center gap-2">
                                                <module.icon className="h-5 w-5" />
                                                <CardTitle>{module.title}</CardTitle>
                                            </div>
                                            <CardDescription className="mt-2">
                                                {module.description}
                                            </CardDescription>
                                        </CardHeader>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
