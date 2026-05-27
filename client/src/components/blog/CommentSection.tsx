'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { HiHeart, HiReply, HiPencil, HiTrash, HiDotsHorizontal } from 'react-icons/hi';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import { useAppSelector } from '@/store/hooks';
import * as commentService from '@/services/commentService';
import { showToast } from '@/components/ui/Toast';
import { timeAgo } from '@/utils/formatDate';
import type { Comment } from '@/types';

interface CommentSectionProps {
  blogId: string;
}

export default function CommentSection({ blogId }: CommentSectionProps) {
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const fetchComments = async () => {
    try {
      const res = await commentService.getComments(blogId);
      setComments(res.data.data?.comments || res.data.data || []);
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blogId]);

  const handleAddComment = async () => {
    if (!commentText.trim() || submitting) return;
    setSubmitting(true);
    try {
      await commentService.addComment({ blog: blogId, content: commentText });
      setCommentText('');
      showToast('success', 'Comment posted!');
      fetchComments();
    } catch {
      showToast('error', 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (commentId: string) => {
    if (!replyText.trim()) return;
    try {
      await commentService.replyToComment(commentId, replyText);
      setReplyText('');
      setReplyingTo(null);
      showToast('success', 'Reply posted!');
      fetchComments();
    } catch {
      showToast('error', 'Failed to post reply');
    }
  };

  const handleEdit = async (commentId: string) => {
    if (!editText.trim()) return;
    try {
      await commentService.updateComment(commentId, editText);
      setEditingId(null);
      setEditText('');
      showToast('success', 'Comment updated!');
      fetchComments();
    } catch {
      showToast('error', 'Failed to update comment');
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!confirm('Delete this comment?')) return;
    try {
      await commentService.deleteComment(commentId);
      showToast('success', 'Comment deleted');
      fetchComments();
    } catch {
      showToast('error', 'Failed to delete comment');
    }
  };

  const totalCount = comments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0);

  return (
    <section className="py-10">
      <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6">Comments ({totalCount})</h2>

      {/* New comment */}
      {isAuthenticated && user ? (
        <div className="flex gap-3 mb-8 p-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)]">
          <Avatar src={user.avatar} name={user.name} size="sm" />
          <div className="flex-1">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
              className="w-full p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 resize-none"
            />
            <div className="flex justify-end mt-2">
              <Button variant="primary" size="sm" disabled={!commentText.trim()} loading={submitting} onClick={handleAddComment}>
                Post Comment
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-8 p-6 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] text-center">
          <p className="text-[var(--text-secondary)]">
            <a href="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">Sign in</a> to leave a comment
          </p>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-[var(--bg-secondary)]" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 bg-[var(--bg-secondary)] rounded" />
                <div className="h-4 w-full bg-[var(--bg-secondary)] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Comment list */
        <div className="space-y-6">
          {comments.map((comment) => (
            <motion.div key={comment._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
              <Link href={`/profile/${comment.author.username}`}>
                <Avatar src={comment.author.avatar} name={comment.author.name} size="sm" className="hover:opacity-80 transition-opacity" />
              </Link>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Link href={`/profile/${comment.author.username}`} className="font-semibold text-sm text-[var(--text-primary)] hover:text-primary-500 hover:underline transition-all">
                    {comment.author.name}
                  </Link>
                  <span className="text-xs text-[var(--text-secondary)]">{timeAgo(comment.createdAt)}</span>
                  {comment.isEdited && <span className="text-xs text-[var(--text-secondary)]">(edited)</span>}
                </div>

                {editingId === comment._id ? (
                  <div>
                    <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={2}
                      className="w-full p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 resize-none" />
                    <div className="flex gap-2 mt-1">
                      <Button variant="primary" size="sm" onClick={() => handleEdit(comment._id)}>Save</Button>
                      <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{comment.content}</p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-3 mt-2">
                  <button className="flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-primary-500 transition-colors">
                    <HiHeart className="w-3.5 h-3.5" /> {comment.likesCount}
                  </button>
                  {isAuthenticated && (
                    <button onClick={() => { setReplyingTo(replyingTo === comment._id ? null : comment._id); setReplyText(''); }}
                      className="flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-primary-500 transition-colors">
                      <HiReply className="w-3.5 h-3.5" /> Reply
                    </button>
                  )}
                  {user?._id === comment.author._id && (
                    <>
                      <button onClick={() => { setEditingId(comment._id); setEditText(comment.content); }}
                        className="flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-primary-500 transition-colors">
                        <HiPencil className="w-3 h-3" /> Edit
                      </button>
                      <button onClick={() => handleDelete(comment._id)}
                        className="flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-red-500 transition-colors">
                        <HiTrash className="w-3 h-3" /> Delete
                      </button>
                    </>
                  )}
                </div>

                {/* Reply input */}
                {replyingTo === comment._id && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 flex gap-2">
                    <input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write a reply..."
                      className="flex-1 px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500/50" />
                    <Button variant="primary" size="sm" onClick={() => handleReply(comment._id)} disabled={!replyText.trim()}>Reply</Button>
                  </motion.div>
                )}

                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="mt-4 ml-4 pl-4 border-l-2 border-[var(--border)] space-y-4">
                    {comment.replies.map((reply) => (
                      <div key={reply._id} className="flex gap-3">
                        <Link href={`/profile/${reply.author.username}`}>
                          <Avatar src={reply.author.avatar} name={reply.author.name} size="xs" className="hover:opacity-80 transition-opacity" />
                        </Link>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Link href={`/profile/${reply.author.username}`} className="font-semibold text-sm text-[var(--text-primary)] hover:text-primary-500 hover:underline transition-all">
                              {reply.author.name}
                            </Link>
                            <span className="text-xs text-[var(--text-secondary)]">{timeAgo(reply.createdAt)}</span>
                          </div>
                          <p className="text-sm text-[var(--text-secondary)]">{reply.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {comments.length === 0 && !loading && (
            <div className="text-center py-10">
              <HiDotsHorizontal className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-2 opacity-30" />
              <p className="text-[var(--text-secondary)]">No comments yet. Be the first!</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
