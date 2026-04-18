import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface InstallPWAButtonProps {
  className?: string;
  onInstalled?: () => void;
}

const InstallPWAButton = ({ className, onInstalled }: InstallPWAButtonProps) => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    const onInstalledHandler = () => setDeferred(null);
    window.addEventListener("appinstalled", onInstalledHandler);
    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", onInstalledHandler);
    };
  }, []);

  if (!deferred) return null;

  return (
    <Button
      onClick={async () => {
        await deferred.prompt();
        await deferred.userChoice;
        setDeferred(null);
        onInstalled?.();
      }}
      className={`bg-gold text-navy hover:bg-gold/90 font-semibold ${className ?? ""}`}
    >
      <Download className="h-4 w-4" />
      অ্যাপ ইনস্টল করুন
    </Button>
  );
};

export default InstallPWAButton;
