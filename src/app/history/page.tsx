"use client";
import { ListResumesResponse } from "@/libs/action.types";
import { listResumes } from "@/actions_folder/action";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function HistoryPage() {
  const [versions, setVersions] = useState<ListResumesResponse>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVersions = async () => {
      setLoading(true);
      const local_versions = await listResumes();
      setVersions(local_versions);
      setLoading(false);
    };
    fetchVersions();
  }, []);

  return (
    <main className="p-6 flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-center">Resume History</h1>

      {loading ? (
        <div className="flex justify-center items-center mt-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          <span className="ml-2">Loading...</span>
        </div>
      ) : versions.length === 0 ? (
        <p className="mt-8 text-center">No versions available.</p>
      ) : (
        <div>
          <ul>
            {versions.map((v) => (
              <li
                key={v.VersionId}
                className="mb-4 border p-4 rounded-lg bg-slate-800"
              >
                <p>
                  <strong>Version ID:</strong> {v.VersionId}
                </p>
                <Link
                  href={`https://${process.env.NEXT_PUBLIC_AWS_BUCKET_NAME}.s3.${process.env.NEXT_PUBLIC_AWS_REGION}.amazonaws.com/resume.pdf?versionId=${v.VersionId}`}
                  className="block mt-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-center"
                  target="_blank"
                >
                  Download Resume
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
