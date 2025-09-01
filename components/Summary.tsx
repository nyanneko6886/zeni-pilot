import React, { useState, useMemo } from 'react';
import { useStore } from '../hooks/useStore';
import type { Settlement } from '../types';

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

const Summary: React.FC = () => {
    const { expenses, members, settledState, toggleSettlement } = useStore();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [settlementLimit, setSettlementLimit] = useState(3);
    
    const selectedMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    const filteredExpenses = useMemo(() => {
        return expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getFullYear() === currentDate.getFullYear() && expenseDate.getMonth() === currentDate.getMonth();
        });
    }, [expenses, currentDate]);

    const totalSpent = useMemo(() => {
        return filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    }, [filteredExpenses]);

    const memberTotals = useMemo(() => {
        const totals = new Map<string, number>();
        members.forEach(m => totals.set(m.id, 0));
        filteredExpenses.forEach(e => {
            totals.set(e.member_id, (totals.get(e.member_id) || 0) + e.amount);
        });
        return Array.from(totals.entries()).map(([memberId, amount]) => ({
            name: members.find(m => m.id === memberId)?.name || 'Unknown',
            amount
        }));
    }, [filteredExpenses, members]);

    const settlements = useMemo<Settlement[]>(() => {
        if (members.length < 2) return [];

        const average = totalSpent / members.length;
        const balances = members.map(member => {
            const spent = memberTotals.find(mt => mt.name === member.name)?.amount || 0;
            return { name: member.name, balance: spent - average };
        });

        const debtors = balances.filter(b => b.balance < 0).sort((a,b) => a.balance - b.balance);
        const creditors = balances.filter(b => b.balance > 0).sort((a,b) => b.balance - a.balance);
        
        const transactions: Settlement[] = [];
        let i = 0, j = 0;
        
        while (i < debtors.length && j < creditors.length) {
            const debtor = debtors[i];
            const creditor = creditors[j];
            const amount = Math.min(-debtor.balance, creditor.balance);

            if (amount > 0.01) { // Avoid tiny floating point transactions
              transactions.push({
                  from: debtor.name,
                  to: creditor.name,
                  amount: parseFloat(amount.toFixed(2)),
              });
            }

            debtor.balance += amount;
            creditor.balance -= amount;

            if (Math.abs(debtor.balance) < 0.01) i++;
            if (Math.abs(creditor.balance) < 0.01) j++;
        }
        
        return transactions;
    }, [members, memberTotals, totalSpent]);

    const settledHistory = useMemo(() => {
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        
        return Object.entries(settledState)
            .filter(([, value]) => value && new Date(value.settledDate) >= sixMonthsAgo)
            .map(([id, value]) => ({ id, ...value! }))
            .sort((a, b) => new Date(b.settledDate).getTime() - new Date(a.settledDate).getTime());
    }, [settledState]);

    return (
        <div className="space-y-8">
            <div className="p-6 bg-white rounded-lg shadow-md">
                 <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <h2 className="text-xl font-bold">清算</h2>
                    <MonthNavigator date={currentDate} setDate={setCurrentDate} />
                </div>
                
                <div className="mb-8">
                    <h3 className="mb-4 text-lg font-bold">清算プラン ({selectedMonth.replace('-', '年')}月)</h3>
                    {settlements.length > 0 ? (
                        <ul className="space-y-3">
                            {settlements.map((s, index) => {
                                 const settlementId = [selectedMonth, s.from, s.to].join('|||');
                                 const settlementInfo = settledState[settlementId] || null;
                                 return (
                                    <li key={index} className={`flex items-start justify-between p-3 rounded-md transition-all ${settlementInfo ? 'bg-gray-100 text-gray-500' : 'bg-green-50'}`}>
                                        <div className="flex items-start">
                                            <input
                                                type="checkbox"
                                                id={settlementId}
                                                checked={!!settlementInfo}
                                                onChange={async () => await toggleSettlement(settlementId, s.amount)}
                                                className="w-5 h-5 mt-1 mr-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                            />
                                            <label htmlFor={settlementId} className={`flex flex-wrap items-center cursor-pointer ${settlementInfo ? 'line-through' : ''}`}>
                                                <span className="font-medium text-blue-800">{s.from}</span>
                                                <span className="mx-2 text-gray-500">→</span>
                                                <span className="font-medium text-red-800">{s.to}</span>
                                                <span className="mx-2 text-gray-500">に</span>
                                                <span className="font-bold text-green-700">{s.amount.toLocaleString()}円</span>
                                                <span className="ml-1 text-gray-500">支払う</span>
                                            </label>
                                        </div>
                                        {settlementInfo && (
                                            <span className="text-xs text-gray-400 whitespace-nowrap">
                                                完了: {new Date(settlementInfo.settledDate).toLocaleString('ja-JP', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        )}
                                    </li>
                                 )
                            })}
                        </ul>
                    ) : (
                        <p className="text-center text-gray-500">この月の清算は不要です。</p>
                    )}
                </div>

                <div className="p-6 bg-gray-50 rounded-lg">
                    <h3 className="mb-4 text-lg font-bold">月次サマリー</h3>
                    <div className="grid grid-cols-1 gap-4 text-center md:grid-cols-2">
                        <div className="p-4 bg-white rounded-lg shadow-sm">
                            <p className="text-sm text-gray-600">合計支出</p>
                            <p className="text-2xl font-bold">{totalSpent.toLocaleString()}円</p>
                        </div>
                        <div className="p-4 bg-white rounded-lg shadow-sm">
                            <p className="text-sm text-gray-600">一人当たりの負担額</p>
                            <p className="text-2xl font-bold">{members.length > 0 ? (totalSpent / members.length).toLocaleString(undefined, {maximumFractionDigits: 0}) : 0}円</p>
                        </div>
                    </div>
                     <div className="pt-4 mt-4 border-t">
                        <h4 className="mb-2 font-semibold text-md">メンバー別支出</h4>
                        <ul className="space-y-1 text-sm">
                            {memberTotals.map(member => (
                                <li key={member.name} className="flex justify-between p-2 rounded-md even:bg-white">
                                    <span>{member.name}</span>
                                    <span className="font-medium">{member.amount.toLocaleString()}円</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
            
            <div className="p-6 bg-white rounded-lg shadow-md">
                 <h3 className="mb-4 text-lg font-bold">清算履歴 (直近6ヶ月)</h3>
                 {settledHistory.length > 0 ? (
                    <>
                        <ul className="space-y-2">
                            {settledHistory.slice(0, settlementLimit).map(({id, settledDate, amount}) => {
                                const [, from, to] = id.split('|||');
                                return (
                                    <li key={id} className="p-2 text-sm border-b">
                                        <p className="font-medium">{from} → {to} に {amount.toLocaleString()}円を清算</p>
                                        <p className="text-xs text-gray-500">完了日: {new Date(settledDate).toLocaleDateString()}</p>
                                    </li>
                                )
                            })}
                        </ul>
                        {settledHistory.length > settlementLimit && (
                             <div className="pt-4 mt-4 text-center">
                                <button onClick={() => setSettlementLimit(prev => prev + 10)} className="text-indigo-600 hover:text-indigo-800">
                                    もっと見る
                                </button>
                            </div>
                        )}
                    </>
                 ) : (
                    <p className="text-center text-gray-500">完了した清算履歴はありません。</p>
                 )}
            </div>

        </div>
    );
};

export default Summary;