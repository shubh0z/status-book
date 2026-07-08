import React, { useState } from 'react';
import { UsersRound, Plus, Trash2, Edit2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Group } from '../types';

interface GroupsViewProps {
  groups: Group[];
  onDeleteGroup: (id: string) => void;
  onEditGroup: (id: string, newName: string) => void;
  onOpenCreateModal: () => void;
  onSelectGroup: (id: string) => void;
}

export default function GroupsView({
  groups,
  onDeleteGroup,
  onEditGroup,
  onOpenCreateModal,
  onSelectGroup,
}: GroupsViewProps) {
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [editedName, setEditedName] = useState("");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const isDuplicateEditName = editingGroup
    ? groups.some(
        (g) =>
          g.id !== editingGroup.id &&
          g.name.trim().toLowerCase() === editedName.trim().toLowerCase()
      )
    : false;

  const handleOpenEditModal = (group: Group) => {
    setEditingGroup(group);
    setEditedName(group.name);
    setIsConfirmingDelete(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="hidden md:block">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Groups</h1>
      </div>

      {groups.length === 0 ? (
        <div className="text-center py-16 text-zinc-500 flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800/80 flex items-center justify-center mb-4 text-zinc-600">
            <UsersRound size={32} />
          </div>
          <p className="text-base font-medium text-zinc-300 mb-1">There are no group</p>
          <p className="text-sm text-zinc-500 mb-6 max-w-sm">
            Create a group to easily organize your members by naming your group.
          </p>
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-500/20 active:scale-95 cursor-pointer"
          >
            <Plus size={18} />
            <span>Create Group</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {groups.map((group) => (
            <div
              key={group.id}
              onClick={() => onSelectGroup(group.id)}
              className="bg-zinc-950 border border-zinc-900 hover:border-zinc-800 rounded-[24px] p-6 transition-all flex items-center justify-between group shadow-lg cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 text-blue-400">
                  <UsersRound size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white truncate group-hover:text-blue-400 transition-colors">
                    {group.name}
                  </h3>
                  <p className="text-xs text-zinc-500 font-mono mt-0.5">
                    Created{' '}
                    {new Date(group.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEditModal(group);
                }}
                title="Edit Group"
                className="text-zinc-600 hover:text-blue-400 p-2.5 rounded-xl hover:bg-blue-500/10 transition-colors shrink-0 cursor-pointer"
              >
                <Edit2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Edit Group Modal */}
      <AnimatePresence>
        {editingGroup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
              onClick={() => setEditingGroup(null)}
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
                    <Edit2 size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Edit Group</h3>
                    <p className="text-xs text-zinc-500">Update name or remove group</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setEditingGroup(null);
                    setIsConfirmingDelete(false);
                  }}
                  className="text-zinc-500 hover:text-white p-1.5 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (editedName.trim() && editingGroup && !isDuplicateEditName) {
                    onEditGroup(editingGroup.id, editedName.trim());
                    setEditingGroup(null);
                    setIsConfirmingDelete(false);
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
                    placeholder="Enter group name..."
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className={`w-full bg-zinc-900 border rounded-xl px-4 py-3 text-white text-sm outline-none transition-all ${
                      isDuplicateEditName
                        ? "border-red-500 focus:border-red-500"
                        : "border-zinc-800 focus:border-blue-500"
                    }`}
                  />
                  {isDuplicateEditName && (
                    <p className="text-xs text-red-400 mt-1.5 font-medium animate-fade-in">
                      A group with this name already exists.
                    </p>
                  )}
                </div>

                {isConfirmingDelete ? (
                  <div className="flex flex-col-reverse sm:flex-row items-center sm:justify-end gap-3 pt-3 animate-fade-in">
                    <button
                      type="button"
                      onClick={() => setIsConfirmingDelete(false)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-sm font-semibold transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingGroup) {
                          onDeleteGroup(editingGroup.id);
                          setEditingGroup(null);
                          setIsConfirmingDelete(false);
                        }
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition-all shadow-md shadow-red-600/30 active:scale-95 cursor-pointer"
                    >
                      <Trash2 size={16} />
                      <span>Yes, Delete</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setIsConfirmingDelete(true)}
                      className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border-0 outline-none text-sm font-semibold transition-all cursor-pointer active:scale-95"
                    >
                      <Trash2 size={16} />
                      <span>Delete Group</span>
                    </button>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGroup(null);
                          setIsConfirmingDelete(false);
                        }}
                        className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-sm font-semibold transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!editedName.trim() || isDuplicateEditName}
                        className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:pointer-events-none text-white text-sm font-semibold transition-all shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
