import type { Metadata } from "next";
import { RoomApp } from "@/components/rooms/RoomApp";
import { saaC03 } from "@/data/exam-papers/saa-c03";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Quiz Room: Play With Friends",
  description: "Make a free quiz room, send the invite link and answer the same JavaScript, React, DSA, system design or AWS questions together. When everyone has answered, reveal who picked what. No sign up.",
  path: "/quiz-room",
  keywords: ["group quiz", "quiz with friends", "multiplayer coding quiz", "AWS SAA-C03 group practice", "interview questions with friends"],
});

export default async function QuizRoomPage() {
  const { course } = await saaC03();
  return <RoomApp sections={course?.sections ?? []} />;
}
