"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export const CreateBookForm = () => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        const formData = new FormData(event.currentTarget);
        await onSubmit(formData);
      }}
      className="card"
      style={{ display: "grid", gap: 16 }}
    >
      <div className="field">
        <label htmlFor="childName">孩子名字</label>
        <input id="childName" name="childName" required placeholder="小满" />
      </div>
      <div className="field">
        <label htmlFor="childAge">年龄（可选）</label>
        <input id="childAge" name="childAge" placeholder="5 岁" />
      </div>
      <div className="field">
        <label htmlFor="animal">喜欢的动物</label>
        <input id="animal" name="animal" required placeholder="小兔子" />
      </div>
      <div className="field">
        <label htmlFor="theme">故事主题</label>
        <input id="theme" name="theme" required placeholder="森林冒险" />
      </div>
      <div className="field">
        <label htmlFor="purpose">用途</label>
        <input id="purpose" name="purpose" placeholder="睡前故事 / 生日礼物" />
      </div>
      <div className="field">
        <label htmlFor="photos">上传孩子照片（1~3 张）</label>
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/*"
          multiple
          required
        />
      </div>
      {error ? (
        <p className="error-text">{error}</p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
        {isSubmitting ? "正在创建..." : "开始创作专属绘本"}
      </button>
    </form>
  );
};
