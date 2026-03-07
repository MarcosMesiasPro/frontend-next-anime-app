'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import {
  Users, MessageSquare, Shield, Trash2, Ban, UserCheck,
  ChevronLeft, ChevronRight, Search, Plus, Edit2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '@/lib/utils';
import type { User, Comment } from '@/types';

type AdminTab = 'stats' | 'users' | 'comments';

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: any; color: string }) {
  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">{label}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}

function UserRow({ user, onBlock, onDelete, onEdit }: {
  user: User;
  onBlock: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (user: User) => void;
}) {
  return (
    <tr className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center text-xs font-bold shrink-0">
            {user.username[0].toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-white">{user.username}</p>
            <p className="text-xs text-gray-400">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
          user.role === 'admin' ? 'bg-yellow-900/50 text-yellow-300' : 'bg-gray-700 text-gray-300'
        }`}>
          {user.role}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className={`text-xs px-2 py-0.5 rounded-full ${
          user.isBlocked ? 'bg-red-900/50 text-red-300' : 'bg-green-900/50 text-green-300'
        }`}>
          {user.isBlocked ? 'Blocked' : 'Active'}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-gray-400">{formatDate(user.createdAt)}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <button onClick={() => onEdit(user)} className="p-1.5 hover:bg-gray-700 rounded transition-colors text-gray-400 hover:text-blue-400">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => onBlock(user._id)} className="p-1.5 hover:bg-gray-700 rounded transition-colors text-gray-400 hover:text-yellow-400">
            {user.isBlocked ? <UserCheck className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
          </button>
          <button onClick={() => onDelete(user._id)} className="p-1.5 hover:bg-gray-700 rounded transition-colors text-gray-400 hover:text-red-400">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function UserModal({ user, onClose, onSave }: { user: User | null; onClose: () => void; onSave: (data: Partial<User>) => void }) {
  const [form, setForm] = useState({
    username: user?.username || '',
    email: user?.email || '',
    role: user?.role || 'user',
    isBlocked: user?.isBlocked || false,
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: Record<string, unknown> = { username: form.username, email: form.email, role: form.role, isBlocked: form.isBlocked };
    if (!user && form.password) data.password = form.password;
    onSave(data);
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-lg font-bold mb-5">{user ? 'Edit User' : 'Create User'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: 'Username', key: 'username', type: 'text' },
            { label: 'Email', key: 'email', type: 'email' },
            ...(!user ? [{ label: 'Password', key: 'password', type: 'password' }] : []),
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="block text-sm text-gray-300 mb-1">{label}</label>
              <input
                type={type}
                value={form[key as keyof typeof form] as string}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                required={key !== 'password' || !user}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          ))}
          <div>
            <label className="block text-sm text-gray-300 mb-1">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as 'user' | 'admin' })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {user && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isBlocked}
                onChange={(e) => setForm({ ...form, isBlocked: e.target.checked })}
                className="w-4 h-4 accent-purple-600"
              />
              <span className="text-sm text-gray-300">Blocked</span>
            </label>
          )}
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-medium transition-colors">
              {user ? 'Save Changes' : 'Create User'}
            </button>
            <button type="button" onClick={onClose} className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<AdminTab>('stats');
  const [userPage, setUserPage] = useState(1);
  const [commentPage, setCommentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [editUser, setEditUser] = useState<User | null | 'new'>('new' as any);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') router.push('/anime');
  }, [isAuthenticated, user, router]);

  const { data: stats } = useQuery({ queryKey: ['admin-stats'], queryFn: () => adminApi.getStats() });
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users', userPage, search],
    queryFn: () => adminApi.getUsers(userPage, search),
    enabled: tab === 'users',
  });
  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: ['admin-comments', commentPage],
    queryFn: () => adminApi.getComments(commentPage),
    enabled: tab === 'comments',
  });

  const blockMutation = useMutation({
    mutationFn: (id: string) => adminApi.blockUser(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success(res.data.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User deleted');
    },
    onError: () => toast.error('Failed to delete user'),
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteComment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-comments'] });
      toast.success('Comment deleted');
    },
  });

  const saveUserMutation = useMutation({
    mutationFn: (data: { id?: string; payload: Record<string, unknown> }) =>
      data.id ? adminApi.updateUser(data.id, data.payload) : adminApi.createUser(data.payload as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setShowModal(false);
      toast.success('User saved!');
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed'),
  });

  const s = stats?.data?.stats;
  const users: User[] = usersData?.data?.users || [];
  const comments: Comment[] = commentsData?.data?.comments || [];
  const userPagination = usersData?.data?.pagination;
  const commentPagination = commentsData?.data?.pagination;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="flex items-center gap-3 mb-8">
          <Shield className="w-7 h-7 text-yellow-400" />
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-800 mb-8">
          {(['stats', 'users', 'comments'] as AdminTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
                tab === t ? 'border-purple-500 text-white' : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Stats */}
        {tab === 'stats' && s && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Users" value={s.totalUsers} icon={Users} color="bg-purple-600" />
            <StatCard label="Admin Users" value={s.adminUsers} icon={Shield} color="bg-yellow-600" />
            <StatCard label="Blocked Users" value={s.blockedUsers} icon={Ban} color="bg-red-600" />
            <StatCard label="Total Comments" value={s.totalComments} icon={MessageSquare} color="bg-blue-600" />
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div>
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setUserPage(1); }}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <button
                onClick={() => { setEditUser(null); setShowModal(true); }}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" /> New User
              </button>
            </div>

            <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-800/50">
                      {['User', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {usersLoading
                      ? Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="border-b border-gray-800">
                            <td colSpan={5} className="px-4 py-3">
                              <div className="h-8 bg-gray-800 rounded animate-pulse" />
                            </td>
                          </tr>
                        ))
                      : users.map((u) => (
                          <UserRow
                            key={u._id}
                            user={u}
                            onBlock={(id) => blockMutation.mutate(id)}
                            onDelete={(id) => deleteMutation.mutate(id)}
                            onEdit={(u) => { setEditUser(u); setShowModal(true); }}
                          />
                        ))}
                  </tbody>
                </table>
              </div>

              {userPagination && userPagination.pages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
                  <p className="text-xs text-gray-400">Total: {userPagination.total}</p>
                  <div className="flex gap-2">
                    <button disabled={userPage === 1} onClick={() => setUserPage(userPage - 1)}
                      className="p-1.5 rounded hover:bg-gray-700 disabled:opacity-40">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm text-gray-300 px-2">{userPage}/{userPagination.pages}</span>
                    <button disabled={userPage >= userPagination.pages} onClick={() => setUserPage(userPage + 1)}
                      className="p-1.5 rounded hover:bg-gray-700 disabled:opacity-40">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Comments */}
        {tab === 'comments' && (
          <div className="space-y-3">
            {commentsLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-20 bg-gray-900 rounded-xl animate-pulse" />
                ))
              : comments.map((comment) => (
                  <div key={comment._id} className="bg-gray-900 rounded-xl p-4 border border-gray-800 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-purple-400">{comment.user?.username}</span>
                        <span className="text-xs text-gray-500">on Anime #{comment.animeId}</span>
                        <span className="text-xs text-gray-500">{formatDate(comment.createdAt)}</span>
                      </div>
                      <p className="text-sm text-gray-300 line-clamp-2">{comment.content}</p>
                      <p className="text-xs text-gray-500 mt-1">{comment.likesCount} likes</p>
                    </div>
                    <button
                      onClick={() => deleteCommentMutation.mutate(comment._id)}
                      className="p-2 hover:bg-gray-700 rounded transition-colors text-gray-400 hover:text-red-400 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

            {commentPagination && commentPagination.pages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-6">
                <button disabled={commentPage === 1} onClick={() => setCommentPage(commentPage - 1)}
                  className="p-2 rounded hover:bg-gray-800 disabled:opacity-40">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-sm text-gray-300">{commentPage} / {commentPagination.pages}</span>
                <button disabled={commentPage >= commentPagination.pages} onClick={() => setCommentPage(commentPage + 1)}
                  className="p-2 rounded hover:bg-gray-800 disabled:opacity-40">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* User Modal */}
      {showModal && (
        <UserModal
          user={editUser as User | null}
          onClose={() => setShowModal(false)}
          onSave={(data) => saveUserMutation.mutate({
            id: (editUser as User)?._id,
            payload: data,
          })}
        />
      )}
    </div>
  );
}
