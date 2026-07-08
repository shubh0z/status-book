/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Member, TabType, Payment, Group } from "./types";
import {
  INITIAL_MEMBERS,
  calculateDaysLeft,
  getTodayDateString,
} from "./utils";
import DashboardView from "./components/DashboardView";
import AddMemberView from "./components/AddMemberView";
import ActiveMembersView from "./components/ActiveMembersView";
import DueMembersView from "./components/DueMembersView";
import GroupsView from "./components/GroupsView";
import LoginView from "./components/LoginView";
import { authClient } from "./lib/auth-client";

import {
  LayoutGrid,
  UserPlus,
  Clock,
  BookOpen,
  Sun,
  Moon,
  UsersRound,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  X,
  Trash2,
  ArrowLeft,
  LogOut,
  Loader2,
} from "lucide-react";

export default function App() {
  // Auth state
  const { data: session, isPending } = authClient.useSession();
  const isLoggedIn = !!session;

  const handleLogout = async () => {
    await authClient.signOut();
  };

  // Theme state
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("theme");
    return (saved as "dark" | "light") || "dark";
  });

  useEffect(() => {
    if (theme === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Initialize state with LocalStorage persistence
  const [members, setMembers] = useState<Member[]>(() => {
    const saved = localStorage.getItem("member_tracker_members");
    if (saved) {
      try {
        let parsed: Member[] = JSON.parse(saved);
        // Remove dummy members for testing
        parsed = parsed.filter(
          (m) =>
            !["mem_1", "mem_2", "mem_3", "mem_4", "mem_5", "mem_6"].includes(
              m.id,
            ),
        );
        // Check if any default members are missing by ID and append them
        const missing = INITIAL_MEMBERS.filter(
          (initM) => !parsed.some((m) => m.id === initM.id),
        );
        if (missing.length > 0) {
          return [...parsed, ...missing];
        }
        return parsed;
      } catch (e) {
        return INITIAL_MEMBERS;
      }
    }
    return INITIAL_MEMBERS;
  });

  const [historicalRevenue, setHistoricalRevenue] = useState<number>(() => {
    const saved = localStorage.getItem("member_tracker_historical_revenue");
    return saved ? parseFloat(saved) : 0;
  });

  useEffect(() => {
    localStorage.setItem(
      "member_tracker_historical_revenue",
      historicalRevenue.toString(),
    );
  }, [historicalRevenue]);

  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  // Groups state
  const [groups, setGroups] = useState<Group[]>(() => {
    const saved = localStorage.getItem("member_tracker_groups");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");

  const selectedGroupName = selectedGroupId
    ? groups.find((g) => g.id === selectedGroupId)?.name || null
    : null;

  const isDuplicateGroupName = groups.some(
    (g) => g.name.trim().toLowerCase() === newGroupName.trim().toLowerCase()
  );

  useEffect(() => {
    localStorage.setItem("member_tracker_groups", JSON.stringify(groups));
  }, [groups]);

  const handleAddGroup = (name: string) => {
    if (!name.trim()) return;
    if (
      groups.some(
        (g) => g.name.trim().toLowerCase() === name.trim().toLowerCase()
      )
    ) {
      return;
    }
    const newGroup: Group = {
      id: `grp_${Date.now()}`,
      name: name.trim(),
      createdAt: new Date().toISOString(),
    };
    setGroups((prev) => [newGroup, ...prev]);
  };

  const handleDeleteGroup = (id: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== id));
    if (selectedGroupId === id) {
      setSelectedGroupId(null);
      setActiveTab("groups");
    }
    setMembers((prev) => prev.map((m) => (m.groupId === id ? { ...m, groupId: undefined } : m)));
  };

  const handleEditGroup = (id: string, newName: string) => {
    if (!newName.trim()) return;
    if (
      groups.some(
        (g) =>
          g.id !== id &&
          g.name.trim().toLowerCase() === newName.trim().toLowerCase()
      )
    ) {
      return;
    }
    setGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, name: newName.trim() } : g))
    );
  };

  // Real today's date
  const simulatedToday = getTodayDateString();

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem("member_tracker_members", JSON.stringify(members));
  }, [members]);

  // Add Member Action
  const handleAddMember = (memberData: Omit<Member, "id" | "createdAt">) => {
    const newId = `mem_${Date.now()}`;
    const planName =
      memberData.tenure % 30 === 0
        ? `${memberData.tenure / 30} Month${memberData.tenure / 30 > 1 ? "s" : ""} Plan`
        : `${memberData.tenure} Days Plan`;

    let paymentDate = new Date().toISOString();
    if (memberData.startDate) {
      try {
        paymentDate = new Date(
          memberData.startDate + "T12:00:00",
        ).toISOString();
      } catch (e) {}
    }

    const initialPayment: Payment = {
      id: `pay_reg_${Date.now()}`,
      type: "REGISTRATION",
      date: paymentDate,
      planType: planName,
      amount: memberData.daysFee,
      duration: memberData.tenure,
    };

    const newMember: Member = {
      ...memberData,
      id: newId,
      createdAt: new Date().toISOString(),
      payments: [initialPayment],
      groupId: selectedGroupId || undefined,
    };

    setMembers((prev) => [newMember, ...prev]);
    // Keep them on tab or redirect
  };

  // Update/Edit Member Details Action
  const handleUpdateMember = (id: string, updatedData: Partial<Member>) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const merged = { ...m, ...updatedData };
          return merged;
        }
        return m;
      }),
    );
  };

  // Delete Member Action
  const handleDeleteMember = (id: string) => {
    const target = members.find((m) => m.id === id);
    if (!target) return;

    // Add deleted member's payments to historical revenue
    const memberPayments =
      target.payments?.reduce((sum, p) => sum + p.amount, 0) || target.daysFee;
    const memberAdmission = target.admissionFee || 0;
    setHistoricalRevenue((prev) => prev + memberPayments + memberAdmission);

    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  // Renew Subscription Action
  const handleRenewMember = (
    id: string,
    additionalDays: number,
    renewalFee: number,
  ) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const planName =
            additionalDays % 30 === 0
              ? `${additionalDays / 30} Month${additionalDays / 30 > 1 ? "s" : ""} Plan`
              : `${additionalDays} Days Plan`;

          const newPayment: Payment = {
            id: `pay_renew_${Date.now()}`,
            type: "RENEWAL",
            date: new Date().toISOString(),
            planType: planName,
            amount: renewalFee,
            duration: additionalDays,
          };

          // If no prior payments, fallback to lazily generated registration entry first, then append new payment
          let currentPayments = m.payments;
          if (!currentPayments || currentPayments.length === 0) {
            const oldPlanName =
              m.tenure % 30 === 0
                ? `${m.tenure / 30} Month${m.tenure / 30 > 1 ? "s" : ""} Plan`
                : `${m.tenure} Days Plan`;
            let payDate = m.createdAt;
            if (!payDate && m.startDate) {
              try {
                payDate = new Date(m.startDate + "T12:00:00").toISOString();
              } catch (e) {
                payDate = new Date().toISOString();
              }
            }
            currentPayments = [
              {
                id: `pay_default_${m.id}`,
                type: "REGISTRATION",
                date: payDate || new Date().toISOString(),
                planType: oldPlanName,
                amount: m.daysFee,
                duration: m.tenure,
              },
            ];
          }

          return {
            ...m,
            tenure: m.tenure + additionalDays,
            daysFee: renewalFee,
            payments: [newPayment, ...currentPayments],
          };
        }
        return m;
      }),
    );
  };

  // Compute active & due sums relative to simulated dates
  const filteredMembers = selectedGroupId
    ? members.filter((m) => m.groupId === selectedGroupId)
    : members.filter((m) => !m.groupId);

  const activeMembersCount = filteredMembers.filter(
    (m) => calculateDaysLeft(m.startDate, m.tenure, simulatedToday) > 0,
  ).length;

  const dueMembersCount = filteredMembers.filter(
    (m) => calculateDaysLeft(m.startDate, m.tenure, simulatedToday) <= 0,
  ).length;

  const sidebarTransition = {
    type: "spring",
    stiffness: 260,
    damping: 22,
    mass: 0.8,
  };

  if (isPending) {
    return (
      <div className="h-[100dvh] w-full bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <>
      {!isLoggedIn && <LoginView onLogin={() => {}} />}
      {isLoggedIn && (
        <div className="h-[100dvh] overflow-hidden bg-black text-zinc-100 flex flex-col md:flex-row font-sans">
          {/* Sidebar Spacer for Desktop */}
      <motion.div
        layout
        transition={sidebarTransition}
        className={`hidden md:flex shrink-0 ${isSidebarCollapsed ? "w-[104px]" : "w-64"}`}
      />

      {/* Sidebar for Desktop / Large devices */}
      <motion.aside
        layout
        transition={sidebarTransition}
        className={`hidden md:flex flex-col select-none z-40 fixed ${
          isSidebarCollapsed
            ? "w-[104px] h-screen py-6 items-center top-0 left-0 pointer-events-none"
            : "w-64 p-6 h-screen border-r border-zinc-900 justify-between left-0 top-0 bg-zinc-950 pointer-events-auto"
        }`}
      >
        <motion.div
          layout
          transition={sidebarTransition}
          className={`w-full ${isSidebarCollapsed ? "flex flex-col h-full pointer-events-none" : "space-y-8 pointer-events-auto"}`}
        >
          {/* Logo Brand / Header */}
          <motion.div
            layout
            transition={sidebarTransition}
            className={`flex ${
              isSidebarCollapsed
                ? "flex-col justify-center items-center gap-4 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800/80 shadow-2xl shadow-black/80 py-4 px-2.5 rounded-[28px] w-[72px] pointer-events-auto ml-8 mt-4"
                : "items-center justify-between gap-3 w-full"
            }`}
          >
            <motion.div
              layout
              transition={sidebarTransition}
              className="flex items-center gap-3"
            >
              <motion.span
                layout
                transition={sidebarTransition}
                className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-950/35"
              >
                <BookOpen size={18} />
              </motion.span>
              <AnimatePresence mode="popLayout">
                {!isSidebarCollapsed && (
                  <motion.div
                    initial={{ opacity: 0, x: -20, filter: "blur(4px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, x: -20, filter: "blur(4px)" }}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    <p className="font-extrabold text-white text-[18px] tracking-tight truncate pb-0.5">
                      {selectedGroupId && groups.find((g) => g.id === selectedGroupId)
                        ? groups.find((g) => g.id === selectedGroupId)!.name
                        : "Status Book"}
                    </p>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1.5 truncate">
                      Member Tracker
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            <motion.button
              layout
              transition={sidebarTransition}
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="text-zinc-500 hover:text-zinc-300 transition-colors shrink-0"
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen size={18} />
              ) : (
                <PanelLeftClose size={18} />
              )}
            </motion.button>
          </motion.div>

          {/* Desktop Navigation Links */}
          <motion.nav
            layout
            transition={sidebarTransition}
            className={`flex flex-col items-center ${
              isSidebarCollapsed
                ? "mb-auto mt-16 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800/80 shadow-2xl shadow-black/80 py-4 px-2.5 rounded-[36px] w-[72px] space-y-1.5 pointer-events-auto ml-8"
                : "space-y-1.5 pt-4 w-full"
            }`}
          >
            <motion.button
              layout
              transition={sidebarTransition}
              onClick={() => {
                if (selectedGroupId) {
                  setSelectedGroupId(null);
                  setActiveTab("groups");
                } else {
                  setActiveTab("groups");
                }
              }}
              className={`w-full flex items-center ${isSidebarCollapsed ? "justify-center p-3" : "gap-3 px-4 py-3"} rounded-2xl text-[14px] font-semibold transition-all duration-200 border cursor-pointer ${
                activeTab === "groups" && !selectedGroupId
                  ? "bg-zinc-900 text-white border-zinc-800/80"
                  : selectedGroupId
                    ? "bg-blue-500/10 text-blue-400 border-transparent"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/40 border-transparent"
              }`}
              title={isSidebarCollapsed ? (selectedGroupId ? "Back" : "Groups") : undefined}
            >
              <motion.div layout transition={sidebarTransition}>
                {selectedGroupId ? <ArrowLeft size={17} /> : <UsersRound size={17} />}
              </motion.div>
              <AnimatePresence mode="popLayout">
                {!isSidebarCollapsed && (
                  <motion.span
                    key={selectedGroupId ? "back" : "groups"}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="whitespace-nowrap"
                  >
                    {selectedGroupId ? "Back" : "Groups"}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              layout
              transition={sidebarTransition}
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center ${isSidebarCollapsed ? "justify-center p-3" : "gap-3 px-4 py-3"} rounded-2xl text-[14px] font-semibold transition-all duration-200 border cursor-pointer ${activeTab === "dashboard" ? "bg-zinc-900 text-white border-zinc-800/80" : "text-zinc-400 hover:text-white hover:bg-zinc-900/40 border-transparent"}`}
              title={isSidebarCollapsed ? "Dashboard" : undefined}
            >
              <motion.div layout transition={sidebarTransition}>
                <LayoutGrid size={17} />
              </motion.div>
              <AnimatePresence mode="popLayout">
                {!isSidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="whitespace-nowrap"
                  >
                    Dashboard
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              layout
              transition={sidebarTransition}
              onClick={() => setActiveTab("add")}
              className={`w-full flex items-center ${isSidebarCollapsed ? "justify-center p-3" : "gap-3 px-4 py-3"} rounded-2xl text-[14px] font-semibold transition-all duration-200 border cursor-pointer ${activeTab === "add" ? "bg-zinc-900 text-white border-zinc-800/80" : "text-zinc-400 hover:text-white hover:bg-zinc-900/40 border-transparent"}`}
              title={isSidebarCollapsed ? (selectedGroupName ? `Add ${selectedGroupName} Member` : "Add Member") : undefined}
            >
              <motion.div layout transition={sidebarTransition}>
                <UserPlus size={17} />
              </motion.div>
              <AnimatePresence mode="popLayout">
                {!isSidebarCollapsed && (
                  <motion.span
                    key={selectedGroupName ? `add-${selectedGroupId}` : "add-member"}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="whitespace-nowrap truncate max-w-[150px]"
                  >
                    {selectedGroupName ? `Add ${selectedGroupName}` : "Add Member"}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              layout
              transition={sidebarTransition}
              onClick={() => setActiveTab("due")}
              className={`w-full flex items-center ${isSidebarCollapsed ? "justify-center p-3" : "justify-between px-4 py-3"} rounded-2xl text-[14px] font-semibold transition-all duration-200 border cursor-pointer ${
                activeTab === "due"
                  ? dueMembersCount > 0
                    ? "bg-zinc-900 text-red-400 border-zinc-800/80 shadow-[0_0_12px_rgba(239,68,68,0.15)]"
                    : "bg-zinc-900 text-blue-400 border-zinc-800/80 shadow-[0_0_12px_rgba(59,130,246,0.15)]"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/40 border-transparent"
              }`}
              title={isSidebarCollapsed ? (selectedGroupName ? `Due ${selectedGroupName}` : "Due Members") : undefined}
            >
              <motion.div
                layout
                transition={sidebarTransition}
                className="flex items-center gap-3"
              >
                <Clock
                  size={17}
                  className={
                    activeTab === "due"
                      ? ""
                      : dueMembersCount > 0
                        ? "text-red-400/80 font-bold"
                        : ""
                  }
                />
                <AnimatePresence mode="popLayout">
                  {!isSidebarCollapsed && (
                    <motion.span
                      key={selectedGroupName ? `due-${selectedGroupId}` : "due-members"}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="whitespace-nowrap truncate max-w-[150px]"
                    >
                      {selectedGroupName ? `Due ${selectedGroupName}` : "Due Members"}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.button>

            <motion.button
              layout
              transition={sidebarTransition}
              onClick={() => setActiveTab("active")}
              className={`w-full flex items-center ${isSidebarCollapsed ? "justify-center p-3" : "gap-3 px-4 py-3"} rounded-2xl text-[14px] font-semibold transition-all duration-200 border cursor-pointer ${activeTab === "active" ? "bg-zinc-900 text-white border-zinc-800/80" : "text-zinc-400 hover:text-white hover:bg-zinc-900/40 border-transparent"}`}
              title={isSidebarCollapsed ? (selectedGroupName ? `Active ${selectedGroupName}` : "Active Members") : undefined}
            >
              <motion.div layout transition={sidebarTransition}>
                <Check size={17} />
              </motion.div>
              <AnimatePresence mode="popLayout">
                {!isSidebarCollapsed && (
                  <motion.span
                    key={selectedGroupName ? `active-${selectedGroupId}` : "active-members"}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="whitespace-nowrap truncate max-w-[150px]"
                  >
                    {selectedGroupName ? `Active ${selectedGroupName}` : "Active Members"}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </motion.nav>
        </motion.div>

        {/* Desktop Sidebar Footer */}
        <div className="pt-6 border-t border-zinc-900 w-full px-2">
          <motion.button
            layout
            transition={sidebarTransition}
            onClick={handleLogout}
            className={`w-full flex items-center ${isSidebarCollapsed ? "justify-center p-3" : "gap-3 px-4 py-3"} rounded-2xl text-[14px] font-semibold transition-all duration-200 border border-transparent text-zinc-500 hover:text-white hover:bg-zinc-900/40 cursor-pointer`}
            title={isSidebarCollapsed ? "Logout" : undefined}
          >
            <motion.div layout transition={sidebarTransition}>
              <LogOut size={17} />
            </motion.div>
            <AnimatePresence mode="popLayout">
              {!isSidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="whitespace-nowrap"
                >
                  Sign Out
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.aside>

      {/* Mobile Top Header Banner */}
      <header className="md:hidden bg-zinc-950 border-b border-zinc-900 px-6 py-4 flex justify-between items-center select-none shrink-0 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          {activeTab === "dashboard" && (
            <span className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white">
              <BookOpen size={15} />
            </span>
          )}
          <span className="font-extrabold text-white text-base tracking-tight truncate max-w-[150px]">
            {activeTab === "active"
              ? selectedGroupName ? `Active ${selectedGroupName} Members` : "Active Members"
              : activeTab === "due"
                ? selectedGroupName ? `Due ${selectedGroupName} Members` : "Due Members"
                : activeTab === "add"
                  ? selectedGroupName ? `Add ${selectedGroupName} Member` : "Add Member"
                  : activeTab === "groups"
                    ? "Groups"
                    : selectedGroupName || "Status Book"}
          </span>
        </div>

        {/* Mobile Actions Shortcut - Unified together */}
        <div className="flex items-center gap-2">
          {activeTab === "groups" && groups.length > 0 && (
            <button
              onClick={() => setIsCreateGroupModalOpen(true)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
            >
              <Plus size={14} />
              <span>Create Group</span>
            </button>
          )}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 transition cursor-pointer hover:text-white"
            title={
              theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
          >
            {theme === "dark" ? (
              <Sun size={14} className="text-amber-500" />
            ) : (
              <Moon size={14} className="text-indigo-400" />
            )}
          </button>
          <button
            onClick={handleLogout}
            className="w-8 h-8 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-500 transition cursor-pointer hover:text-white hover:bg-zinc-800"
            title="Logout"
          >
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {/* Main Content Area Container */}
      <main className="flex-1 flex flex-col justify-between overflow-y-auto overflow-x-hidden w-full pb-24 md:pb-6 relative">
        <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8 relative">
          {/* Desktop Global Actions (Theme) */}
          <div className="hidden md:flex absolute top-6 md:top-8 right-4 sm:right-6 md:right-8 items-center gap-3 z-10">
            {activeTab === "groups" && groups.length > 0 && (
              <button
                onClick={() => setIsCreateGroupModalOpen(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
              >
                <Plus size={16} />
                <span>Create Group</span>
              </button>
            )}
            <button
              onClick={toggleTheme}
              title={
                theme === "dark"
                  ? "Switch to Light Mode"
                  : "Switch to Dark Mode"
              }
              className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun size={18} className="text-amber-500" />
              ) : (
                <Moon size={18} className="text-indigo-400" />
              )}
            </button>
          </div>

          {/* Main Tab Routers */}
          {activeTab === "dashboard" && (
            <DashboardView
              members={filteredMembers}
              activeCount={activeMembersCount}
              dueCount={dueMembersCount}
              simulatedToday={simulatedToday}
              onNavigate={(tab) => setActiveTab(tab)}
              historicalRevenue={selectedGroupId ? 0 : historicalRevenue}
            />
          )}

          {activeTab === "add" && (
            <AddMemberView
              onAddMember={handleAddMember}
              simulatedToday={simulatedToday}
              groupName={selectedGroupName}
            />
          )}

          {activeTab === "active" && (
            <ActiveMembersView
              members={filteredMembers}
              simulatedToday={simulatedToday}
              onUpdateMember={handleUpdateMember}
              onDeleteMember={handleDeleteMember}
              onRenewMember={handleRenewMember}
              groupName={selectedGroupName}
            />
          )}

          {activeTab === "due" && (
            <DueMembersView
              members={filteredMembers}
              simulatedToday={simulatedToday}
              onRenewMember={handleRenewMember}
              onDeleteMember={handleDeleteMember}
              onUpdateMember={handleUpdateMember}
              groupName={selectedGroupName}
            />
          )}

          {activeTab === "groups" && (
            <GroupsView
              groups={groups}
              onDeleteGroup={handleDeleteGroup}
              onEditGroup={handleEditGroup}
              onOpenCreateModal={() => setIsCreateGroupModalOpen(true)}
              onSelectGroup={(id) => {
                setSelectedGroupId(id);
                setActiveTab("dashboard");
              }}
            />
          )}
        </div>
      </main>

      {/* Mobile Botton Navigation Bar (Modern floating pill layout) */}
      <nav className="md:hidden fixed bottom-6 left-4 right-4 z-40 bg-zinc-950/95 backdrop-blur-xl border border-zinc-900/80 px-6 py-2.5 flex justify-between items-center max-w-md mx-auto select-none rounded-[28px] shadow-2xl shadow-black/60">
        {/* Groups Tab */}
        <button
          onClick={() => {
            if (selectedGroupId) {
              setSelectedGroupId(null);
              setActiveTab("groups");
            } else {
              setActiveTab("groups");
            }
          }}
          className="flex flex-col items-center justify-center group flex-1 cursor-pointer"
        >
          <div className="relative">
            <span
              className={`w-11 h-11 flex items-center justify-center rounded-2xl border transition-all duration-300 ${
                activeTab === "groups" && !selectedGroupId
                  ? "text-blue-400 scale-115 drop-shadow-[0_0_8px_rgba(59,130,246,0.85)] border-transparent"
                  : selectedGroupId
                    ? "text-blue-400 border-transparent bg-blue-500/10"
                    : "text-zinc-500 group-hover:text-zinc-300 border-transparent"
              }`}
            >
              {selectedGroupId ? <ArrowLeft size={20} /> : <UsersRound size={20} />}
            </span>
          </div>
        </button>

        {/* Dashboard Tab */}
        <button
          onClick={() => setActiveTab("dashboard")}
          className="flex flex-col items-center justify-center group flex-1 cursor-pointer"
        >
          <div className="relative">
            <span
              className={`w-11 h-11 flex items-center justify-center rounded-2xl border transition-all duration-300 ${activeTab === "dashboard" ? "text-blue-400 scale-115 drop-shadow-[0_0_8px_rgba(59,130,246,0.85)] border-transparent" : "text-zinc-500 group-hover:text-zinc-300 border-transparent"}`}
            >
              <LayoutGrid size={20} />
            </span>
          </div>
        </button>

        {/* Add Members Tab */}
        <button
          onClick={() => setActiveTab("add")}
          className="flex flex-col items-center justify-center group flex-1 cursor-pointer"
        >
          <div className="relative">
            <span
              className={`w-11 h-11 flex items-center justify-center rounded-2xl border transition-all duration-300 ${activeTab === "add" ? "text-blue-400 scale-115 drop-shadow-[0_0_8px_rgba(59,130,246,0.85)] border-transparent" : "text-zinc-500 group-hover:text-zinc-300 border-transparent"}`}
            >
              <UserPlus size={20} />
            </span>
          </div>
        </button>

        {/* Due Members Tab */}
        <button
          onClick={() => setActiveTab("due")}
          className="flex flex-col items-center justify-center group flex-1 cursor-pointer"
        >
          <div className="relative">
            <span
              className={`w-11 h-11 flex items-center justify-center rounded-2xl border transition-all duration-300 ${
                activeTab === "due"
                  ? dueMembersCount > 0
                    ? "text-red-400 scale-115 drop-shadow-[0_0_8px_rgba(239,68,68,0.85)] border-transparent"
                    : "text-blue-400 scale-115 drop-shadow-[0_0_8px_rgba(59,130,246,0.85)] border-transparent"
                  : "text-zinc-500 group-hover:text-zinc-300 border-transparent"
              }`}
            >
              <Clock
                size={20}
                className={
                  activeTab !== "due" && dueMembersCount > 0
                    ? "text-red-500/80"
                    : ""
                }
              />
            </span>
          </div>
        </button>

        {/* Active Members Tab */}
        <button
          onClick={() => setActiveTab("active")}
          className="flex flex-col items-center justify-center group flex-1 cursor-pointer"
        >
          <div className="relative">
            <span
              className={`w-11 h-11 flex items-center justify-center rounded-2xl border transition-all duration-300 ${activeTab === "active" ? "text-blue-400 scale-115 drop-shadow-[0_0_8px_rgba(59,130,246,0.85)] border-transparent" : "text-zinc-500 group-hover:text-zinc-300 border-transparent"}`}
            >
              <Check size={20} />
            </span>
          </div>
        </button>
      </nav>

      {/* EXTENSION MODALS DETACHED */}

      {/* Create Group Modal */}
      <AnimatePresence>
        {isCreateGroupModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
              onClick={() => setIsCreateGroupModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative bg-zinc-950 border border-zinc-900 rounded-[28px] w-full max-w-md p-6 overflow-hidden shadow-2xl z-10 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                    <UsersRound size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-white">Create New Group</h3>
                </div>
                <button
                  onClick={() => {
                    setIsCreateGroupModalOpen(false);
                    setNewGroupName("");
                  }}
                  className="text-zinc-500 hover:text-white p-1.5 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newGroupName.trim() && !isDuplicateGroupName) {
                    handleAddGroup(newGroupName);
                    setNewGroupName("");
                    setIsCreateGroupModalOpen(false);
                  }
                }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                    Group Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={8}
                    placeholder="e.g. Morning Batch, VIP Members..."
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className={`w-full bg-zinc-900 border rounded-xl px-4 py-3 text-white text-sm outline-none transition-all ${
                      isDuplicateGroupName
                        ? "border-red-500 focus:border-red-500"
                        : "border-zinc-800 focus:border-blue-500"
                    }`}
                  />
                  {isDuplicateGroupName && (
                    <p className="text-xs text-red-400 mt-1.5 font-medium animate-fade-in">
                      A group with this name already exists.
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-900">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreateGroupModalOpen(false);
                      setNewGroupName("");
                    }}
                    className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-sm font-semibold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!newGroupName.trim() || isDuplicateGroupName}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:pointer-events-none text-white text-sm font-semibold transition-all shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
                  >
                    Create Group
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
        </div>
      )}
    </>
  );
}
