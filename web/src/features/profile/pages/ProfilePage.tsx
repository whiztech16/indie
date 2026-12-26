import { Seo } from "../../../components/Seo";
import { PhotoUpload } from "../components/PhotoUpload";
import { useProfile } from "../hooks";

export function ProfilePage() {
  const { data, error } = useProfile();

  return (
    <>
      <Seo title="Profile | Indie" noindex />
      <h1 className="text-3xl font-semibold">Profile</h1>
      {error && (
        <p role="alert" className="mt-6 text-danger">
          Something went wrong. Please try again.
        </p>
      )}
      {data && (
        <section className="mt-8">
          <PhotoUpload photoUrl={data.photoUrl} name={data.stageName} />
          <h2 className="mt-6 text-xl font-semibold">{data.stageName}</h2>
          <p className="text-subtle">{[data.city, data.country].filter(Boolean).join(", ")}</p>
        </section>
      )}
    </>
  );
}