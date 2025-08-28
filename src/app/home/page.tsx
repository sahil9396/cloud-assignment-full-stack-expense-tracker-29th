import { listResumes } from "@/actions_folder/action";

export default async function Home() {
  const versions = await listResumes();
  const latest = versions.length ? versions[0] : null;

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Resume-Manager</h1>

      {latest ? (
        <div>
          <p>Latest Resume:</p>
          <a
            href={`https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/resume.pdf?versionId=${latest.VersionId}`}
            target="_blank"
            className="text-blue-600 underline"
          >
            View/Download Resume
          </a>
        </div>
      ) : (
        <p>No resume uploaded yet.</p>
      )}
    </main>
  );
}
