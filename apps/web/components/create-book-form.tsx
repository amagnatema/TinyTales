"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export const CreateBookForm = () => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);

  const onSubmit = async (formData: FormData) => {
    setError(null);
    setIsSubmitting(true);
    try {
      const photosFromForm = formData
        .getAll("photos")
        .filter((value): value is File => value instanceof File && value.size > 0);
      if (photosFromForm.length === 0) {
        throw new Error("请至少上传 1 张照片。");
      }
      if (photosFromForm.length > 3) throw new Error("最多上传 3 张照片。");

      const uploadForm = new FormData();
      for (const file of photosFromForm) {
        uploadForm.append("photos", file);
      }

      const uploadResponse = await fetch("/api/upload/photos", {
        method: "POST",
        body: uploadForm,
      });
      const uploadResult = await uploadResponse.json();
      if (!uploadResponse.ok) {
        throw new Error(uploadResult.error || "照片上传失败");
      }

      const payload = {
        childName: formData.get("childName")?.toString() || "",
        childAge: formData.get("childAge")?.toString() || "",
        animal: formData.get("animal")?.toString() || "",
        theme: formData.get("theme")?.toString() || "",
        purpose: formData.get("purpose")?.toString() || "",
        photos: uploadResult.urls as string[],
      };

      const response = await fetch("/api/book/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "创建绘本失败");
      }
      router.push(`/generating?bookId=${result.book.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "出错了，请稍后重试。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        const fileInput = event.currentTarget.elements.namedItem("photos") as HTMLInputElement | null;
        const files = Array.from(fileInput?.files || []).slice(0, 3);
        setSelectedPhotos(files);

        const formData = new FormData(event.currentTarget);
        await onSubmit(formData);
      }}
      className="create-form panel"
    >
      <div className="upload-zone">
        <div className="upload-cloud">☁</div>
        <p className="upload-title">点击上传或拖拽照片到这里</p>
        <p className="upload-subtitle">支持 JPG / PNG，建议 1~3 张清晰照片</p>

        <div className="upload-mini-list">
          {selectedPhotos.length > 0 ? (
            selectedPhotos.map((file) => (
              <span key={`${file.name}-${file.lastModified}`} className="upload-mini-item">
                {file.name.slice(0, 10)}
              </span>
            ))
          ) : (
            <>
              <span className="upload-mini-placeholder" />
              <span className="upload-mini-placeholder" />
              <span className="upload-mini-placeholder" />
            </>
          )}
        </div>

        <label htmlFor="photos" className="upload-choose-btn">
          从本地相册选择
        </label>
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/*"
          multiple
          required
          className="upload-input"
        />
      </div>

      <div className="create-fields">
        <div className="field">
          <label htmlFor="childName">孩子名字</label>
          <input id="childName" name="childName" required placeholder="小满" />
        </div>
        <div className="field two-col">
          <div className="field">
            <label htmlFor="childAge">年龄（可选）</label>
            <input id="childAge" name="childAge" placeholder="5 岁" />
          </div>
          <div className="field">
            <label htmlFor="animal">喜欢的动物</label>
            <input id="animal" name="animal" required placeholder="小狐狸" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="theme">故事主题</label>
          <input id="theme" name="theme" required placeholder="森林冒险、星空探索..." />
        </div>
        <div className="field">
          <label htmlFor="purpose">用途</label>
          <input id="purpose" name="purpose" placeholder="睡前故事 / 生日礼物" />
        </div>
      </div>

      <p className="muted-text create-note">照片仅用于生成本次绘本，不会公开或用于其他用途。</p>
      {error ? <p className="error-text">{error}</p> : null}
      <button type="submit" className="btn btn-primary create-submit" disabled={isSubmitting}>
        {isSubmitting ? "正在创建..." : "开始创作专属绘本"}
      </button>
    </form>
  );
};
