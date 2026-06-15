import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScorePop } from "./ScorePop";

interface RoundResultModalProps {
  open: boolean;
  title: string;
  score: number;
  lines: string[];
  victory?: boolean;
  motionEnabled?: boolean;
  onClose: () => void;
  onContinue?: () => void;
  continueLabel?: string;
}

export function RoundResultModal({
  open,
  title,
  score,
  lines,
  victory,
  motionEnabled = true,
  onClose,
  onContinue,
  continueLabel = "Ver ranking",
}: RoundResultModalProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="glass border-portal/30 max-w-md">
        <DialogHeader>
          <DialogTitle className={`text-2xl text-glow ${victory ? "text-portal" : ""}`}>
            {title}
          </DialogTitle>
          <DialogDescription asChild>
            <div className="text-center pt-4 space-y-3">
              <div className="text-5xl">
                <ScorePop value={score} motionEnabled={motionEnabled} />
              </div>
              <div className="text-sm text-muted-foreground space-y-1">
                {lines.map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2 sm:justify-center">
          {onContinue && (
            <Button onClick={onContinue} className="btn-portal">
              {continueLabel}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
