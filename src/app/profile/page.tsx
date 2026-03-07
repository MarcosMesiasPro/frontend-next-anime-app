'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { userApi, followApi } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import { Edit2, Save, X, Key, User, UserMinus } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '@/lib/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { FollowUser } from '@/types';

export default function ProfilePage() {
  const { user, isAuthenticated, updateUser } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const { data: likesData } = useQuery({
    queryKey: ['likesStats'],
    queryFn: () => followApi.getLikesStats(),
    enabled: isAuthenticated,
  });

  const { data: followingData } = useQuery({
    queryKey: ['following'],
    queryFn: () => followApi.getFollowing(),
    enabled: isAuthenticated,
  });

  const unfollowMutation = useMutation({
    mutationFn: (userId: string) => followApi.toggle(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['following'] });
      toast.success('Unfollowed');
    },
  });

  const likesGiven: number = likesData?.data?.likesGiven ?? 0;
  const likesReceived: number = likesData?.data?.likesReceived ?? 0;
  const following: FollowUser[] = followingData?.data?.following || [];

  const [profileForm, setProfileForm] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirm: '',
  });

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login');
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (user) {
      setProfileForm({ username: user.username, bio: user.bio, avatar: user.avatar });
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const res = await userApi.updateProfile(profileForm);
      updateUser(res.data.user);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await userApi.changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      toast.success('Password updated!');
      setChangingPwd(false);
      setPwdForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Password update failed');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-5">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-20 h-20 rounded-full object-cover ring-4 ring-gray-700"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    (e.currentTarget.nextElementSibling as HTMLElement)?.removeAttribute('style');
                  }}
                />
              ) : null}
              <div
                className="w-20 h-20 rounded-full bg-purple-700 flex items-center justify-center text-3xl font-bold ring-4 ring-gray-700"
                style={user.avatar ? { display: 'none' } : undefined}
              >
                {user.username[0].toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{user.username}</h1>
                <p className="text-gray-400 text-sm">{user.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  {user.role === 'admin' && (
                    <span className="text-xs bg-yellow-900/50 text-yellow-300 px-2 py-0.5 rounded-full">Admin</span>
                  )}
                  <span className="text-xs text-gray-500">Member since {formatDate(user.createdAt)}</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setEditing(!editing)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors"
            >
              {editing ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-purple-400">{user.favoriteAnimes?.length || 0}</p>
              <p className="text-sm text-gray-400 mt-1">Favorites</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-blue-400">{following.length}</p>
              <p className="text-sm text-gray-400 mt-1">Following</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-pink-400">{likesGiven}</p>
              <p className="text-sm text-gray-400 mt-1">Likes Given</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-yellow-400">{likesReceived}</p>
              <p className="text-sm text-gray-400 mt-1">Likes Received</p>
            </div>
          </div>

          {/* Edit Form */}
          {editing && (
            <div className="space-y-4 mb-8 p-6 bg-gray-800 rounded-xl">
              <h2 className="font-semibold text-gray-200 flex items-center gap-2">
                <User className="w-4 h-4" /> Edit Profile
              </h2>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Username</label>
                <input
                  type="text"
                  value={profileForm.username}
                  onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Bio</label>
                <textarea
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  maxLength={200}
                  rows={3}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Tell us about yourself..."
                />
                <p className="text-xs text-gray-500 mt-1">{profileForm.bio.length}/200</p>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Avatar URL</label>
                <input
                  type="url"
                  value={profileForm.avatar}
                  onChange={(e) => setProfileForm({ ...profileForm, avatar: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
              <button
                onClick={handleSaveProfile}
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}

          {/* Bio display */}
          {!editing && user.bio && (
            <div className="mb-8">
              <h2 className="font-semibold text-gray-200 mb-2">About</h2>
              <p className="text-gray-400 text-sm">{user.bio}</p>
            </div>
          )}

          {/* Following list */}
          {following.length > 0 && (
            <div className="mb-8">
              <h2 className="font-semibold text-gray-200 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />
                Following ({following.length})
              </h2>
              <div className="space-y-2">
                {following.map((f) => (
                  <div key={f._id} className="flex items-center justify-between bg-gray-800 rounded-xl px-4 py-3">
                    <div className="flex items-center gap-3">
                      {f.avatar ? (
                        <img
                          src={f.avatar}
                          alt={f.username}
                          className="w-8 h-8 rounded-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            (e.currentTarget.nextElementSibling as HTMLElement)?.removeAttribute('style');
                          }}
                        />
                      ) : null}
                      <div
                        className="w-8 h-8 rounded-full bg-purple-700 flex items-center justify-center text-sm font-bold"
                        style={f.avatar ? { display: 'none' } : undefined}
                      >
                        {f.username[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{f.username}</p>
                        {f.bio && <p className="text-xs text-gray-500 truncate max-w-xs">{f.bio}</p>}
                      </div>
                    </div>
                    <button
                      onClick={() => unfollowMutation.mutate(f._id)}
                      disabled={unfollowMutation.isPending}
                      className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 transition-colors"
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                      Unfollow
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Change Password */}
          <div>
            <button
              onClick={() => setChangingPwd(!changingPwd)}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors mb-4"
            >
              <Key className="w-4 h-4" />
              {changingPwd ? 'Cancel' : 'Change Password'}
            </button>

            {changingPwd && (
              <form onSubmit={handleChangePassword} className="space-y-3 p-6 bg-gray-800 rounded-xl">
                {[
                  { label: 'Current Password', key: 'currentPassword' },
                  { label: 'New Password', key: 'newPassword' },
                  { label: 'Confirm New Password', key: 'confirm' },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="block text-sm text-gray-300 mb-1">{label}</label>
                    <input
                      type="password"
                      required
                      minLength={key === 'currentPassword' ? 1 : 6}
                      value={pwdForm[key as keyof typeof pwdForm]}
                      onChange={(e) => setPwdForm({ ...pwdForm, [key]: e.target.value })}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                ))}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-5 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors"
                >
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
