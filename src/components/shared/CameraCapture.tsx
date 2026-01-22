import React, { useRef, useState, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Camera, RefreshCw, Check, X, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface CameraCaptureProps {
    onCapture: (blob: Blob) => void;
    onCancel: () => void;
    title?: string;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onCancel, title = "Capture Photo" }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: 1280, height: 720 },
                audio: false
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
            setError(null);
        } catch (err: any) {
            console.error("Camera error:", err);
            setError(err.name === 'NotAllowedError' ? "Permission denied. Please allow camera access." : "Unable to access camera.");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const capture = useCallback(() => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
                setCapturedImage(dataUrl);
                stopCamera();
            }
        }
    }, [stream]);

    const retake = () => {
        setCapturedImage(null);
        startCamera();
    };

    const confirm = () => {
        if (capturedImage) {
            // Convert base64 to Blob
            fetch(capturedImage)
                .then(res => res.blob())
                .then(blob => {
                    onCapture(blob);
                    onCancel(); // Close the modal/component
                });
        }
    };

    React.useEffect(() => {
        startCamera();
        return () => stopCamera();
    }, []);

    return (
        <div className="flex flex-col items-center gap-4 p-6 bg-white rounded-2xl shadow-xl border border-slate-200">
            <div className="flex items-center justify-between w-full mb-2">
                <h3 className="text-lg font-bold text-slate-800">{title}</h3>
                <Button variant="ghost" size="icon" onClick={() => { stopCamera(); onCancel(); }}>
                    <X className="w-5 h-5 text-slate-400" />
                </Button>
            </div>

            <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
                {error ? (
                    <div className="text-center px-4">
                        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-2" />
                        <p className="text-slate-300 text-sm">{error}</p>
                        <Button variant="outline" className="mt-4 border-slate-700 text-slate-300 hover:bg-slate-800" onClick={startCamera}>
                            Try Again
                        </Button>
                    </div>
                ) : capturedImage ? (
                    <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
                ) : (
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                )}
                <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="flex gap-4 w-full justify-center">
                {!capturedImage ? (
                    <Button
                        onClick={capture}
                        disabled={!stream}
                        className="rounded-full w-14 h-14 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 p-0"
                    >
                        <Camera className="w-6 h-6 text-white" />
                    </Button>
                ) : (
                    <>
                        <Button variant="outline" onClick={retake} className="flex-1 rounded-xl">
                            <RefreshCw className="w-4 h-4 mr-2" /> Retake
                        </Button>
                        <Button onClick={confirm} className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700">
                            <Check className="w-4 h-4 mr-2" /> Use Photo
                        </Button>
                    </>
                )}
            </div>

            <p className="text-xs text-slate-400 font-medium">
                Captured images are stored securely in the patient's medical record.
            </p>
        </div>
    );
};
