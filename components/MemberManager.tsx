import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import type { Member } from '../types';

const MemberManager: React.FC = () => {
  const { members, addMember, updateMember, deleteMember } = useStore();
  const [newMemberName, setNewMemberName] = useState('');
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMemberName.trim()) {
      await addMember(newMemberName);
      setNewMemberName('');
    }
  };
  
  const handleUpdateMember = async (e: React.FormEvent) => {
      e.preventDefault();
      if(editingMember && editingName.trim()){
          await updateMember(editingMember.id, editingName);
          setEditingMember(null);
          setEditingName('');
      }
  };

  const startEditing = (member: Member) => {
      setEditingMember(member);
      setEditingName(member.name);
  }

  const cancelEditing = () => {
      setEditingMember(null);
      setEditingName('');
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="mb-4 text-xl font-bold">メンバーの追加</h2>
        <form onSubmit={handleAddMember} className="flex space-x-2">
          <input
            type="text"
            value={newMemberName}
            onChange={(e) => setNewMemberName(e.target.value)}
            placeholder="新しいメンバー名"
            className="flex-grow px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
          >
            追加
          </button>
        </form>
      </div>
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="mb-4 text-xl font-bold">現在のメンバー</h2>
        <ul className="space-y-3">
          {members.map((member) => (
            <li key={member.id} className="flex items-center justify-between p-3 transition-colors bg-gray-50 rounded-md hover:bg-gray-100">
              {editingMember?.id === member.id ? (
                  <form onSubmit={handleUpdateMember} className="flex items-center flex-grow space-x-2">
                     <input type="text" value={editingName} onChange={e => setEditingName(e.target.value)} className="flex-grow px-2 py-1 border border-gray-300 rounded-md"/>
                     <button type="submit" className="text-sm text-green-600 hover:text-green-800">保存</button>
                     <button type="button" onClick={cancelEditing} className="text-sm text-gray-500 hover:text-gray-700">取消</button>
                  </form>
              ) : (
                <>
                  <span className="font-medium text-gray-800">{member.name}</span>
                  <div className="space-x-3">
                    <button onClick={() => startEditing(member)} className="text-sm font-medium text-indigo-600 hover:text-indigo-800">編集</button>
                    <button onClick={async () => await deleteMember(member.id)} className="text-sm font-medium text-red-500 hover:text-red-700">削除</button>
                  </div>
                </>
              )}
            </li>
          ))}
          {members.length === 0 && (
              <p className="text-center text-gray-500">メンバーが登録されていません。</p>
          )}
        </ul>
      </div>
    </div>
  );
};

export default MemberManager;