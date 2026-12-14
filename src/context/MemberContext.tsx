import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { extractApiErrorMessage } from '../services/api.ts';
import { fetchMemberById, fetchMembers } from '../services/memberService.ts';
import type { Member } from '../types/skillswap.ts';

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface MemberContextValue {
  members: Member[];
  activeMember: Member | null;
  loadingMembers: boolean;
  memberError: string | null;
  switchMember: (memberId: string) => void;
  refreshActiveMember: () => Promise<void>;
  refreshAllMembers: () => Promise<void>;
  notifications: ToastNotification[];
  notify: (type: ToastNotification['type'], title: string, message: string) => void;
  dismissNotification: (id: string) => void;
}

const MemberContext = createContext<MemberContextValue | undefined>(undefined);

const ACTIVE_MEMBER_STORAGE_KEY = 'skillswap_active_member_id';

export function MemberProvider({ children }: { children: React.ReactNode }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [activeMemberId, setActiveMemberId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem(ACTIVE_MEMBER_STORAGE_KEY) || '';
    }
    return '';
  });
  const [loadingMembers, setLoadingMembers] = useState<boolean>(true);
  const [memberError, setMemberError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastNotification['type'], title: string, message: string) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setNotifications((prev) => [...prev, { id, type, title, message }]);
      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((item) => item.id !== id));
      }, 6000);
    },
    [],
  );

  const refreshAllMembers = useCallback(async () => {
    try {
      setMemberError(null);
      const list = await fetchMembers();
      setMembers(list);
      setActiveMemberId((currentId) => {
        if (currentId && list.some((m) => m.id === currentId)) {
          return currentId;
        }
        const firstId = list[0]?.id || '';
        if (firstId && typeof window !== 'undefined') {
          window.localStorage.setItem(ACTIVE_MEMBER_STORAGE_KEY, firstId);
        }
        return firstId;
      });
    } catch (err) {
      setMemberError(extractApiErrorMessage(err, 'Could not load demo members.'));
    } finally {
      setLoadingMembers(false);
    }
  }, []);

  const refreshActiveMember = useCallback(async () => {
    if (!activeMemberId) {
      await refreshAllMembers();
      return;
    }
    try {
      const updated = await fetchMemberById(activeMemberId);
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch {
      await refreshAllMembers();
    }
  }, [activeMemberId, refreshAllMembers]);

  const switchMember = useCallback(
    (memberId: string) => {
      setActiveMemberId(memberId);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(ACTIVE_MEMBER_STORAGE_KEY, memberId);
      }
      void fetchMemberById(memberId)
        .then((fresh) => {
          setMembers((prev) => prev.map((m) => (m.id === fresh.id ? fresh : m)));
        })
        .catch(() => {
          // Non-blocking background sync
        });
    },
    [],
  );

  useEffect(() => {
    void refreshAllMembers();
  }, [refreshAllMembers]);

  const activeMember = members.find((m) => m.id === activeMemberId) ?? members[0] ?? null;

  return (
    <MemberContext.Provider
      value={{
        members,
        activeMember,
        loadingMembers,
        memberError,
        switchMember,
        refreshActiveMember,
        refreshAllMembers,
        notifications,
        notify,
        dismissNotification,
      }}
    >
      {children}
    </MemberContext.Provider>
  );
}

export function useMember() {
  const ctx = useContext(MemberContext);
  if (!ctx) {
    throw new Error('useMember must be used inside a MemberProvider.');
  }
  return ctx;
}
