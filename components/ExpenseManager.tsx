import React, { useState, useMemo } from 'react';
import type { Expense } from '../types';
import { useStore } from '../hooks/useStore';

const ExpenseInput: React.FC = () => {
    const { members, addExpense } = useStore();
    const [inputValue, setInputValue] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeMemberId, setActiveMemberId] = useState<string>('');

    React.useEffect(() => {
        if (!activeMemberId && members.length > 0) {
            setActiveMemberId(members[0].id);
        }
    }, [members, activeMemberId]);

    const handleAddExpense = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!activeMemberId) {
            setError('支出を記録するメンバーを選択してください。');
            return;
        }

        const parts = inputValue.split(/[,、]/).map(p => p.trim());
        if (parts.length < 1 || parts[0] === '') {
            setError('金額を必ず入力してください。「金額,カテゴリ,詳細」の形式です。');
            return;
        }
        
        const amountStr = parts[0];
        const category = parts[1] || '未分類';
        const description = parts[2] || '';
        const amount = parseFloat(amountStr);

        if (isNaN(amount) || amount <= 0) {
            setError('金額は正の数値を入力してください。');
            return;
        }
       
        // Fix: Changed `memberId` to `member_id` to match the `Expense` type.
        await addExpense({ amount, category, description, member_id: activeMemberId });
        setInputValue('');
        const memberName = members.find(m => m.id === activeMemberId)?.name || '';
        setSuccess(`「${memberName}」の支出として${amount}円を記録しました。`);
        setTimeout(() => setSuccess(''), 3000);
    };

    return (
        <div className="p-6 mb-8 bg-white rounded-lg shadow-md">
            <h2 className="mb-4 text-xl font-bold">支出の入力</h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">支出したメンバー</label>
                    <div className="flex flex-wrap gap-2">
                        {members.map(member => (
                            <button
                                key={member.id}
                                type="button"
                                onClick={() => setActiveMemberId(member.id)}
                                className={`px-4 py-2 font-medium border rounded-lg transition-colors text-sm ${
                                    activeMemberId === member.id
                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                                }`}
                            >
                                {member.name}
                            </button>
                        ))}
                        {members.length === 0 && <p className="text-sm text-gray-500">メンバー管理画面でメンバーを登録してください。</p>}
                    </div>
                </div>

                <div>
                    <label htmlFor="expense-input" className="block mb-2 text-sm font-medium text-gray-700">カンマ(、)区切りで入力 (金額は必須)</label>
                    <input
                        id="expense-input"
                        type="text"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        placeholder="例: 1000,食費,スーパーで買い物"
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                </div>
                 {error && <p className="text-sm text-red-600">{error}</p>}
                 {success && <p className="text-sm text-green-600">{success}</p>}
                <button type="submit" className="w-full px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    支出を追加
                </button>
            </form>
        </div>
    );
};

const MonthNavigator = ({ date, setDate }: { date: Date, setDate: (d: Date) => void }) => {
    const changeMonth = (amount: number) => {
        const newDate = new Date(date);
        newDate.setMonth(newDate.getMonth() + amount);
        setDate(newDate);
    };

    return (
        <div className="flex items-center justify-center gap-4">
            <button onClick={() => changeMonth(-1)} className="p-2 text-gray-600 bg-gray-200 rounded-full hover:bg-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
            </button>
            <span className="text-lg font-semibold w-28 text-center">{date.getFullYear()}年 {date.getMonth() + 1}月</span>
            <button onClick={() => changeMonth(1)} className="p-2 text-gray-600 bg-gray-200 rounded-full hover:bg-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
            </button>
        </div>
    );
}


