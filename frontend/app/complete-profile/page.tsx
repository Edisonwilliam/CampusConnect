"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, User } from "../components/AuthProvider";
import { Button } from "../components/Button";
import { fetchApi } from "../lib/api";

function CompleteProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const { setSessionUser } = useAuth();

  const [formData, setFormData] = useState({
    school: user.school || "",
    department: user.department || "",
    level: user.level || "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const updatedUser = await fetchApi<User>(`/users/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (updatedUser) {
        setSessionUser(updatedUser);
      }

      router.replace("/");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-10">
      <div className="mx-auto max-w-md">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-[#181815]">
            Complete your profile
          </h1>

          <p className="mt-2 text-sm text-[#57544d]">
            Add your campus information to continue.
          </p>
        </div>

        <div className="rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-6 md:p-8">
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#b42318]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#181815]">
                School
              </label>

              <input
                type="text"
                name="school"
                value={formData.school}
                onChange={handleChange}
                placeholder="e.g. University of Benin"
                required
                className="w-full rounded-lg border border-[#ddd6c7] bg-[#fffdf9] px-4 py-3 text-sm outline-none transition focus:border-[#1b4332]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#181815]">
                Department
              </label>

              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g. Computer Engineering"
                required
                className="w-full rounded-lg border border-[#ddd6c7] bg-[#fffdf9] px-4 py-3 text-sm outline-none transition focus:border-[#1b4332]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#181815]">
                Level
              </label>

              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-[#ddd6c7] bg-[#fffdf9] px-4 py-3 text-sm outline-none transition focus:border-[#1b4332]"
              >
                <option value="">Select your level</option>
                <option value="100 Level">100 Level</option>
                <option value="200 Level">200 Level</option>
                <option value="300 Level">300 Level</option>
                <option value="400 Level">400 Level</option>
                <option value="500 Level">500 Level</option>
                <option value="600 Level">600 Level</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={saving}
              loadingLabel="Saving..."
            >
              Continue
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function CompleteProfile() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f3ec]">
        <p className="text-sm text-[#57544d]">Loading...</p>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return <CompleteProfileForm key={user.id} user={user} />;
}
