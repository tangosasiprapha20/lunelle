
import { useRef, useState } from "react";
import { useAuth } from "../auth/AuthContext.js";
import { careCheckApi } from "../auth/careCheckApi.js";

export default function Profile() {
  const { user, refresh } = useAuth();
  const fileInputRef = useRef(null);

  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const displayName =
    user?.fullName || user?.name || user?.username || "ผู้ใช้งาน";

  const profileImage = preview || user?.profileImage;

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setMessage("");
    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("กรุณาเลือกไฟล์ JPG, PNG หรือ WEBP เท่านั้น");
      return;
    }

    if (file.size > 409600) {
      setError("รูปภาพต้องมีขนาดไม่เกิน 400 KB");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleUpload() {
    if (!selectedFile) {
      setError("กรุณาเลือกรูปภาพก่อน");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await careCheckApi.profile.uploadImage(selectedFile);
      await refresh();

      if (preview) URL.revokeObjectURL(preview);

      setPreview(null);
      setSelectedFile(null);
      setMessage("เปลี่ยนรูปโปรไฟล์เรียบร้อยแล้ว");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (uploadError) {
      setError(uploadError.message || "อัปโหลดรูปภาพไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: "32px", maxWidth: "720px", margin: "0 auto" }}>
      <h2 style={{ marginBottom: "8px" }}>โปรไฟล์ของฉัน</h2>

      <p style={{ color: "#777", marginBottom: "28px" }}>
        จัดการข้อมูลและรูปภาพโปรไฟล์ของคุณ
      </p>

      <div
        style={{
          background: "#fff",
          borderRadius: "16px",
          padding: "32px",
          textAlign: "center",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        }}
      >
        <div
          style={{
            width: "150px",
            height: "150px",
            borderRadius: "50%",
            margin: "0 auto 20px",
            overflow: "hidden",
            background: "#e9edf5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "56px",
            color: "#52627a",
          }}
        >
          {profileImage ? (
            <img
              src={profileImage}
              alt="รูปโปรไฟล์"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            displayName.slice(0, 1).toUpperCase()
          )}
        </div>

        <h3 style={{ marginBottom: "6px" }}>{displayName}</h3>

        <p style={{ color: "#777", marginBottom: "24px" }}>
          {user?.username || ""}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          style={{
            padding: "10px 22px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            background: "#fff",
            cursor: "pointer",
          }}
        >
          เลือกรูปภาพ
        </button>

        <p style={{ fontSize: "12px", color: "#888", marginTop: "12px" }}>
          รองรับ JPG, PNG, WEBP ขนาดไม่เกิน 400 KB
        </p>

        {selectedFile && (
          <button
            type="button"
            onClick={handleUpload}
            disabled={loading}
            style={{
              display: "block",
              margin: "20px auto 0",
              padding: "11px 28px",
              border: "none",
              borderRadius: "8px",
              background: "#3157a4",
              color: "#fff",
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "กำลังอัปโหลด..." : "บันทึกรูปโปรไฟล์"}
          </button>
        )}

        {message && (
          <p style={{ color: "green", marginTop: "18px" }}>{message}</p>
        )}

        {error && (
          <p style={{ color: "red", marginTop: "18px" }}>{error}</p>
        )}
      </div>
    </div>
  );
}
