import { Upload, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  label: string;
  description: string;
  formats: string;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  selectedFile?: any;
}

const UploadZone = ({ label, description, formats, onFileUpload, selectedFile }: UploadZoneProps) => {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <div className={cn(
          "w-1.5 h-1.5 rounded-full animate-pulse-glow",
          selectedFile ? "bg-primary" : "bg-slate-300"
        )} />
        <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">
          {label}
        </span>
      </div>
      <div className={cn(
        "upload-zone group relative",
        selectedFile && "border-primary/40 bg-primary/[0.02]"
      )}>
        <input 
          type="file" 
          className="absolute inset-0 opacity-0 cursor-pointer z-10" 
          onChange={onFileUpload} 
        />
        <div className="flex flex-col items-center gap-3 py-2">
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
            selectedFile 
              ? "bg-primary/10 text-primary shadow-sm" 
              : "bg-secondary text-muted-foreground group-hover:bg-primary/5 group-hover:text-primary"
          )}>
            {selectedFile ? <FileText className="w-5 h-5 shadow-sm" /> : <Upload className="w-5 h-5" />}
          </div>
          <div className="text-center px-4 overflow-hidden w-full">
            <p className="text-[13px] font-bold text-foreground truncate">
              {selectedFile ? selectedFile.filename : description}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 font-mono opacity-60">
              {selectedFile ? "Archivo cargado" : formats}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadZone;
