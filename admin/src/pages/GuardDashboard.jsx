import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import LogoutButton from "../components/LogoutButton";

export default function GuardDashboard() {
  const scannerRef = useRef(null);
  const qrRegionId = "qr-reader";

  const [scanned, setScanned] = useState(false);
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    startScanner();

    return () => stopScanner();
  }, []);

  const startScanner = async () => {
    try {
      const html5QrCode = new Html5Qrcode(qrRegionId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: { exact: "environment" } }, // 👈 rear camera
        {
          fps: 10,
          qrbox: { width: 260, height: 260 },
        },
        (decodedText) => {
          if (scanned) return;
          setScanned(true);
          stopScanner();
          validateTicket(decodedText);
        }
      );
    } catch (err) {
      console.error("Camera error:", err);
      setMessage("Camera access denied or unavailable");
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop();
      scannerRef.current.clear();
    }
  };

  const validateTicket = (qrData) => {
    // 🔴 Replace with backend API call
    if (qrData.startsWith("TICKET_")) {
      setStatus("success");
      setMessage("Ticket Valid");
      navigator.vibrate?.(200);
    } else {
      setStatus("error");
      setMessage("Invalid Ticket");
      navigator.vibrate?.([100, 50, 100]);
    }
  };

  const scanAgain = () => {
    setScanned(false);
    setStatus(null);
    setMessage("");
    startScanner();
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black">
        <h1 className="text-lg font-semibold">QR Ticket Scan</h1>
        <LogoutButton />
      </div>

      {/* Scanner */}
      <div className="flex flex-col items-center mt-4 px-4">
        <div className="w-full max-w-sm rounded-2xl overflow-hidden border border-gray-700">
          <div id={qrRegionId} className="w-full aspect-square" />
        </div>

        {/* Status */}
        {message && (
          <div
            className={`mt-5 w-full max-w-sm text-center py-4 rounded-xl text-lg font-semibold ${
              status === "success"
                ? "bg-green-500"
                : "bg-red-500"
            }`}
          >
            {status === "success" ? "✅ " : "❌ "}
            {message}
          </div>
        )}

        {/* Scan Again */}
        {scanned && (
          <button
            onClick={scanAgain}
            className="mt-4 w-full max-w-sm py-3 rounded-xl bg-orange-500 text-white font-medium"
          >
            Scan Next Ticket
          </button>
        )}
      </div>
    </div>
  );
}
