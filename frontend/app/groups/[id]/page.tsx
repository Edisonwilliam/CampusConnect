"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "../../components/AuthProvider";
import { useToast } from "../../components/ToastProvider";
import { Button, ButtonLink } from "../../components/Button";
import { useCallback, useEffect, useState } from "react";
import { DetailSkeleton, ErrorState } from "../../components/StateViews";
import { fetchApi } from "../../lib/api";
import { ArrowLeftIcon, UsersIcon } from "../../components/Icons";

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

export default function StudyGroupDetailsPage() {
  const params = useParams();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [group, setGroup] = useState<StudyGroup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [membershipLoading, setMembershipLoading] = useState(false);

  const fetchStudyGroup = useCallback(async (signal?: AbortSignal) => {
    if (!params.id) return;
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const data = await fetchApi<StudyGroup>(`/study-groups/${params.id}`, {
        cache: "no-store",
        signal,
      });
      setGroup(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (signal?.aborted) return;

      console.error("Error fetching study group:", err);
      const msg = err instanceof Error ? err.message : "Failed to load study group";
      if (msg.toLowerCase().includes("not found")) {
        setNotFound(true);
      } else {
        setError(msg);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [params.id]);

  useEffect(() => {
    if (!params.id) return;
    const controller = new AbortController();
    fetchApi<StudyGroup>(`/study-groups/${params.id}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((data) => {
        setGroup(data);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error("Error fetching study group:", err);
        const msg =
          err instanceof Error ? err.message : "Failed to load study group";
        if (msg.toLowerCase().includes("not found")) {
          setNotFound(true);
        } else {
          setError(msg);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => {
      controller.abort();
    };
  }, [params.id]);

   useEffect(() => {
  if (!isAuthenticated || !params.id) {
    return;
  }

  const controller = new AbortController();

  const checkMembership = async () => {
    try {
      const data = await fetchApi<{ isMember: boolean }>(
        `/study-groups/${params.id}/membership`,
        { signal: controller.signal }
      );

      setIsMember(data.isMember);
    } catch (error) {
      if (
        error instanceof DOMException &&
        error.name === "AbortError"
      ) {
        return;
      }

      console.error("Error checking membership:", error);
    }
  };

  checkMembership();

  return () => {
    controller.abort();
  };
}, [params.id, isAuthenticated]);

  const handleJoin = async () => {
    if (!isAuthenticated) {
      toast.warning("Sign in required", "Please log in to join this study group.", "grp-join-auth");
      return;
    }

    setMembershipLoading(true);

    try {
      const data = await fetchApi<{ members: number }>(
        `/study-groups/${params.id}/join`,
        { method: "POST" }
      );

      setIsMember(true);

      setGroup((prev) =>
        prev
          ? {
              ...prev,
              members: data.members,
            }
          : prev
      );
      toast.success("Joined study group!", group?.name);
    } catch (error) {
      toast.error(
        "Couldn't join group",
        error instanceof Error ? error.message : "Failed to join study group."
      );
    } finally {
      setMembershipLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!isAuthenticated) {
      return;
    }

    setMembershipLoading(true);

    try {
      const data = await fetchApi<{ members: number }>(
        `/study-groups/${params.id}/leave`,
        { method: "DELETE" }
      );

      setIsMember(false);

      setGroup((prev) =>
        prev
          ? {
              ...prev,
              members: data.members,
            }
          : prev
      );
      toast.info("Left study group", group?.name);
    } catch (error) {
      toast.error(
        "Couldn't leave group",
        error instanceof Error ? error.message : "Failed to leave study group."
      );
    } finally {
      setMembershipLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/groups"
            className="mb-8 inline-flex items-center text-sm font-medium text-gray-600 hover:text-black"
          >
            ← Back to Study Groups
          </Link>

          <DetailSkeleton />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/groups"
            className="mb-8 inline-flex items-center text-sm font-medium text-gray-600 hover:text-black"
          >
            ← Back to Study Groups
          </Link>

          <ErrorState
            title="Could not load study group"
            message={error}
            onRetry={() => fetchStudyGroup()}
          />
        </div>
      </main>
    );
  }

  if (notFound || !group) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/groups"
            className="mb-8 inline-flex items-center text-sm font-medium text-gray-600 hover:text-black"
          >
            ← Back to Study Groups
          </Link>

          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <h1 className="text-2xl font-bold text-gray-900">
              Study group not found
            </h1>

            <p className="mt-2 text-gray-500">
              The study group you are looking for does not exist.
            </p>

            <ButtonLink href="/groups" variant="primary" size="md" className="mt-6">
              Browse Study Groups
            </ButtonLink>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f3ec] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/groups"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-[#57544d] hover:text-[#1b4332]"
        >
          <ArrowLeftIcon size={16} /> Back to Study Groups
        </Link>

        <div className="overflow-hidden rounded-xl border border-[#ddd6c7] bg-[#fffdf9]">
          <div className="border-b border-[#ede8dc] p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-md bg-[#ede8dc] px-3 py-1 font-mono text-xs font-medium text-[#181815]">
                {group.level}
              </span>

              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#57544d]">
                <UsersIcon size={15} />
                {group.members} members
              </span>
            </div>

            <h1 className="font-display text-3xl font-semibold text-[#181815] sm:text-4xl">
              {group.name}
            </h1>

            <p className="mt-2 font-medium text-[#1b4332]">
              {group.course}
            </p>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#57544d]">
              {group.description}
            </p>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
            <div>
              <p className="text-sm text-gray-500">
                Study Level
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {group.level}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Members
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {group.members} students
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Meeting Day
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {group.meetingDay}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Meeting Time
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {group.meetingTime}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Meeting Location
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {group.location}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Group Creator
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {group.user.firstName} {group.user.lastName}
              </p>
            </div>
          </div>

          <div className="border-t border-[#ede8dc] bg-[#f6f3ec] p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-[#181815]">
              {isMember
                ? "You are a member"
                : "Interested in joining?"}
            </h2>

            <p className="mt-1 text-sm text-[#57544d]">
              {isMember
                ? "You have joined this study group."
                : "Join this study group and start learning with other students."}
            </p>

            {!isAuthenticated ? (
              <ButtonLink href="/login" variant="primary" size="lg" className="mt-5 w-full sm:w-auto">
                Log in to Join
              </ButtonLink>
            ) : isMember ? (
              <Button
                variant="secondary"
                size="lg"
                loading={membershipLoading}
                loadingLabel="Leaving..."
                onClick={handleLeave}
                className="mt-5 w-full sm:w-auto"
              >
                Leave Group
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                loading={membershipLoading}
                loadingLabel="Joining..."
                onClick={handleJoin}
                className="mt-5 w-full sm:w-auto"
              >
                Join Group
              </Button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
