import { useState, type FormEvent } from "react";
import type { Comment, User } from "../types/models";

interface TaskCommentsProps {
  taskId: string;
  users: User[];
}

export const TaskComments = ({ taskId, users }: TaskCommentsProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [content, setContent] = useState("");
  const [comments, setComments] = useState<Comment[]>(() => [
    {
      _id: "mock-comment-1",
      organizationId: "mock-organization",
      taskId,
      authorId: users[0]?._id ?? "unknown-author",
      content: "The next step is to review the latest task details.",
      createdAt: "2026-04-05T14:30:00.000Z",
      updatedAt: "2026-04-05T14:30:00.000Z",
    },
    {
      _id: "mock-comment-2",
      organizationId: "mock-organization",
      taskId,
      authorId: users[1]?._id ?? "unknown-author",
      content: "I added a note so the team can track the progress.",
      createdAt: "2026-04-05T15:15:00.000Z",
      updatedAt: "2026-04-05T15:15:00.000Z",
    },
    {
      _id: "mock-comment-3",
      organizationId: "mock-organization",
      taskId,
      authorId: "deleted-user",
      content: "This comment demonstrates the deleted-author fallback.",
      createdAt: "2026-04-05T16:00:00.000Z",
      updatedAt: "2026-04-05T16:00:00.000Z",
    },
  ]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedContent = content.trim();
    if (!trimmedContent) {
      return;
    }

    const newComment: Comment = {
      _id: `temporary-comment-${Date.now()}`,
      organizationId: "mock-organization",
      taskId,
      authorId: users[0]?._id ?? "temporary-author",
      content: trimmedContent,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setComments((current) => [newComment, ...current]);
    setContent("");
  };

  return (
    <>
      <button
        className="rounded-[10px] px-4 py-2 text-sm font-medium text-ink transition hover:bg-slate-100 active:opacity-70"
        onClick={() => setIsExpanded((current) => !current)}
        type="button"
      >
        {isExpanded
          ? "Hide Comments"
          : `Show Comments (${comments.length})`}
      </button>
      {isExpanded ? (
        <section className="mt-4 basis-full space-y-4 rounded-2xl border border-slate-200 p-4">
          <form className="space-y-3" onSubmit={handleSubmit}>
            <textarea
              className="min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 placeholder:text-[#94A3B880] transition hover:border-slate-300"
              onChange={(event) => setContent(event.target.value)}
              placeholder="Add a comment"
              value={content}
            />
            <button
              className="rounded-[12px] bg-ink px-4 py-3 font-medium text-white transition hover:opacity-80 active:opacity-70"
              type="submit"
            >
              Add comment
            </button>
          </form>
          <ul className="space-y-3">
            {comments.map((comment) => {
              const author = users.find(
                (candidate) => candidate._id === comment.authorId,
              );

              return (
                <li
                  className="rounded-2xl border border-slate-200 p-4"
                  key={comment._id}
                >
                  <p className="text-sm font-medium text-ink">
                    {author
                      ? `${author.firstName} ${author.lastName}`
                      : "Unknown user"}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    {comment.content}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {new Date(comment.createdAt).toLocaleString()}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </>
  );
};
