'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { commentApi, followApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatDate } from '@/lib/utils';
import { Heart, Trash2, Edit2, Check, X, MessageCircle, UserPlus, UserCheck, Reply } from 'lucide-react';
import type { Comment } from '@/types';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface Props {
  animeId: number;
}

interface CommentItemProps {
  comment: Comment;
  animeId: number;
  currentUserId?: string;
  isAdmin?: boolean;
  followingIds: Set<string>;
  onFollowToggle: (userId: string) => void;
  isReply?: boolean;
}

function CommentItem({
  comment,
  animeId,
  currentUserId,
  isAdmin,
  followingIds,
  onFollowToggle,
  isReply = false,
}: CommentItemProps) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [replying, setReplying] = useState(false);
  const [replyContent, setReplyContent] = useState('');

  const likeMutation = useMutation({
    mutationFn: () => commentApi.toggleLike(comment._id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comments', animeId] }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => commentApi.delete(comment._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', animeId] });
      toast.success('Comment deleted');
    },
  });

  const editMutation = useMutation({
    mutationFn: () => commentApi.update(comment._id, editContent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', animeId] });
      setEditing(false);
      toast.success('Comment updated');
    },
  });

  const replyMutation = useMutation({
    mutationFn: () => commentApi.create(animeId, replyContent, comment._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', animeId] });
      setReplyContent('');
      setReplying(false);
      toast.success('Reply posted!');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to post reply'),
  });

  const followMutation = useMutation({
    mutationFn: () => followApi.toggle(comment.user._id),
    onSuccess: (res) => {
      onFollowToggle(comment.user._id);
      toast.success(res.data.following ? `Following ${comment.user.username}` : `Unfollowed ${comment.user.username}`);
    },
  });

  const isLiked = currentUserId ? comment.likes.includes(currentUserId) : false;
  const canDelete = currentUserId === comment.user._id || isAdmin;
  const canEdit = currentUserId === comment.user._id;
  const canFollow = currentUserId && currentUserId !== comment.user._id;
  const isFollowing = followingIds.has(comment.user._id);

  return (
    <div className={cn('flex gap-3', isReply ? 'pl-4 border-l-2 border-gray-800' : 'p-4 bg-gray-900 rounded-xl')}>
      {/* Avatar */}
      <div className="shrink-0">
        {comment.user.avatar ? (
          <img
            src={comment.user.avatar}
            alt={comment.user.username}
            className="w-8 h-8 rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              (e.currentTarget.nextElementSibling as HTMLElement)?.removeAttribute('style');
            }}
          />
        ) : null}
        <div
          className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center text-sm font-bold"
          style={comment.user.avatar ? { display: 'none' } : undefined}
        >
          {comment.user.username[0].toUpperCase()}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-sm font-semibold text-white">{comment.user.username}</span>
          <span className="text-xs text-gray-500">{formatDate(comment.createdAt)}</span>
          {canFollow && (
            <button
              onClick={() => followMutation.mutate()}
              disabled={followMutation.isPending}
              className={cn(
                'flex items-center gap-1 text-xs transition-colors cursor-pointer',
                isFollowing ? 'text-purple-400 hover:text-gray-400' : 'text-gray-500 hover:text-purple-400'
              )}
            >
              {isFollowing ? <UserCheck className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        {editing ? (
          <div className="space-y-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-purple-500"
              rows={3}
            />
            <div className="flex gap-2">
              <button
                onClick={() => editMutation.mutate()}
                disabled={editMutation.isPending}
                className="flex items-center gap-1 text-xs text-green-400 hover:text-green-300 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Save
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-300 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-300 text-sm leading-relaxed">{comment.content}</p>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 mt-2">
          {currentUserId && (
            <button
              onClick={() => likeMutation.mutate()}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-pink-400 transition-colors cursor-pointer"
            >
              <Heart className={cn('w-3.5 h-3.5', isLiked && 'fill-pink-500 text-pink-500')} />
              {comment.likesCount}
            </button>
          )}
          {currentUserId && !isReply && (
            <button
              onClick={() => setReplying(!replying)}
              className={cn(
                'flex items-center gap-1 text-xs transition-colors cursor-pointer',
                replying ? 'text-purple-400' : 'text-gray-400 hover:text-purple-400'
              )}
            >
              <Reply className="w-3.5 h-3.5" />
              Reply
            </button>
          )}
          {canEdit && !editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-400 transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => deleteMutation.mutate()}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Reply box */}
        {replying && (
          <div className="mt-3 space-y-2">
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder={`Reply to ${comment.user.username}...`}
              maxLength={1000}
              rows={2}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-purple-500 placeholder-gray-500"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => replyMutation.mutate()}
                disabled={!replyContent.trim() || replyMutation.isPending}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-xs font-medium transition-colors"
              >
                {replyMutation.isPending ? 'Posting...' : 'Post Reply'}
              </button>
              <button
                onClick={() => { setReplying(false); setReplyContent(''); }}
                className="px-3 py-1.5 text-xs text-gray-400 hover:text-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Nested replies */}
        {!isReply && comment.replies && comment.replies.length > 0 && (
          <div className="mt-3 space-y-3">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply._id}
                comment={reply}
                animeId={animeId}
                currentUserId={currentUserId}
                isAdmin={isAdmin}
                followingIds={followingIds}
                onFollowToggle={onFollowToggle}
                isReply
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CommentsSection({ animeId }: Props) {
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [content, setContent] = useState('');
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [page] = useState(1);

  const { data: followingData } = useQuery({
    queryKey: ['following'],
    queryFn: () => followApi.getFollowing(),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    const list: { _id: string }[] = followingData?.data?.following || [];
    setFollowingIds(new Set(list.map((u) => u._id)));
  }, [followingData]);

  const { data, isLoading } = useQuery({
    queryKey: ['comments', animeId, page],
    queryFn: () => commentApi.getByAnime(animeId, page),
  });

  const createMutation = useMutation({
    mutationFn: () => commentApi.create(animeId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', animeId] });
      setContent('');
      toast.success('Comment posted!');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to post comment'),
  });

  const comments: Comment[] = data?.data?.comments || [];

  const handleFollowToggle = (userId: string) => {
    setFollowingIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
    queryClient.invalidateQueries({ queryKey: ['following'] });
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-purple-400" />
        Comments
        {(data?.data?.pagination?.total ?? 0) > 0 && (
          <span className="text-sm text-gray-400 font-normal">({data?.data?.pagination?.total})</span>
        )}
      </h2>

      {/* Comment input */}
      {isAuthenticated ? (
        <div className="mb-6">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts about this anime..."
            maxLength={1000}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-500"
            rows={3}
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-500">{content.length}/1000</span>
            <button
              onClick={() => createMutation.mutate()}
              disabled={!content.trim() || createMutation.isPending}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors"
            >
              {createMutation.isPending ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 bg-gray-900 rounded-xl text-center">
          <p className="text-gray-400 text-sm">
            <Link href="/auth/login" className="text-purple-400 hover:underline">Login</Link>{' '}
            to post a comment
          </p>
        </div>
      )}

      {/* Comments list */}
      <div className="space-y-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 bg-gray-900 rounded-xl animate-pulse" />
            ))
          : comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                animeId={animeId}
                currentUserId={user?._id}
                isAdmin={user?.role === 'admin'}
                followingIds={followingIds}
                onFollowToggle={handleFollowToggle}
              />
            ))}
        {!isLoading && comments.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-8">No comments yet. Be the first!</p>
        )}
      </div>
    </div>
  );
}
