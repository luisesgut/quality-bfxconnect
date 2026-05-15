import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Upload, FileText, X, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TechSpecUploaderProps {
  onFileChange: (file: File | null) => void;
  file: File | null;
}

export function TechSpecUploader({ 
  onFileChange, 
  file 
}: TechSpecUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && isValidFile(droppedFile)) {
      onFileChange(droppedFile);
    }
  }, [onFileChange]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && isValidFile(selectedFile)) {
      onFileChange(selectedFile);
    }
  };

  const isValidFile = (f: File) => {
    const validTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
    const validExtensions = [".pdf", ".png", ".jpg", ".jpeg", ".ai", ".ps", ".svg"];
    return validTypes.includes(f.type) || validExtensions.some(ext => f.name.toLowerCase().endsWith(ext));
  };

  const removeFile = () => {
    onFileChange(null);
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-8 transition-colors",
          isDragging ? "border-primary bg-primary/5" : "border-muted",
          file && "border-solid"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {!file ? (
          <div className="flex flex-col items-center justify-center text-center">
            <Upload className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">Upload Technical Spec Sheet</p>
            <p className="text-sm text-muted-foreground mb-4">
              PDF, AI, PS, SVG, PNG, or JPG file from customer
            </p>
            <label htmlFor="tech-spec-upload" className="cursor-pointer">
              <Button variant="outline" asChild>
                <span>Choose File</span>
              </Button>
              <input
                id="tech-spec-upload"
                type="file"
                accept=".pdf,.ai,.ps,.svg,.png,.jpg,.jpeg"
                className="hidden"
                onChange={handleFileSelect}
              />
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium truncate max-w-xs">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={removeFile}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span>File attached. Fill the specification fields manually.</span>
            </div>
          </div>
        )}
      </div>

      {/* Help text */}
      <p className="text-xs text-muted-foreground">
        Upload the customer's Technical Data Sheet (TDS/FT) as a reference. Enter measurements
        and specifications manually in the form.
      </p>
    </div>
  );
}
