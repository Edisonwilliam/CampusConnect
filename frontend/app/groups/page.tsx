"use client";

import { useAuth } from "../components/AuthProvider";
import { useToast } from "../components/ToastProvider";
import { Button, ButtonLink } from "../components/Button";
import { useCallback, useEffect, useState } from "react";
import { PlusIcon } from "../components/Icons";
import {
  EmptyState,
  ErrorState,
  ListingGridSkeleton,
} from "../components/StateViews";
import { fetchApi } from "../lib/api";

type StudyGroup = {
  id: number;
  name: string;
  course: string;
  level: string;
  description: string;
  members: number;
  meetingDay: string;
  meetingTime: string;
  location: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
  };
};

export default function StudyGroupsPage() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    course: "",
    level: "",
    description: "",
    meetingDay: "",
    meetingTime: "",
    location: "",
  });

  const fetchStudyGroups = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<StudyGroup[]>("/study-groups", {
        cache: "no-store",
        signal,
      });
      setStudyGroups(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (signal?.aborted) return;

      console.error("Error fetching study groups:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load study groups."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchApi<StudyGroup[]>("/study-groups", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((data) => {
        setStudyGroups(data);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error("Error fetching study groups:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load study groups."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => {
      controller.abort();
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!isAuthenticated) {
      return;
    }

    setSubmitting(true);

    try {
      const data = await fetchApi<StudyGroup>("/study-groups", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      setStudyGroups((prev) => [data, ...prev]);

      setFormData({
        name: "",
        course: "",
        level: "",
        description: "",
        meetingDay: "",
        meetingTime: "",
        location: "",
      });

      setShowForm(false);
      toast.success("Study group created!", data.name);
    } catch (error) {
      console.error("Error creating study group:", error);

      toast.error(
        "Couldn't create study group",
        error instanceof Error ? error.message : "Failed to create study group."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-5 border-b border-[#ddd6c7] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#c85a17]">
              Section D
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold text-[#181815] sm:text-4xl">
              Study Groups
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-[#57544d]">
              Find study groups, connect with other students, and
              learn together.
            </p>
          </div>

          {isAuthenticated && (
            <Button
              variant={showForm ? "secondary" : "primary"}
              size="md"
              onClick={() => setShowForm(!showForm)}
            >
              <PlusIcon size={16} />
              <span>{showForm ? "Close Form" : "Add Study Group"}</span>
            </Button>
          )}
        </div>

        {showForm && (
          <div className="mb-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Create Study Group
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Create a study group and invite other students to
              learn together.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-6 grid gap-5 sm:grid-cols-2"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Group Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Computer Engineering Study Group"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Course
                </label>

                <input
                  type="text"
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                  placeholder="Computer Engineering"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Level
                </label>

                <input
                  type="text"
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  placeholder="300 Level"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Meeting Day
                </label>

                <input
                  type="text"
                  name="meetingDay"
                  value={formData.meetingDay}
                  onChange={handleChange}
                  placeholder="Saturday"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Meeting Time
                </label>

                <input
                  type="text"
                  name="meetingTime"
                  value={formData.meetingTime}
                  onChange={handleChange}
                  placeholder="4 PM"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Location
                </label>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="UNIBEN Library"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe what the study group is about..."
                  rows={4}
                  required
                  className="w-full resize-none rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  loadingLabel="Creating..."
                >
                  Create Study Group
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <ListingGridSkeleton
            count={6}
            columns="grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          />
        ) : error ? (
          <ErrorState
            title="Could not load study groups"
            message={error}
            onRetry={() => fetchStudyGroups()}
          />
        ) : studyGroups.length === 0 ? (
          <EmptyState
            title="No study groups yet"
            description="Be the first to create a study group."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {studyGroups.map((group) => (
              <article
                key={group.id}
                className="flex flex-col rounded-xl border border-[#ddd6c7] bg-[#fffdf9] p-6 transition-colors hover:border-[#1b4332]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-md bg-[#ede8dc] px-2.5 py-1 font-mono text-[11px] font-medium text-[#181815]">
                    {group.course}
                  </span>

                  <span className="font-mono text-xs text-[#7a756b]">
                    {group.level}
                  </span>
                </div>

                <h2 className="font-display mt-4 text-xl font-semibold text-[#181815]">
                  {group.name}
                </h2>

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#57544d]">
                  {group.description}
                </p>

                <div className="mt-5 space-y-2 text-sm text-[#57544d]">
                  <p>
                    <span className="font-semibold text-[#181815]">
                      Members:
                    </span>{" "}
                    <span className="font-mono">{group.members}</span>
                  </p>

                  <p>
                    <span className="font-semibold text-[#181815]">
                      Meeting:
                    </span>{" "}
                    {group.meetingDay} at {group.meetingTime}
                  </p>

                  <p>
                    <span className="font-semibold text-[#181815]">
                      Location:
                    </span>{" "}
                    {group.location}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#ede8dc] pt-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#7a756b]">
                    Created by
                  </p>

                  <p className="mt-1 text-sm font-medium text-[#181815]">
                    {group.user.firstName} {group.user.lastName}
                  </p>
                </div>

                <ButtonLink
                  href={`/groups/${group.id}`}
                  variant="primary"
                  size="md"
                  fullWidth
                  className="mt-6"
                >
                  View Study Group
                </ButtonLink>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
