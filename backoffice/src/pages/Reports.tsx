import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, ShoppingBag, Printer, AlertTriangle } from 'lucide-react';
import apiClient from '../api/client';

interface SalesSummary {
    totalSales: number;
    salesCount: number;
    totalReturns: number;
    netSales: number;
    salesByChannel: Array<{ channel: string; total: number; count: number }>;
}

interface TopProduct {
    productId: number;
    productName: string;
    totalQty: number;
    totalRevenue: number;
}

interface LowStockProduct {
    id: number;
    nameEn: string;
    nameAr?: string;
    stock: number;
}

export default function Reports() {
    const [salesSummary, setSalesSummary] = useState<SalesSummary | null>(null);
    const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
    const [lowStock, setLowStock] = useState<LowStockProduct[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const branchId = user.branchId || 1;

            const [summaryRes, topProductsRes, lowStockRes] = await Promise.all([
                apiClient.get(`/reports/sales-summary?branchId=${branchId}`),
                apiClient.get(`/reports/top-products?limit=5&branchId=${branchId}`),
                apiClient.get(`/reports/low-stock?threshold=10&branchId=${branchId}`)
            ]);

            setSalesSummary(summaryRes.data);
            setTopProducts(topProductsRes.data);
            setLowStock(lowStockRes.data);
        } catch (error) {
            console.error('Failed to fetch reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const ReportSection = ({ title, icon: Icon, children }: any) => (
        <div className="card" style={{ marginBottom: '25px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                <div style={{ padding: '10px', background: '#eef2ff', borderRadius: '10px', color: '#4f46e5' }}>
                    <Icon size={24} />
                </div>
                <h3 style={{ margin: 0 }}>{title}</h3>
            </div>
            {children}
        </div>
    );

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '60px' }}>
                <p>جاري تحميل التقارير...</p>
            </div>
        );
    }

    return (
        <div>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h1>التقارير والتحليلات</h1>
                    <p style={{ color: '#64748b' }}>عرض التقارير التفصيلية لأداء النظام</p>
                </div>
                <button className="btn" style={{ background: '#ffffff', border: '1px solid #e2e8f0', display: 'flex', gap: '8px' }}>
                    <Printer size={18} /> طباعة التقارير
                </button>
            </header>

            {/* Sales Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>إجمالي المبيعات</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4f46e5' }}>
                        {salesSummary?.totalSales.toFixed(2)} ر.س
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                        {salesSummary?.salesCount} فاتورة
                    </div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>المرتجعات</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ef4444' }}>
                        {salesSummary?.totalReturns.toFixed(2)} ر.س
                    </div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>صافي المبيعات</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>
                        {salesSummary?.netSales.toFixed(2)} ر.س
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                <ReportSection title="الأكثر مبيعاً" icon={ShoppingBag}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {topProducts.map((item, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}>
                                <div>
                                    <span style={{ fontWeight: '600' }}>{item.productName}</span>
                                    <div style={{ fontSize: '12px', color: '#64748b' }}>الكمية: {item.totalQty}</div>
                                </div>
                                <span style={{ color: '#4f46e5', fontWeight: '700' }}>{item.totalRevenue.toFixed(2)} ر.س</span>
                            </div>
                        ))}
                    </div>
                </ReportSection>

                <ReportSection title="تنبيهات المخزون المنخفض" icon={AlertTriangle}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {lowStock.slice(0, 5).map((item, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fee2e2' }}>
                                <span style={{ fontWeight: '600' }}>{item.nameAr || item.nameEn}</span>
                                <span style={{ color: '#ef4444', fontWeight: '700' }}>متبقي: {item.stock}</span>
                            </div>
                        ))}
                    </div>
                </ReportSection>
            </div>

            {/* Sales by Channel */}
            {salesSummary && salesSummary.salesByChannel.length > 0 && (
                <ReportSection title="المبيعات حسب القناة" icon={TrendingUp}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
                        {salesSummary.salesByChannel.map((ch, i) => (
                            <div key={i} style={{ padding: '15px', background: '#f8fafc', borderRadius: '8px', textAlign: 'center' }}>
                                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>{ch.channel}</div>
                                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>{ch.total.toFixed(2)} ر.س</div>
                                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{ch.count} فاتورة</div>
                            </div>
                        ))}
                    </div>
                </ReportSection>
            )}
        </div>
    );
}
