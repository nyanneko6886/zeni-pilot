import React, { useState, useMemo } from 'react';
import { useStore } from '../hooks/useStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList } from 'recharts';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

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

const Analysis: React.FC = () => {
    const { expenses } = useStore();
    const [currentDate, setCurrentDate] = useState(new Date()); // For category analysis
    const [monthOffset, setMonthOffset] = useState(0); // For monthly total graph paging. 0 = latest view

    // Timezone-safe date key generation "YYYY-MM"
    const getMonthKey = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    const monthlyTotals = useMemo(() => {
        const totals = new Map<string, number>();
        expenses.forEach(e => {
            const expenseDate = new Date(e.date);
            const monthKey = getMonthKey(expenseDate);
            totals.set(monthKey, (totals.get(monthKey) || 0) + e.amount);
        });
            
        const result = [];
        const now = new Date();
        // Generate data for the last 36 months, ending with the current month.
        for (let i = 35; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthKey = getMonthKey(date);
            result.push({ name: monthKey, '合計': totals.get(monthKey) || 0 });
        }
        return result;
    }, [expenses]);
    
    const monthlyDisplayData = useMemo(() => {
        const end = monthlyTotals.length - monthOffset;
        const start = Math.max(0, end - 12);
        return monthlyTotals.slice(start, end);
    }, [monthlyTotals, monthOffset]);

    const categoryComparisonData = useMemo(() => {
        const categories = [...new Set(expenses.map(e => e.category))];
        const data: { name: string, [key: string]: number | string }[] = [];
        
        for (let i = 5; i >= 0; i--) { // Loop from 5 months ago to the selected month
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
            const monthKey = getMonthKey(date);
            const monthData: { name: string, [key: string]: number | string } = { name: monthKey };

            categories.forEach(cat => monthData[cat] = 0);

            expenses
                .filter(e => getMonthKey(new Date(e.date)) === monthKey)
                .forEach(e => {
                    monthData[e.category] = (monthData[e.category] as number || 0) + e.amount
                });
            
            data.push(monthData);
        }
        return { data, categories };
    }, [expenses, currentDate]);

    const selectedMonthKey = getMonthKey(currentDate);

    const currentMonthCategoryTotals = useMemo(() => {
        const totals = new Map<string, number>();
        expenses
            .filter(e => getMonthKey(new Date(e.date)) === selectedMonthKey)
            .forEach(e => {
                totals.set(e.category, (totals.get(e.category) || 0) + e.amount);
            });
        return Array.from(totals.entries()).map(([name, amount]) => ({ name, amount })).sort((a,b) => b.amount - a.amount);
    }, [expenses, selectedMonthKey]);

    const handleMonthlyNav = (direction: 'prev' | 'next') => {
        if (direction === 'prev') {
            // Max offset is 36-12=24 months
            setMonthOffset(prev => Math.min(prev + 1, 24));
        } else {
            setMonthOffset(prev => Math.max(prev - 1, 0));
        }
    };

    return (
         <div className="space-y-8">
            <div className="p-6 bg-white rounded-lg shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <h2 className="text-xl font-bold">月別合計支出</h2>
                    <div className="flex items-center justify-center gap-4">
                        <button onClick={() => handleMonthlyNav('prev')} disabled={monthOffset >= 24} className="p-2 text-gray-600 bg-gray-200 rounded-full hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed">
                           <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                        </button>
                         <span className="hidden text-sm font-semibold text-gray-600 sm:block w-44 text-center">
                            {monthlyDisplayData[0]?.name} ~ {monthlyDisplayData[monthlyDisplayData.length-1]?.name}
                        </span>
                        <button onClick={() => handleMonthlyNav('next')} disabled={monthOffset === 0} className="p-2 text-gray-600 bg-gray-200 rounded-full hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed">
                           <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
                        </button>
                    </div>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyDisplayData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value: number) => `${value.toLocaleString()}円`} />
                        <Bar dataKey="合計" fill="#8884d8">
                           <LabelList dataKey="合計" position="top" formatter={(value: number) => value > 0 ? value.toLocaleString() : ''}/>
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
            
             <div className="p-6 bg-white rounded-lg shadow-md">
                 <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <h2 className="text-xl font-bold">カテゴリ別支出分析</h2>
                    <MonthNavigator date={currentDate} setDate={setCurrentDate} />
                </div>
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                   <div>
                        <h3 className="mb-2 text-lg font-semibold">{selectedMonthKey.replace('-', '年')}月の内訳</h3>
                        {currentMonthCategoryTotals.length > 0 ? (
                             <ul className="space-y-1 text-sm">
                                {currentMonthCategoryTotals.map(cat => (
                                    <li key={cat.name} className="flex justify-between p-2 rounded-md even:bg-gray-50">
                                        <span>{cat.name}</span>
                                        <span className="font-medium">{cat.amount.toLocaleString()}円</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500">この月の支出データはありません。</p>
                        )}
                   </div>
                    <div>
                        <h3 className="mb-2 text-lg font-semibold">月次比較</h3>
                         <ResponsiveContainer width="100%" height={300}>
                             <BarChart data={categoryComparisonData.data} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip formatter={(value: number) => `${value.toLocaleString()}円`} />
                                <Legend />
                                {categoryComparisonData.categories.map((cat, i) => (
                                    <Bar key={cat} dataKey={cat} stackId="a" fill={COLORS[i % COLORS.length]} name={cat} />
                                ))}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Analysis;
