import { useState, type FormEvent } from "react";
import { useAuth } from "../hooks/useAuth";
import { commentService } from "../services/commentService";
import type { Comment, User } from "../types/models";
import { canManageComment } from "../utils/permissions";

interface TaskCommentsProps {
  taskId: string;
  users: User[];
  commentCount?: number; // Optional property to hold the count of comments for the task
}

export const TaskComments = ({ taskId, users, commentCount }: TaskCommentsProps) => {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const handleToggle = async () => {
    const nextExpanded = !isExpanded;
    setIsExpanded(nextExpanded);

    if (!nextExpanded || commentsLoaded || loading) {
      return;
    }

    setLoading(true);
    setLoadError(null);

    try {
      const loadedComments = await commentService.list(taskId);
      setComments(loadedComments);
      setCommentsLoaded(true);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Unable to load comments",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedContent = content.trim();
    if (!trimmedContent) {
      return;
    }

    setCreateError(null);

    try {
      const newComment = await commentService.create(taskId, {
        content: trimmedContent,
      });
      setComments((current) => [newComment, ...current]);
      setContent("");
    } catch (error) {
      setCreateError(
        error instanceof Error ? error.message : "Unable to create comment",
      );
    }
  };

  const handleEdit = (comment: Comment) => {
    setEditingCommentId(comment._id);
    setEditingContent(comment.content);
    setActionError(null);
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditingContent("");
    setActionError(null);
  };

  const handleSave = async (commentId: string) => {
    const trimmedContent = editingContent.trim();
    if (!trimmedContent) {
      return;
    }

    setActionError(null);

    try {
      const updatedComment = await commentService.update(taskId, commentId, {
        content: trimmedContent,
      });
      setComments((current) =>
        current.map((comment) =>
          comment._id === commentId ? updatedComment : comment,
        ),
      );
      setEditingCommentId(null);
      setEditingContent("");
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update comment",
      );
    }
  };

  const handleDelete = async (commentId: string) => {
    setActionError(null);

    try {
      await commentService.delete(taskId, commentId);
      setComments((current) =>
        current.filter((comment) => comment._id !== commentId),
      );
      if (editingCommentId === commentId) {
        setEditingCommentId(null);
        setEditingContent("");
      }
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete comment",
      );
    }
  };

  return (
    <>
      <button
        className="rounded-[10px] px-4 py-2 text-sm font-medium text-ink transition hover:bg-slate-100 active:opacity-70"
        onClick={handleToggle}
        type="button"
      >
        {isExpanded
          ? "Hide Comments"
          : `Show Comments (${commentCount})`}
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
          {loading ? (
            <p className="text-sm text-slate-500">Loading comments...</p>
          ) : null}
          {loadError ? (
            <p className="text-sm text-danger">{loadError}</p>
          ) : null}
          {createError ? (
            <p className="text-sm text-danger">{createError}</p>
          ) : null}
          {actionError ? (
            <p className="text-sm text-danger">{actionError}</p>
          ) : null}
          <ul className="space-y-3">
            {comments.map((comment) => {
              const author = users.find(
                (candidate) => candidate._id === comment.authorId,
              );
              const canManage = canManageComment(user, comment);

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
                  {editingCommentId === comment._id ? (
                    <form
                      className="mt-2 space-y-2"
                      onSubmit={(event) => {
                        event.preventDefault();
                        void handleSave(comment._id);
                      }}
                    >
                      <textarea
                        className="min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm placeholder:text-[#94A3B880] transition hover:border-slate-300"
                        onChange={(event) =>
                          setEditingContent(event.target.value)
                        }
                        value={editingContent}
                      />
                      <div className="flex flex-wrap gap-3">
                        <button
                          className="rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70"
                          type="submit"
                        >
                          Save
                        </button>
                        <button
                          className="rounded-[10px] px-4 py-2 text-sm font-normal text-danger transition hover:bg-rose-50 active:opacity-70"
                          onClick={handleCancelEdit}
                          type="button"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <p className="mt-2 text-sm text-slate-600">
                      {comment.content}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-slate-500">
                    {new Date(comment.createdAt).toLocaleString()}
                  </p>
                  {canManage && editingCommentId !== comment._id ? (
                    <div className="mt-2 flex flex-wrap gap-3">
                      <button
                        className="rounded-[10px] px-4 py-2 text-sm font-medium text-ink transition hover:bg-slate-100 active:opacity-70"
                        onClick={() => handleEdit(comment)}
                        type="button"
                      >
                        Edit
                      </button>
                      <button
                        className="rounded-[10px] px-4 py-2 text-sm font-normal text-danger transition hover:bg-rose-50 active:opacity-70"
                        onClick={() => void handleDelete(comment._id)}
                        type="button"
                      >
                        Delete
                      </button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </>
  );
};
