"use client";
import { useActionState, useState } from "react";
import {
  createReportAction,
  updateReportAction,
  claimAction,
  contactAction,
} from "@/app/actions";
import type { ItemView } from "@/lib/items";
interface ReportFormProps {
  categories: { id: string; name: string }[];
  tags: { id: string; name: string }[];
  item?: ItemView;
}
export function ReportForm({ categories, tags, item }: ReportFormProps) {
  const [state, action, pending] = useActionState(
    item ? updateReportAction : createReportAction,
    {},
  );
  const [values, setValues] = useState({
    title: item?.title || "",
    status: item?.status || "LOST",
    categoryId: item?.categoryId || "",
    location: item?.location || "",
    date: item?.date || "",
    description: item?.description || "",
  });
  const [image, setImage] = useState(item?.image || "/items/backpack.svg");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const data = new FormData();
      data.append("file", file);
      const response = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setImage(result.url);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }
  const field = (
    key: "title" | "location" | "date",
    label: string,
    type = "text",
  ) => (
    <label>
      {label}
      <input
        name={key}
        type={type}
        value={values[key]}
        onChange={(e) => setValues({ ...values, [key]: e.target.value })}
        required
        minLength={key === "title" ? 4 : undefined}
        maxLength={key !== "date" ? 120 : undefined}
      />
    </label>
  );
  return (
    <form action={action} className="form-card w-full">
      {item && <input type="hidden" name="id" value={item.id} />}
      <input type="hidden" name="image" value={image} />
      <p className="form-kicker">ITEM DETAILS</p>
      <div className="form-grid">
        {field("title", "Item name")}
        <label>
          Report type
          <select
            aria-label="Report type"
            name="status"
            value={values.status}
            onChange={(e) =>
              setValues({
                ...values,
                status: e.target.value as typeof values.status,
              })
            }
          >
            <option value="LOST">Lost</option>
            <option value="FOUND">Found</option>
            {item && <option value="RETURNED">Returned</option>}
          </select>
        </label>
        <label>
          Category
          <select
            aria-label="Category"
            name="categoryId"
            value={values.categoryId}
            onChange={(e) =>
              setValues({ ...values, categoryId: e.target.value })
            }
            required
          >
            <option value="">Choose a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        {field("location", "Last seen / found location")}
        {field("date", "Date lost / found", "date")}
      </div>
      <label>
        Description
        <textarea
          aria-label="Description"
          name="description"
          rows={4}
          value={values.description}
          onChange={(e) =>
            setValues({ ...values, description: e.target.value })
          }
          required
          minLength={20}
          maxLength={2000}
          aria-describedby={
            state.error ? "description-count form-error" : "description-count"
          }
        />
      </label>
      <span id="description-count" className="fine">
        {values.description.trim().length} characters — minimum 20
      </span>
      <fieldset>
        <legend>Tags (up to five)</legend>
        <div className="tag-options">
          {tags.map((t) => (
            <label key={t.id}>
              <input
                type="checkbox"
                name="tagIds"
                value={t.id}
                defaultChecked={item?.tags.some((tag) => tag.id === t.id)}
              />
              {t.name}
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        Item image (optional)
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </label>
      <p className="fine">
        PNG, JPEG, or WebP, up to 2 MB. Uploads are stored in MongoDB. Without
        an upload, a provided illustration is used.
      </p>
      {uploading && <p role="status">Uploading image…</p>}
      {uploadError && (
        <p className="error" role="alert">
          {uploadError}
        </p>
      )}
      {image.startsWith("/api/images/") && (
        <p role="status" className="notice">
          Image uploaded and attached.
        </p>
      )}
      {state.error && (
        <p id="form-error" role="alert" className="error">
          {state.error}
        </p>
      )}
      <p className="fine">
        Reports are linked to your account. Keep identifying details and private
        contact information out of the public description.
      </p>
      <button className="button" disabled={pending || uploading}>
        {pending ? "Saving…" : item ? "Save changes" : "Publish report"}
      </button>
    </form>
  );
}
interface ContactFormProps {
  itemId?: string;
  itemTitle?: string;
  mode?: "contact" | "claim";
}
export function ContactForm({
  itemId,
  itemTitle,
  mode = "contact",
}: ContactFormProps) {
  const [state, action, pending] = useActionState(
    mode === "claim" ? claimAction : contactAction,
    {},
  );
  const [message, setMessage] = useState("");
  if (state.success)
    return (
      <div className="success" role="status">
        <span>✓</span>
        <h2>{mode === "claim" ? "Claim saved" : "Message saved"}</h2>
        <p>{state.success}</p>
      </div>
    );
  return (
    <form action={action} className="form-card w-full">
      <h2>{mode === "claim" ? "Recognise this item?" : "Send us a message"}</h2>
      {mode === "claim" ? (
        <>
          <input type="hidden" name="itemId" value={itemId} />
          <p>
            Describe a unique detail about {itemTitle}. Staff will verify your
            request before arranging a handover.
          </p>
        </>
      ) : (
        <>
          <label>
            Your name
            <input name="name" required minLength={2} maxLength={80} />
          </label>
          <label>
            Email address
            <input name="email" type="email" required maxLength={254} />
          </label>
        </>
      )}
      <label>
        {mode === "claim" ? "Identifying details" : "Message"}
        <textarea
          name="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          required
          minLength={20}
          maxLength={1500}
        />
      </label>
      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}
      <button className="button" disabled={pending}>
        {pending
          ? "Saving…"
          : mode === "claim"
            ? "Submit claim"
            : "Send message"}
      </button>
    </form>
  );
}
