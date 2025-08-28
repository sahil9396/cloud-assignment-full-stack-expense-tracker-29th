"use client";
import { SignedURLResponse } from "@/libs/action.types";
import { getUploadUrl } from "@/actions_folder/action";
import { useRef, useState } from "react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const inputRef = useRef(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setIsLoading(true);
    let uploadurl: SignedURLResponse = { success: { url: "" } };
    try {
      uploadurl = await getUploadUrl({
        fileSize: file.size,
        fileType: file.type,
        checksum: "test",
      });
      if (uploadurl.failure !== undefined) {
        throw new Error(uploadurl.failure);
      }
    } catch (error) {
      alert("Error getting upload URL");
      console.log(error);
      setIsLoading(false);
      return;
    }
    try {
      await fetch(uploadurl.success.url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });
      setFile(null);
    } catch (error) {
      console.log(error);
      alert("Error uploading file");
    }
    setIsLoading(false);
  };

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Upload Resume</h1>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row sm:items-center gap-4 mb-2"
      >
        <input
          type="file"
          name="file"
          accept="application/pdf"
          ref={inputRef}
          required
          onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
          disabled={isLoading}
          className="w-full sm:w-auto"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className={`bg-blue-600 text-white px-4 py-2 rounded ${
              isLoading || !file ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={isLoading || !file}
          >
            {isLoading ? "Uploading..." : "Upload"}
          </button>
          <button
            type="button"
            className="bg-gray-400 text-white px-4 py-2 rounded"
            onClick={() => {
              setFile(null);
              if (inputRef.current)
                (inputRef.current as HTMLInputElement).value = "";
            }}
            disabled={isLoading || !file}
          >
            Remove
          </button>
        </div>
      </form>
      {file && (
        <iframe
          src={URL.createObjectURL(file)}
          width="100%"
          height="500px"
          title="PDF Preview"
        ></iframe>
      )}
    </main>
  );
}
