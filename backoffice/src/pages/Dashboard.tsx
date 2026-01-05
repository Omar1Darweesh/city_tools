import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { DollarSign, Package, ShoppingCart, TrendingUp, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';

export default function Dashboard() {
    const [stats, setStats] = useState({
        salesToday: 0,
        totalProducts: 0,
        lowStock: 0,
        recentSales: []
    });


    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const branchId = user.branchId || 1;

        // Fetch dashboard metrics from reports API
        apiClient.get(`/reports/dashboard?branchId=${branchId}`)
            .then(res => {
                setStats({
                    salesToday: res.data.todaySales || 0,
                    totalProducts: res.data.totalProducts || 0,
                    lowStock: res.data.lowStockCount || 0,
                    recentSales: res.data.recentSales || []
                });
            })
            .catch(err => {
                console.error('Error fetching dashboard:', err);
            });
    }, []);

    const StatCard = ({ icon: Icon, title, value, color, trend, trendValue }: any) => (
        <div className="card dashboard-card" style={{
            borderRight: `4px solid ${color}`,
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{ color: '#64748b', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>{title}</div>
                    <div style={{ fontSize: '28px', fontWeight: '800', color: '#1e293b' }}>{value}</div>
                    {trend && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '10px', fontSize: '12px', color: trend === 'up' ? '#16a34a' : '#dc2626' }}>
                            {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                            <span>{trendValue} %</span>
                            <span style={{ color: '#94a3b8' }}>منذ الأمس</span>
                        </div>
                    )}
                </div>
                <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: color + '15',
                    color: color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <Icon size={24} />
                </div>
            </div>
            {/* Background decoration */}
            <div style={{
                position: 'absolute', bottom: '-10px', left: '-10px',
                width: '60px', height: '60px', borderRadius: '50%',
                background: color, opacity: 0.03
            }}></div>
        </div>
    );

    return (
        <div>
            <div style={{ marginBottom: '35px' }}>
                <h1 style={{ fontWeight: '800', color: '#0f172a', marginBottom: '5px' }}>مرحباً بك مجدداً 👋</h1>
                <p style={{ color: '#64748b' }}>إليك نظرة سريعة على أداء عملك اليوم.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', marginBottom: '40px' }}>
                <StatCard icon={DollarSign} title="مبيعات اليوم" value={`${stats.salesToday.toLocaleString()} ر.س`} color="#4f46e5" trend="up" trendValue="12" />
                <StatCard icon={ShoppingCart} title="إجمالي المنتجات" value={stats.totalProducts} color="#06b6d4" />
                <StatCard icon={Package} title="طلبات جديدة" value="24" color="#f59e0b" trend="down" trendValue="3" />
                <StatCard icon={TrendingUp} title="تنبيهات المخزون" value={stats.lowStock} color="#ef4444" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '25px' }}>
                <div className="card" style={{ padding: 0 }}>
                    <div style={{ padding: '20px 25px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, fontWeight: '700' }}>آخر المبيعات</h3>
                        <button style={{ color: '#4f46e5', background: 'none', border: 'none', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>عرض الكل</button>
                    </div>
                    <div className="table-container">
                        <table>
                            <thead style={{ background: '#f8fafc' }}>
                                <tr>
                                    <th>رقم الفاتورة</th>
                                    <th>الوقت</th>
                                    <th>الإجمالي</th>
                                    <th>طريقة الدفع</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recentSales.length > 0 ? stats.recentSales.map((sale: any) => (
                                    <tr key={sale.id}>
                                        <td style={{ fontWeight: '600', color: '#4f46e5' }}>#{sale.invoiceNo}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b' }}>
                                                <Clock size={14} />
                                                {new Date(sale.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </td>
                                        <td style={{ fontWeight: '700' }}>{sale.total} ر.س</td>
                                        <td>
                                            <span style={{
                                                padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                                                background: sale.paymentMethod === 'CASH' ? '#dcfce7' : '#e0f2fe',
                                                color: sale.paymentMethod === 'CASH' ? '#166534' : '#0369a1'
                                            }}>
                                                {sale.paymentMethod === 'CASH' ? 'نقدي' : 'شبكة'}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>لا توجد مبيعات اليوم</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="card">
                    <h3 style={{ marginBottom: '20px', fontWeight: '700' }}>أفضل المنتجات</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {/* Placeholder for top products */}
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>سيظهر هنا تحليل المنتجات قريباً</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