const ExpenseList: React.FC = () => {
    const { expenses, members, deleteExpense } = useStore();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [displayLimit, setDisplayLimit] = useState(30);
    const [searchTerm, setSearchTerm] = useState('');

    const getMemberName = (memberId: string) => members.find(m => m.id === memberId)?.name || '不明';
    
    const filteredExpenses = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const monthlyExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getFullYear() === year && expenseDate.getMonth() === month;
        });

        if (!searchTerm.trim()) {
            return monthlyExpenses;
        }

        const lowercasedTerm = searchTerm.toLowerCase();

        return monthlyExpenses.filter(expense => {
            const amountMatch = expense.amount.toString().includes(searchTerm);
            const categoryMatch = expense.category.toLowerCase().includes(lowercasedTerm);
            const descriptionMatch = expense.description?.toLowerCase().includes(lowercasedTerm) ?? false;
            return amountMatch || categoryMatch || descriptionMatch;
        });

    }, [expenses, currentDate, searchTerm]);
    
    const visibleExpenses = filteredExpenses.slice(0, displayLimit);

    const handleDownloadCSV = () => {
        if (filteredExpenses.length === 0) return;

        const escapeCsvField = (field: string | number | null | undefined): string => {
            const str = String(field ?? '');
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };
        
        const headers = ['日付', 'メンバー', 'カテゴリ', '金額', '詳細'];
        const csvRows = [
            headers.join(','),
            ...filteredExpenses.map(e => [
                new Date(e.date).toLocaleDateString(),
                // Fix: Changed `e.memberId` to `e.member_id` to match the `Expense` type.
                getMemberName(e.member_id),
                e.category,
                e.amount,
                e.description
            ].map(escapeCsvField).join(','))
        ];

        const csvContent = "\uFEFF" + csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        const fileName = `支出履歴_${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}.csv`;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };


    return (
        <div className="p-6 bg-white rounded-lg shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                 <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold">支出履歴</h2>
                    <button onClick={handleDownloadCSV} className="flex items-center px-3 py-1 text-sm text-gray-600 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200" title="CSV形式でダウンロード">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                        CSV
                    </button>
                 </div>
                 <MonthNavigator date={currentDate} setDate={setCurrentDate} />
            </div>
            <div className="mb-4">
                 <input
                    type="text"
                    placeholder="表示中の履歴を検索 (金額, カテゴリ, 詳細)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full max-w-md px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                        <tr>
                            <th scope="col" className="px-4 py-3">日付</th>
                            <th scope="col" className="px-4 py-3">メンバー</th>
                            <th scope="col" className="px-4 py-3">カテゴリ</th>
                            <th scope="col" className="px-4 py-3">金額</th>
                            <th scope="col" className="px-4 py-3">詳細</th>
                            <th scope="col" className="px-4 py-3">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visibleExpenses.map((expense) => (
                            <tr key={expense.id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-4 py-4">{new Date(expense.date).toLocaleDateString()}</td>
                                {/* Fix: Changed `expense.memberId` to `expense.member_id` to match the `Expense` type. */}
                                <td className="px-4 py-4 font-medium text-gray-900">{getMemberName(expense.member_id)}</td>
                                <td className="px-4 py-4">{expense.category}</td>
                                <td className="px-4 py-4 font-semibold text-gray-900">{expense.amount.toLocaleString()}円</td>
                                <td className="px-4 py-4">{expense.description}</td>
                                <td className="px-4 py-4">
                                    <button onClick={async () => await deleteExpense(expense.id)} className="text-red-500 hover:text-red-700">削除</button>
                                </td>
                            </tr>
                        ))}
                         {filteredExpenses.length === 0 && (
                            <tr>
                                <td colSpan={6} className="py-8 text-center text-gray-500">この月の支出はまだ記録されていません。</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {filteredExpenses.length > displayLimit && (
                 <div className="pt-4 mt-4 text-center border-t">
                    <button onClick={() => setDisplayLimit(prev => prev + 30)} className="text-indigo-600 hover:text-indigo-800">
                        もっと見る
                    </button>
                </div>
            )}
        </div>
    );
}

const ExpenseManager: React.FC = () => {
    return (
        <div>
            <ExpenseInput />
            <ExpenseList />
        </div>
    );
};

export default ExpenseManager;